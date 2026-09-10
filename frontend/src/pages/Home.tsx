import { Link } from "react-router-dom";
import { Shield, FileText, Brain, Search, Network, ChevronRight } from "lucide-react";

export default function Home() {
  return (
    <div className="relative flex flex-col min-h-screen overflow-hidden bg-void selection:bg-primary/20 selection:text-primary-light">
      {/* Decorative background gradients */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute top-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-secondary/5 blur-3xl" />
      </div>

      {/* Hero Section */}
      <section className="relative z-10 flex-1 flex flex-col justify-center pt-24 pb-24 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary font-semibold text-sm mb-8 ring-1 ring-primary/20 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Cyber Grievance Portal
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold text-text-high tracking-tight mb-8 leading-[1.1]">
            National Cyber <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-light">
              Grievance System
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-text-muted max-w-3xl mx-auto mb-12 leading-relaxed font-light">
            A state-of-the-art platform for reporting, analyzing, and resolving cybercrimes with AI-powered intelligence and forensic precision.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/10 text-secondary text-sm font-medium border border-secondary/20">
              <Brain size={15} /> AI Triage & OCR
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-threat-critical/10 text-threat-critical text-sm font-medium border border-threat-critical/20">
              <Network size={15} /> Fraud Network Analysis
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-threat-resolved/10 text-threat-resolved text-sm font-medium border border-threat-resolved/20">
              <Search size={15} /> Semantic RAG Search
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
            <Link
              to="/submit"
              className="group relative flex items-center justify-center gap-2 bg-primary hover:shadow-glow-cyan text-void font-semibold px-6 py-4 rounded-lg transition-all hover:-translate-y-0.5 w-full sm:w-auto"
            >
              <FileText size={20} />
              <span>File Complaint</span>
              <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to="/status"
              className="group flex items-center justify-center gap-2 bg-transparent hover:bg-surface-2 text-text-high font-semibold px-6 py-4 rounded-lg ring-1 ring-border-structural transition-all hover:-translate-y-0.5 w-full sm:w-auto"
            >
              <Search size={20} className="text-primary" />
              <span>Check Status</span>
            </Link>

            <Link
              to="/admin/login"
              className="group flex items-center justify-center gap-2 bg-transparent hover:bg-surface-2 text-text-high font-semibold px-6 py-4 rounded-lg ring-1 ring-border-structural transition-all hover:-translate-y-0.5 w-full sm:w-auto"
            >
              <Shield size={20} className="text-primary" />
              <span>Admin Login</span>
            </Link>
          </div>
        </div>
      </section>

      <footer className="relative z-10 bg-surface-1 border-t border-border-inactive py-8 text-center">
        <p className="text-sm text-text-ghost font-mono">
          © {new Date().getFullYear()} Cyber Grievance System. For demonstration purposes.
        </p>
      </footer>
    </div>
  );
}
