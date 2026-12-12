import React from "react";
import { ShieldAlert, AlertTriangle, Link2, Phone, Mail, Wallet } from "lucide-react";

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

  const uniqueEntities = entities.reduce((acc: OsintEntity[], current) => {
    let normalized = current.value.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    if (/^\d{10,}$/.test(normalized)) {
      normalized = normalized.slice(-10);
    }

    const existsIndex = acc.findIndex((item) => {
      let itemNormalized = item.value.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
      if (/^\d{10,}$/.test(itemNormalized)) {
        itemNormalized = itemNormalized.slice(-10);
      }
      return itemNormalized === normalized;
    });

    if (existsIndex === -1) {
      acc.push(current);
    } else if (current.osint.risk_score > acc[existsIndex].osint.risk_score) {
      acc[existsIndex] = current;
    }
    return acc;
  }, []);

  const getIcon = (type: string) => {
    if (type === "phone_numbers") return <Phone size={15} />;
    if (type === "urls_domains") return <Link2 size={15} />;
    if (type === "emails") return <Mail size={15} />;
    if (type === "crypto_wallets") return <Wallet size={15} />;
    return <AlertTriangle size={15} />;
  };

  const getPillStyle = (score: number) => {
    if (score >= 70) return "bg-[#FCE9E6] text-[#9A312B]";
    if (score >= 40) return "bg-[#FFF1D6] text-[#88520E]";
    return "bg-[#E3F3ED] text-[#166048]";
  };

  const getBarColor = (score: number) => {
    if (score >= 70) return "#9A312B";
    if (score >= 40) return "#88520E";
    return "#166048";
  };

  return (
    <div className="cpg-box">
      <h2 className="cpg-box-header flex items-center gap-2">
        <ShieldAlert size={18} className="text-[#205493]" />
        <span>Threat intelligence (OSINT)</span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {uniqueEntities.map((entity, idx) => (
          <div
            key={idx}
            className="p-4 rounded border border-[#DCE3EB] bg-[#F8FAFC] flex flex-col"
          >
            <div className="flex justify-between items-start gap-2 mb-3">
              <div className="flex items-center gap-2 font-mono font-semibold text-sm text-[#172B44] min-w-0">
                {getIcon(entity.type)}
                <span className="truncate" title={entity.value}>
                  {entity.value}
                </span>
              </div>
              {entity.osint.status && (
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-[4px] whitespace-nowrap ${getPillStyle(
                    entity.osint.risk_score
                  )}`}
                >
                  {entity.osint.status}
                </span>
              )}
            </div>

            <div className="mb-3">
              <div className="flex justify-between text-xs mb-1 text-[#526477]">
                <span>Risk score</span>
                <span className="font-semibold text-[#172B44] tabular-nums">
                  {entity.osint.risk_score}/100
                </span>
              </div>
              <div className="w-full bg-[#DCE3EB] rounded-[2px] h-2 overflow-hidden">
                <div
                  className="h-full rounded-[2px]"
                  style={{
                    width: `${entity.osint.risk_score}%`,
                    backgroundColor: getBarColor(entity.osint.risk_score),
                  }}
                />
              </div>
            </div>

            {entity.osint.flags && entity.osint.flags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-auto">
                {entity.osint.flags.map((flag, i) => (
                  <span
                    key={i}
                    className={`text-xs font-medium px-2 py-0.5 rounded-[4px] ${getPillStyle(
                      entity.osint.risk_score
                    )}`}
                  >
                    {flag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
