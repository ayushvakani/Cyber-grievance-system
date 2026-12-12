import json
import logging
import asyncio
from typing import Dict, Any
from backend.db.postgres import SessionLocal
from backend.models.complaint import Complaint
from backend.models.entities import Entity
from backend.services.llm_service import MistralService
from backend.services.graph_service import Neo4jGraphService
from backend.services.embedding_service import EmbeddingService
from backend.services.ocr_service import OCRService
logger = logging.getLogger(__name__)

class ProcessingPipeline:
    def __init__(self):
        """
        Initializes the ProcessingPipeline by instantiating the required services:
        - MistralService (for LLM analysis)
        - Neo4jGraphService (for Fraud Network graph generation)
        - EmbeddingService (for ChromaDB semantic vectors)
        """
        self.llm = MistralService()
        self.graph_service = Neo4jGraphService()
        self.emb_service = EmbeddingService()

    def process(self, complaint_record_id: int) -> Dict[str, Any]:
        """
        Runs the end-to-end processing for a single complaint.
        1. Fetches complaint from PostgreSQL.
        2. Analyzes text using local Mistral LLM.
        3. Enriches and validates entities via regex.
        4. Updates PostgreSQL with parsed data and entities.
        5. Spawns parallel tasks to generate/store Chroma embeddings and Neo4j graph nodes.
        
        Args:
            complaint_record_id (int): The primary key ID of the complaint in PostgreSQL.
            
        Returns:
            Dict[str, Any]: Processing status and the extracted AI data payload.
        """
        db = SessionLocal()
        complaint = None
        try:
            # 1. Fetch Complaint
            complaint = db.query(Complaint).filter(Complaint.id == complaint_record_id).first()
            if not complaint:
                logger.error(f"[Pipeline] Complaint record {complaint_record_id} not found.")
                return {"status": "error", "message": "Not found"}

            # Perform OCR in the background if there's an image
            if complaint.image_path:
                try:
                    ocr_service = OCRService()
                    ocr_result = ocr_service.extract_text(complaint.image_path)
                    
                    if "error" in ocr_result:
                        logger.warning(f"[Pipeline] OCR extraction error for {complaint.image_path}: {ocr_result['error']}")
                    elif ocr_result.get("raw_text"):
                        # Ensure we don't duplicate OCR text if processing is retried
                        if "-- OCR EXTRACTED TEXT --" not in (complaint.raw_text or ""):
                            merged_text = complaint.raw_text or ""
                            if merged_text:
                                merged_text += "\n-- OCR EXTRACTED TEXT --\n"
                            merged_text += ocr_result["raw_text"]
                            complaint.raw_text = merged_text
                            db.commit()
                except Exception as ocr_err:
                    logger.error(f"[Pipeline] OCR processing failed: {ocr_err}")

            text = complaint.raw_text or complaint.complaint_text
            if not text:
                logger.warning(f"[Pipeline] No text content for ID {complaint_record_id}.")
                complaint.status = "failed"
                db.commit()
                return {"status": "error", "message": "No text content"}

            logger.info(f"[Pipeline] Processing ID {complaint_record_id} (CID: {complaint.complaint_id})")

            # 2. Mistral AI Analysis (JSON)
            ai_data = self.llm.analyze_complaint(text)

            # 3. Regex Enrichment
            entities = self.llm.validate_entities(text, ai_data.get('entities', {}))

            # OSINT Enrichment — non-fatal if it fails
            from backend.services.osint_service import osint_service
            import asyncio
            osint_data_map = {}
            try:
                try:
                    loop = asyncio.get_event_loop()
                    osint_data_map = loop.run_until_complete(osint_service.enrich_entities(entities))
                except RuntimeError:
                    osint_data_map = asyncio.run(osint_service.enrich_entities(entities))
            except Exception as osint_err:
                logger.warning(f"[Pipeline] OSINT enrichment skipped (non-fatal): {osint_err}")

            # 4. Update Complaint Table
            raw_crime = ai_data.get('crime_type')
            complaint.crime_type = self.llm._normalize_crime_type(raw_crime, text)
            complaint.severity = ai_data.get('severity')
            complaint.severity_reason = ai_data.get('severity_reason')
            complaint.confidence = ai_data.get('confidence')
            complaint.summary = ai_data.get('summary')
            
            # Sections stored as comma-separated or JSON
            sections = ai_data.get('recommended_sections', [])
            complaint.recommended_sections = ", ".join(sections) if sections else None
            
            # 5. Populate Entities Table
            # Clear existing mapped entities for this ID to avoid duplicates on re-processing
            db.query(Entity).filter(Entity.complaint_id == complaint.complaint_id).delete()

            for e_type, e_value in entities.items():
                if not e_value:
                    continue
                
                # If list (like phone_numbers), add each
                if isinstance(e_value, list):
                    for val in e_value:
                        if val:
                            new_entity = Entity(
                                complaint_id=complaint.complaint_id,
                                entity_type=e_type,
                                entity_value=str(val),
                                osint_data=osint_data_map.get(str(val))
                            )
                            db.add(new_entity)
                else:
                    # Single value (like amount_lost)
                    new_entity = Entity(
                        complaint_id=complaint.complaint_id,
                        entity_type=e_type,
                        entity_value=str(e_value),
                        osint_data=osint_data_map.get(str(e_value))
                    )
                    db.add(new_entity)

            # Neo4j Graph — non-fatal if Neo4j is offline
            try:
                self.graph_service.build_complaint_graph(
                    complaint.complaint_id, complaint.crime_type, complaint.severity, entities
                )
            except Exception as graph_err:
                logger.warning(f"[Pipeline] Neo4j graph skipped (non-fatal): {graph_err}")

            # ChromaDB Embeddings — non-fatal if embedding model fails
            try:
                metadata = {
                    "crime_type": complaint.crime_type,
                    "severity": complaint.severity,
                    "date": str(getattr(complaint, 'created_at', 'Unknown'))
                }
                emb = self.emb_service.generate_embedding(text)
                self.emb_service.store_in_chromadb(complaint.complaint_id, text, emb, metadata)
            except Exception as emb_err:
                logger.warning(f"[Pipeline] ChromaDB embedding skipped (non-fatal): {emb_err}")

            try:
                # [Optimization] We disabled pre-generating CRAG insights here to speed up pipeline time!
                # Insights will now be generated lazily/on-demand when the officer clicks the button in the UI.
                pass
            except Exception as e:
                logger.error(f"[Pipeline] Failed to pre-generate CRAG insights: {e}")

            complaint.status = "processed"
            db.commit()
            logger.info(f"[Pipeline] Successfully processed complaint {complaint.complaint_id}")
            return {"status": "success", "data": ai_data}

        except Exception as e:
            logger.error(f"[Pipeline] Critical failure for record {complaint_record_id}: {str(e)}")
            if complaint:
                try:
                    complaint.status = "failed"
                    db.commit()
                except Exception as commit_err:
                    logger.error(f"[Pipeline] Failed to set status to 'failed': {commit_err}")
            return {"status": "error", "message": str(e)}
        finally:
            db.close()

if __name__ == "__main__":
    import sys
    logging.basicConfig(level=logging.INFO)
    pipeline = ProcessingPipeline()
    # Usage: python -m backend.services.pipeline_service <id>
    if len(sys.argv) > 1:
        pipeline.process(int(sys.argv[1]))
    else:
        print("Please provide a complaint database ID to process.")
