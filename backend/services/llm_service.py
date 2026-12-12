import os
import re
import requests
import json
import logging
import time
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

logger = logging.getLogger(__name__)

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
MODEL_NAME = os.getenv("MODEL_NAME", "mistral")
FAST_MODEL_NAME = os.getenv("FAST_MODEL_NAME", "llama3.2:3b")

class MistralService:
    """
    Service class to interface with the Mistral 7B model
    running locally via Ollama.
    """

    def __init__(self, base_url: str = OLLAMA_BASE_URL, model: str = MODEL_NAME, fast_model: str = FAST_MODEL_NAME):
        self.base_url = base_url
        self.model = model
        self.fast_model = fast_model
        self.api_url = f"{self.base_url}/api/generate"
        self._session = requests.Session()
        self._session.trust_env = False

    def _check_connection(self) -> bool:
        """Ping Ollama to verify the service is reachable."""
        try:
            resp = self._session.get(f"{self.base_url}/api/tags", timeout=5)
            return resp.status_code == 200
        except requests.exceptions.RequestException:
            logger.error("[MistralService] Ollama is not running on %s", self.base_url)
            return False

    def _build_prompt(self, complaint_text: str) -> str:
        """
        Compact master prompt for lower memory usage.
        """
        return f"""
Analyze this cybercrime complaint. Return ONLY a JSON object. No other text.

Categories: UPI Fraud, Phishing, OTP Scam, Financial Fraud, Ransomware, Identity Theft, Cyber Stalking, Defamation, Hacking, Cyber Bullying, Other

Severity Rules (pick the most accurate level):
- Critical: Loss >= 1,00,000 INR (or crypto/BTC theft, remote access tool like AnyDesk/TeamViewer, ransomware encryption, or severe data breach)
- High: Loss between 25,000 and 99,999 INR, or bank/UPI account drained
- Medium: Loss between 5,000 and 24,999 INR, social media account hacked, or malicious link clicked without confirmed loss
- Low: Attempted scam/phishing with no money lost, or minor loss under 5,000 INR

Legal Reference:
- UPI Fraud/Phishing/Financial Fraud: ["Section 66D IT Act"]
- Stalking: ["Section 354D IPC"]
- Hacking: ["Section 66 IT Act"]
- Identity Theft: ["Section 66C IT Act"]
- Defamation: ["Section 500 IPC"]
- Cyber Bullying: ["Section 67 IT Act"]

Schema:
{{
  "crime_type": "ONE single category name from the list above",
  "severity": "Low/Medium/High/Critical",
  "severity_reason": "1-sentence",
  "confidence": 0.0-1.0,
  "entities": {{
    "phone_numbers": [], "upi_ids": [], "bank_names": [], "urls_domains": [], 
    "social_handles": [], "crypto_wallets": [], "ip_addresses": [],
    "amount_lost": 0, "suspect_name": "", "platform": "", "location": ""
  }},
  "summary": "max 2 sentences",
  "recommended_sections": ["IT Act / IPC sections (be specific based on reference)"]
}}

Complaint: "{complaint_text}"

Response:
"""

    def _normalize_crime_type(self, value, complaint_text: str = "") -> str:
        """Normalize crime_type into a clean, concise category string."""
        parts = []
        if isinstance(value, list):
            parts = [str(v).strip() for v in value if str(v).strip()]
        elif isinstance(value, str):
            s = value.strip()
            if s.startswith("[") and s.endswith("]"):
                try:
                    parsed = json.loads(s)
                    if isinstance(parsed, list):
                        parts = [str(v).strip() for v in parsed if str(v).strip()]
                except Exception:
                    parts = [p.strip().strip('"').strip("'") for p in s[1:-1].split(",") if p.strip()]
            elif s.startswith("{") and s.endswith("}"):
                parts = [p.strip().strip('"').strip("'") for p in s[1:-1].split(",") if p.strip()]
            else:
                parts = [p.strip() for p in s.split(",") if p.strip()]

        specific = [p for p in parts if p.lower() != "other"]
        if specific:
            parts = specific

        if len(parts) > 3 and complaint_text:
            return self._heuristic_classify(complaint_text)["crime_type"]
        if len(parts) > 2:
            parts = parts[:2]

        result = ", ".join(parts) if parts else "Other"
        if result == "Other" and complaint_text:
            heuristic = self._heuristic_classify(complaint_text)["crime_type"]
            if heuristic != "Other":
                return heuristic
        return result

    def _extract_inr_amount(self, complaint_text: str, entities: dict) -> float:
        """Best-effort extraction of lost INR amount from entities or text."""
        amt = (entities or {}).get("amount_lost")
        if isinstance(amt, (int, float)) and amt > 0:
            return float(amt)
        if isinstance(amt, str):
            digits = re.sub(r"[^\d.]", "", amt)
            if digits:
                try:
                    return float(digits)
                except ValueError:
                    pass
        t = complaint_text or ""
        matches = re.findall(r"(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d+)?)|([\d,]+(?:\.\d+)?)\s*(?:inr|rupees)", t, flags=re.IGNORECASE)
        vals = []
        for g1, g2 in matches:
            raw = (g1 or g2).replace(",", "")
            try:
                vals.append(float(raw))
            except ValueError:
                pass
        return max(vals) if vals else 0.0

    def _calibrate_severity(self, llm_severity: str, complaint_text: str, entities: dict) -> str:
        """Calibrate severity so small/attempted cases aren't all marked High and huge/remote-access thefts are Critical."""
        t = (complaint_text or "").lower()
        amt = self._extract_inr_amount(complaint_text, entities)
        has_crypto_theft = bool(re.search(r"\b\d+(?:\.\d+)?\s*(?:btc|eth|bitcoin)\b", t)) or "bc1q" in t
        has_remote_takeover = any(k in t for k in ("anydesk", "teamviewer", "zeus trojan", "ransomware", "encrypted"))
        no_loss_attempt = any(k in t for k in ("didn't click", "did not click", "not click", "never shared", "asked me to")) and amt == 0

        if amt >= 100000 or (has_crypto_theft and ("transfer" in t or "stolen" in t)) or has_remote_takeover:
            return "Critical"
        if amt >= 25000:
            return "High"
        if 5000 <= amt < 25000:
            return "Medium"
        if 0 < amt < 5000:
            return "Low"

        # No explicit INR amount detected
        if any(k in t for k in ("changed my password", "account had been compromised", "unauthorized access", "strange transaction")):
            return "Medium"
        if no_loss_attempt or any(k in t for k in ("test", "link:", "yopmail", "asked me to transfer")):
            return "Low" if "asked me to" in t or "didn't click" in t or "did not click" in t else "Medium"

        s = (llm_severity or "").strip().capitalize()
        return s if s in ("Low", "Medium", "High", "Critical") else "Medium"

    def _heuristic_classify(self, complaint_text: str) -> dict:
        """Deterministic keyword fallback when Ollama is unavailable or returns invalid JSON."""
        t = (complaint_text or "").lower()
        if any(k in t for k in ("telegram", "stock signals", "trading app", "part-time job", "investment", "task scam")):
            crime_type = "Financial Fraud"
            severity = "High"
            sections = ["Section 66D IT Act"]
        elif any(k in t for k in ("upi", "gpay", "phonepe", "paytm", "otp", "kyc", "bank officer", "fraud department", "debited")):
            crime_type = "UPI/OTP Scam" if any(k in t for k in ("upi", "otp", "gpay", "phonepe", "paytm")) else "Phishing/Fraud"
            severity = "High"
            sections = ["Section 66D IT Act"]
        elif any(k in t for k in ("phishing", "fake link", "recovery@", "yopmail", "login page")):
            crime_type = "Phishing/Fraud"
            severity = "High"
            sections = ["Section 66D IT Act"]
        elif any(k in t for k in ("ransomware", "loud alarm", "locked", "encrypted", "hacked", "tech support", "malware", "virus")):
            crime_type = "Ransomware/Hacking"
            severity = "Critical" if "ransom" in t or "encrypt" in t else "High"
            sections = ["Section 66 IT Act"]
        elif any(k in t for k in ("impersonat", "fake profile", "identity", "aadhaar", "pan card", "stolen photo")):
            crime_type = "Identity Theft"
            severity = "High"
            sections = ["Section 66C IT Act"]
        elif any(k in t for k in ("bully", "harass", "abusive", "stalk", "threat", "blackmail")):
            crime_type = "Cyberbullying"
            severity = "Medium"
            sections = ["Section 67 IT Act"]
        else:
            crime_type = "Other"
            severity = "Low"
            sections = []

        severity = self._calibrate_severity(severity, complaint_text, {})

        return {
            "crime_type": crime_type,
            "severity": severity,
            "severity_reason": "Classified via keyword fallback while AI model response was unavailable.",
            "confidence": 0.45 if crime_type != "Other" else 0.2,
            "entities": {
                "phone_numbers": [],
                "upi_ids": [],
                "bank_names": [],
                "urls_domains": [],
                "social_handles": [],
                "crypto_wallets": [],
                "ip_addresses": [],
                "amount_lost": None,
                "suspect_name": None,
                "platform": None,
                "location": None,
            },
            "summary": (complaint_text or "").strip()[:220] or "No complaint description provided.",
            "recommended_sections": sections,
        }

    def _parse_response(self, raw_text: str, complaint_text: str = "") -> dict:
        """
        Extracts and parses JSON from the model's response.
        Handles <think> blocks, markdown code fences, and malformed text.
        """
        if not raw_text:
            return self._heuristic_classify(complaint_text)

        try:
            cleaned = re.sub(r"<think>[\s\S]*?</think>", "", raw_text, flags=re.IGNORECASE).strip()

            if "```json" in cleaned:
                cleaned = cleaned.split("```json", 1)[1].split("```", 1)[0].strip()
            elif "```" in cleaned:
                cleaned = cleaned.split("```", 1)[1].split("```", 1)[0].strip()

            start = cleaned.find("{")
            end = cleaned.rfind("}")
            if start != -1 and end != -1 and end > start:
                cleaned = cleaned[start : end + 1]

            parsed = json.loads(cleaned)

            if isinstance(parsed, dict) and "crime_type" in parsed:
                parsed["crime_type"] = self._normalize_crime_type(parsed.get("crime_type"), complaint_text)
                if not isinstance(parsed.get("entities"), dict):
                    parsed["entities"] = {}
                parsed["severity"] = self._calibrate_severity(
                    parsed.get("severity"), complaint_text, parsed.get("entities", {})
                )
                if not isinstance(parsed.get("recommended_sections"), list):
                    parsed["recommended_sections"] = []
                return parsed

            return self._heuristic_classify(complaint_text)

        except (json.JSONDecodeError, IndexError, KeyError) as e:
            logger.error("[MistralService] JSON Parsing failed: %s", e)
            return self._heuristic_classify(complaint_text)

    def validate_entities(self, text: str, entities: dict) -> dict:
        """
        Runs regex safety checks to catch entities the LLM might have missed.
        Merges regex-found entities into the existing entities dictionary.
        
        Args:
            text (str): The raw complaint text.
            entities (dict): The dictionary of entities extracted by the LLM.
            
        Returns:
            dict: The updated dictionary with merged regex-extracted entities.
        """
        if not text:
            return entities

        try:
            # 1. Indian Phone Numbers (+91 or 10 digits)
            phone_regex = r"(?:\+91[\-\s]?)?[6-9]\d{9}"
            found_phones = re.findall(phone_regex, text)
            entities['phone_numbers'] = list(set(entities.get('phone_numbers', []) + found_phones))

            # 2. Emails
            email_regex = r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+"
            found_emails = re.findall(email_regex, text)
            entities['emails'] = list(set(entities.get('emails', []) + found_emails))

            # 3. UPI IDs (word@bank format)
            # Ensure it doesn't have a dot after the bank name (unlike emails)
            upi_regex = r"\b[\w.\-]+@[a-zA-Z0-9]+\b(?!\.)"
            found_upis = [u.strip(".,!?") for u in re.findall(upi_regex, text)]
            # Exclude anything already caught as an email just in case
            found_upis = [u for u in found_upis if not any(u in email for email in found_emails)]
            entities['upi_ids'] = list(set(entities.get('upi_ids', []) + found_upis))

            # 4. IP Addresses (IPv4)
            ip_regex = r"\b(?:\d{1,3}\.){3}\d{1,3}\b"
            found_ips = re.findall(ip_regex, text)
            entities['ip_addresses'] = list(set(entities.get('ip_addresses', []) + found_ips))

            # 5. URLs / Domains (make sure we don't just grab the domain from an email)
            # We match full URLs or strict domains but try not to match standalone "yopmail.com" if it's part of an email.
            url_regex = r"https?://[^\s]+|(?<!@)\b[\w\-]+\.[a-z]{2,}(?:/[^\s]*)?"
            found_urls = [url.strip(".,!?") for url in re.findall(url_regex, text)]
            entities['urls_domains'] = list(set(entities.get('urls_domains', []) + found_urls))

            # 5. Crypto Wallets
            btc_regex = r"\b[13][a-km-zA-HJ-NP-Z1-9]{25,34}\b"
            eth_regex = r"\b0x[a-fA-F0-9]{40}\b"
            found_crypto = re.findall(btc_regex, text) + re.findall(eth_regex, text)
            entities['crypto_wallets'] = list(set(entities.get('crypto_wallets', []) + found_crypto))

            # 6. Bank Accounts (9-18 digits)
            bank_regex = r"\b[0-9]{9,18}\b"
            found_accounts = re.findall(bank_regex, text)
            entities['bank_names'] = list(set(entities.get('bank_names', []) + found_accounts))

            # 7. IFSC Codes
            ifsc_regex = r"\b[A-Z]{4}0[A-Z0-9]{6}\b"
            found_ifsc = re.findall(ifsc_regex, text)
            entities['bank_names'] = list(set(entities.get('bank_names', []) + found_ifsc))

        except Exception as e:
            logger.error("[MistralService] Error in validate_entities regex processing: %s", e)

        return entities

    def _call_ollama_analyze(self, model_name: str, prompt: str) -> str:
        payload = {
            "model": model_name,
            "prompt": prompt,
            "stream": False,
            "format": "json",
            "options": {
                "temperature": 0.0,
                "num_predict": 768,
            },
        }
        if "qwen3" in (model_name or "").lower():
            payload["think"] = False

        response = self._session.post(self.api_url, json=payload, timeout=120)
        response.raise_for_status()
        return response.json().get("response", "")

    def analyze_complaint(self, complaint_text: str) -> dict:
        """
        Sends prompt to Ollama LLM with automatic fallback to fast_model and heuristic classifier.
        Primary entry point. Calls Ollama, extracts JSON.
        """
        if not complaint_text.strip():
            logger.warning("[MistralService] Empty complaint text.")
            return self._parse_response("", complaint_text)

        if not self._check_connection():
            logger.warning("[MistralService] Connection check failed. Using heuristic fallback.")
            return self._heuristic_classify(complaint_text)

        prompt = self._build_prompt(complaint_text)
        models_to_try = [self.model]
        if self.fast_model and self.fast_model != self.model:
            models_to_try.append(self.fast_model)

        for m in models_to_try:
            try:
                logger.info("[MistralService] Sending request to Ollama (%s)...", m)
                raw_response = self._call_ollama_analyze(m, prompt)
                parsed = self._parse_response(raw_response, complaint_text)
                if parsed.get("severity_reason") != "Classified via keyword fallback while AI model response was unavailable.":
                    return parsed
            except requests.exceptions.RequestException as e:
                logger.error(f"[MistralService] API call failed for {m}: {e}")

        return self._heuristic_classify(complaint_text)
            
    def generate_reply_draft(self, complaint_text: str, citizen_name: str) -> str:
        """
        Generate a professional email reply draft for the citizen.
        """
        system_prompt = "You are a professional cybercrime investigator writing emails to citizens."
        prompt = f"""
Write a brief, empathetic, and professional email reply to the citizen confirming receipt of their complaint.
Do NOT use placeholders like [Your Name]. Just write the body of the email.
Keep it under 3-4 sentences.

Citizen Name: {citizen_name}
Complaint Context: "{complaint_text[:400]}"

Email Body:"""
        try:
            response = self._session.post(
                self.api_url,
                json={
                    "model": self.fast_model,
                    "prompt": prompt,
                    "system": system_prompt,
                    "stream": False,
                    "options": {
                        "temperature": 0.4,
                        "num_predict": 1024,
                    }
                },
                timeout=60
            )
            response.raise_for_status()
            data = response.json()
            return data.get("response", "").strip()
        except Exception as e:
            logger.error(f"[MistralService] Reply generation failed: {e}")
            return f"Dear {citizen_name},\n\nWe have received your cybercrime complaint and are currently reviewing the details. An investigating officer will be assigned to your case shortly and will contact you if further information is required.\n\nRegards,\nCyber Crime Investigation Cell"

    def generate_decision_draft(self, complaint_text: str, crime_type: str, severity: str) -> str:
        """
        Generate a professional draft for the officer's final decision/notes.
        """
        prompt = f"""
You are a senior cybercrime investigation officer closing a case report.
Write a brief, formal summary of the investigation's initial findings and recommended next steps based on the complaint text, crime type, and severity. 
Keep it under 3-4 sentences. Use formal, objective police reporting language (e.g. "It is noted that...", "Subject reported...").
Do NOT use placeholders.

Crime Type: {crime_type}
Severity: {severity}
Complaint Context: "{complaint_text[:400]}"

Draft Note:
"""
        try:
            response = self._session.post(
                self.api_url,
                json={
                    "model": self.fast_model,
                    "prompt": prompt,
                    "stream": False,
                    "options": {
                        "temperature": 0.3,
                        "num_predict": 1024,
                    }
                },
                timeout=60
            )
            response.raise_for_status()
            data = response.json()
            return data.get("response", "").strip()
        except Exception as e:
            logger.error(f"[MistralService] Decision draft generation failed: {e}")
            return f"Initial assessment completed for {crime_type} case (Severity: {severity}). The complainant's report has been recorded and will be assigned to a cyber forensics team for further tracking and investigation."


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    svc = MistralService()
    if svc._check_connection():
        print("[OK] Ollama is reachable.")
        result = svc.analyze_complaint("Test: Someone stole my UPI money.")
        print("Response:", result)
    else:
        print("[FAIL] Ollama is not running.")
