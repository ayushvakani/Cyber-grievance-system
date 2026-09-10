// Tactical severity/status badges with monospaced uppercase styling
type BadgeVariant = "high" | "critical" | "medium" | "low" | "resolved" | "pending" | "default" | "info";

const variantStyles: Record<BadgeVariant, string> = {
  critical: "bg-[rgba(239,68,68,0.12)] text-threat-critical border border-[rgba(239,68,68,0.4)]",
  high:     "bg-[rgba(245,158,11,0.12)] text-threat-high border border-[rgba(245,158,11,0.4)]",
  medium:   "bg-[rgba(59,130,246,0.12)] text-secondary border border-[rgba(59,130,246,0.4)]",
  low:      "bg-[rgba(16,185,129,0.12)] text-threat-resolved border border-[rgba(16,185,129,0.4)]",
  resolved: "bg-[rgba(16,185,129,0.12)] text-threat-resolved border border-[rgba(16,185,129,0.4)]",
  pending:  "bg-[rgba(148,163,184,0.1)] text-text-muted border border-[rgba(148,163,184,0.3)]",
  info:     "bg-[rgba(6,182,212,0.12)] text-primary border border-[rgba(6,182,212,0.4)]",
  default:  "bg-[rgba(6,182,212,0.12)] text-primary border border-[rgba(6,182,212,0.4)]",
};

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  score?: number; // optional confidence %
  dot?: boolean;  // show pulsing severity dot
}

export default function Badge({ label, variant = "default", score, dot = false }: BadgeProps) {
  const style = variantStyles[variant] || variantStyles.default;

  // Determine dot color
  const dotColor = variant === "critical" ? "bg-threat-critical" :
                   variant === "high" ? "bg-threat-high" :
                   variant === "resolved" || variant === "low" ? "bg-threat-resolved" :
                   "bg-primary";

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-[0.08em] ${style}`}>
      {dot && (
        <span className="relative flex h-1.5 w-1.5">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dotColor}`} />
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${dotColor}`} />
        </span>
      )}
      {label}
      {score !== undefined && (
        <span className="opacity-70 font-normal">{score}%</span>
      )}
    </span>
  );
}

// Helper to auto-detect variant from severity string
export function severityVariant(severity: string): BadgeVariant {
  const s = severity?.toLowerCase();
  if (s === "critical") return "critical";
  if (s === "high") return "high";
  if (s === "medium") return "medium";
  if (s === "low") return "low";
  return "default";
}

export function statusVariant(status: string): BadgeVariant {
  if (status === "resolved") return "resolved";
  if (status === "pending") return "pending";
  return "default";
}
