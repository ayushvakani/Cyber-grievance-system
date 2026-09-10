import React from "react";
import { ShieldAlert, ShieldCheck, AlertTriangle, Link2, Phone, Mail, Wallet } from "lucide-react";

type OsintData = {
  source: string;
  risk_score: number;
  flags: string[];
  status: string;
  details?: string;
};

export type OsintEntity = {
  type: string;
  value: string;
  osint: OsintData;
};

interface OsintPanelProps {
  entities: OsintEntity[];
}

export default function OsintPanel({ entities }: OsintPanelProps) {
  if (!entities || entities.length === 0) {
    return null;
  }

  // Deduplicate entities based on normalized value
  const uniqueEntities = entities.reduce((acc: OsintEntity[], current) => {
    // Normalize value (remove all non-alphanumeric chars for comparison)
    let normalized = current.value.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    
    // If the normalized value is 10 or more digits, it's likely a phone number. 
    // Take the last 10 digits to strip country codes like +91
    if (/^\d{10,}$/.test(normalized)) {
      normalized = normalized.slice(-10);
    }
    
    // Check if we already have an entity with the same normalized value
    const existsIndex = acc.findIndex(item => {
      let itemNormalized = item.value.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
      if (/^\d{10,}$/.test(itemNormalized)) {
        itemNormalized = itemNormalized.slice(-10);
      }
      return itemNormalized === normalized;
    });
    
    // If it doesn't exist, push it
    if (existsIndex === -1) {
      acc.push(current);
    } else if (current.osint.risk_score > acc[existsIndex].osint.risk_score) {
      // If we find a duplicate with a higher risk score, replace the old one
      acc[existsIndex] = current;
    }
    return acc;
  }, []);

  const getIcon = (type: string) => {
    if (type === "phone_numbers") return <Phone size={16} />;
    if (type === "urls_domains") return <Link2 size={16} />;
    if (type === "emails") return <Mail size={16} />;
    if (type === "crypto_wallets") return <Wallet size={16} />;
    return <AlertTriangle size={16} />;
  };

  const getRiskColor = (score: number) => {
    if (score >= 70) return "text-threat-critical bg-threat-critical/5 border-threat-critical/30";
    if (score >= 40) return "text-threat-medium bg-threat-medium/5 border-threat-medium/30";
    return "text-threat-resolved bg-threat-resolved/5 border-threat-resolved/30";
  };

  const getProgressColor = (score: number) => {
    if (score >= 70) return "bg-threat-critical shadow-[0_0_8px_rgba(183,32,46,0.8)]";
    if (score >= 40) return "bg-threat-medium shadow-[0_0_8px_rgba(234,179,8,0.8)]";
    return "bg-threat-resolved shadow-[0_0_8px_rgba(22,163,74,0.8)]";
  };

  const getFlagColor = (score: number) => {
    if (score >= 70) return "bg-threat-critical/10 border-threat-critical/20 text-threat-critical";
    if (score >= 40) return "bg-threat-medium/10 border-threat-medium/20 text-threat-medium";
    return "bg-threat-resolved/10 border-threat-resolved/20 text-threat-resolved";
  };

  return (
    <div className="bg-surface-1 rounded border border-border-inactive p-5 mt-6">
      <div className="flex items-center gap-2 mb-5">
        <ShieldAlert className="text-primary" size={20} />
        <h3 className="label-tactical text-text-high">Real-Time Threat Intelligence (OSINT)</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {uniqueEntities.map((entity, idx) => (
          <div key={idx} className={`p-5 rounded border ${getRiskColor(entity.osint.risk_score)} flex flex-col shadow-sm transition-all hover:bg-surface-2`}>
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-2 font-mono font-bold text-sm">
                {getIcon(entity.type)}
                <span className="truncate max-w-[200px]" title={entity.value}>{entity.value}</span>
              </div>
              {entity.osint.status && (
                <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded bg-void/50 border border-border-inactive shadow-sm">
                  {entity.osint.status}
                </span>
              )}
            </div>
            
            <div className="mb-4">
              <div className="flex justify-between text-xs mb-1.5 font-mono">
                <span className="opacity-80">Risk Score</span>
                <span className="font-bold">{entity.osint.risk_score}/100</span>
              </div>
              <div className="w-full bg-void rounded-full h-1.5 border border-border-inactive overflow-hidden">
                <div className={`h-full rounded-full transition-all ${getProgressColor(entity.osint.risk_score)}`} style={{ width: `${entity.osint.risk_score}%` }}></div>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-3 flex-grow">
              {entity.osint.flags && entity.osint.flags.map((flag, i) => (
                <span key={i} className={`text-[10px] font-mono font-semibold px-2 py-1 rounded border ${getFlagColor(entity.osint.risk_score)}`}>
                  {flag}
                </span>
              ))}
            </div>
            
            <div className="text-[10px] font-mono opacity-80 flex justify-between items-end mt-2 uppercase tracking-widest">
              <span className="font-semibold">{entity.osint.source}</span>
            </div>
            
            {entity.osint.details && (
              <div className="mt-4 pt-3 border-t border-current/10 text-xs font-mono opacity-90 leading-relaxed">
                {entity.osint.details}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
