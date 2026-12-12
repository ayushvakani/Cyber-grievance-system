// Status and severity pill badges matching reference light theme
type BadgeVariant = "high" | "critical" | "medium" | "low" | "resolved" | "pending" | "default" | "info";

const variantStyles: Record<BadgeVariant, string> = {
  critical: "bg-[#FCE9E6] text-[#9A312B]",
  high:     "bg-[#FFF1D6] text-[#88520E]",
  medium:   "bg-[#E9EFF6] text-[#234E79]",
  low:      "bg-[#E3F3ED] text-[#166048]",
  resolved: "bg-[#E3F3ED] text-[#166048]",
  pending:  "bg-[#FFF1D6] text-[#88520E]",
  info:     "bg-[#E9EFF6] text-[#234E79]",
  default:  "bg-[#E9EFF6] text-[#234E79]",
};

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  score?: number;
  dot?: boolean;
}

export default function Badge({ label, variant = "default", score }: BadgeProps) {
  const style = variantStyles[variant] || variantStyles.default;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-[4px] text-xs font-medium whitespace-nowrap ${style}`}>
      {label}
      {score !== undefined && (
        <span className="opacity-75 font-normal tabular-nums">{score}%</span>
      )}
    </span>
  );
}

export function severityVariant(severity: string): BadgeVariant {
  const s = severity?.toLowerCase();
  if (s === "critical") return "critical";
  if (s === "high") return "high";
  if (s === "medium") return "medium";
  if (s === "low") return "low";
  return "default";
}

export function statusVariant(status: string): BadgeVariant {
  const s = status?.toLowerCase();
  if (s === "resolved") return "resolved";
  if (s === "pending") return "pending";
  return "default";
}
