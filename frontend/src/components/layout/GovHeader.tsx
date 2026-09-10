import { Shield, Search } from "lucide-react";

// Tactical Dark Header — Cyber Grievance Intelligence System
export default function GovHeader() {
  return (
    <header className="bg-surface-1 text-text-high border-b border-border-inactive">
      {/* Top tactical stripe */}
      <div className="bg-void px-6 py-1.5 flex items-center justify-between border-b border-border-inactive">
        <span className="label-tactical text-primary-light tracking-widest">
          Cyber Grievance Portal
        </span>
        <span className="text-text-ghost text-[11px] font-mono">
          Ministry of Home Affairs — Cyber Crime Division
        </span>
      </div>

      {/* Main header bar */}
      <div className="px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Shield Logo */}
          <div className="w-10 h-10 rounded bg-primary/10 border border-primary/30 flex items-center justify-center flex-shrink-0">
            <Shield size={20} className="text-primary" />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-tight leading-tight text-text-high">
              Cyber Public Grievance System
            </h1>
            <p className="text-[11px] text-text-muted font-medium">
              AI-Powered Complaint Investigation Portal — Official Use Only
            </p>
          </div>
        </div>

        {/* Search bar */}
        <div className="hidden md:flex items-center gap-2 bg-void border border-border-inactive rounded px-3 py-2 w-72 focus-within:border-primary focus-within:shadow-glow-cyan transition-all">
          <Search size={14} className="text-text-ghost" />
          <input
            type="text"
            placeholder="Search complaints, IPs, entities..."
            className="bg-transparent text-sm text-text-high placeholder-text-ghost outline-none w-full font-mono text-[13px]"
          />
        </div>
      </div>
    </header>
  );
}
