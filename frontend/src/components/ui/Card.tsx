import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  iconColor?: string;
  loading?: boolean;
}

// Tactical stat card — Surface Elevation 1 with cyan accent
export function StatCard({ title, value, icon: Icon, iconColor = "text-primary", loading = false }: StatCardProps) {
  return (
    <div className="bg-surface-1 border border-border-inactive rounded p-5 flex items-start gap-4 hover:border-border-structural hover:bg-surface-2 transition-all duration-200 cursor-default group">
      <div className={`p-3 rounded bg-primary/10 ${iconColor} group-hover:shadow-glow-cyan transition-shadow duration-300`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="label-tactical text-text-muted">{title}</p>
        {loading ? (
          <div className="h-7 w-20 bg-surface-2 rounded animate-pulse mt-1" />
        ) : (
          <p className="text-2xl font-bold text-text-high mt-0.5 tabular-nums">{value}</p>
        )}
      </div>
    </div>
  );
}

// Generic content card — Surface Elevation 1
interface CardProps {
  children: ReactNode;
  title?: string;
  className?: string;
}

export function Card({ children, title, className = "" }: CardProps) {
  return (
    <div className={`bg-surface-1 rounded border border-border-inactive flex flex-col ${className}`}>
      {title && (
        <div className="px-5 py-3 border-b border-border-inactive flex items-center justify-between flex-shrink-0">
          <h2 className="label-tactical text-text-muted">{title}</h2>
        </div>
      )}
      <div className="p-5 flex-grow flex flex-col">{children}</div>
    </div>
  );
}
