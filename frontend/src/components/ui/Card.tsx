import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  icon?: LucideIcon;
  iconColor?: string;
  loading?: boolean;
}

export function StatCard({ title, value, loading = false }: StatCardProps) {
  return (
    <div className="bg-white p-4">
      <p className="text-xs text-[#526477] font-medium">{title}</p>
      {loading ? (
        <div className="h-7 w-20 bg-[#EDF4F7] rounded animate-pulse mt-1" />
      ) : (
        <p className="text-2xl font-semibold text-[#172B44] mt-0.5 tabular-nums">{value}</p>
      )}
    </div>
  );
}

interface CardProps {
  children: ReactNode;
  title?: string;
  className?: string;
}

export function Card({ children, title, className = "" }: CardProps) {
  return (
    <div className={`bg-white rounded-md border border-[#DCE3EB] flex flex-col min-w-0 ${className}`}>
      {title && (
        <div className="px-5 py-3.5 border-b border-[#DCE3EB] flex items-center justify-between flex-shrink-0">
          <h2 className="text-lg font-semibold text-[#172B44] m-0">{title}</h2>
        </div>
      )}
      <div className="p-5 flex-grow flex flex-col min-w-0">{children}</div>
    </div>
  );
}
