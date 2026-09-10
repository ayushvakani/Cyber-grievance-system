import { Settings as SettingsIcon, Save, Key, Database, BellRing } from "lucide-react";

export default function Settings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-text-high flex items-center gap-2">
            <SettingsIcon size={24} className="text-primary" /> System Settings
          </h1>
          <p className="text-sm font-mono text-text-muted mt-1">
            Configure investigation portal preferences and integrations
          </p>
        </div>
        <button className="bg-primary hover:shadow-glow-cyan text-void text-sm font-semibold uppercase tracking-wider px-5 py-2.5 rounded flex items-center gap-2 transition-all">
          <Save size={16} /> Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left col */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-surface-1 border border-border-inactive rounded p-6 space-y-5 shadow-sm">
            <h2 className="label-tactical text-text-high flex items-center gap-2 border-b border-border-inactive pb-3">
              <Key size={16} className="text-primary" /> AI API Configurations
            </h2>
            
            <div>
              <label className="block text-xs font-mono font-semibold text-text-ghost uppercase tracking-wider mb-2">Ollama / Local LLM Endpoint</label>
              <input type="text" defaultValue="http://localhost:11434" className="w-full text-sm font-mono border border-border-inactive rounded px-3 py-2.5 bg-void text-text-high outline-none focus:border-primary focus:shadow-glow-cyan transition-all" />
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold text-text-ghost uppercase tracking-wider mb-2">Mistral Model Name</label>
              <input type="text" defaultValue="mistral" className="w-full text-sm font-mono border border-border-inactive rounded px-3 py-2.5 bg-void text-text-high outline-none focus:border-primary focus:shadow-glow-cyan transition-all" />
            </div>
            
            <div>
              <label className="block text-xs font-mono font-semibold text-text-ghost uppercase tracking-wider mb-2">HuggingFace Embeddings Model</label>
              <input type="text" defaultValue="sentence-transformers/all-MiniLM-L6-v2" className="w-full text-sm font-mono border border-border-inactive rounded px-3 py-2.5 bg-void text-text-high outline-none focus:border-primary focus:shadow-glow-cyan transition-all" />
            </div>
          </div>

          <div className="bg-surface-1 border border-border-inactive rounded p-6 space-y-5 shadow-sm">
            <h2 className="label-tactical text-text-high flex items-center gap-2 border-b border-border-inactive pb-3">
              <Database size={16} className="text-threat-medium" /> Database Endpoints
            </h2>
            
            <div>
              <label className="block text-xs font-mono font-semibold text-text-ghost uppercase tracking-wider mb-2">Neo4j Graph Database URI</label>
              <input type="text" defaultValue="bolt://localhost:7687" className="w-full text-sm font-mono border border-border-inactive rounded px-3 py-2.5 bg-void text-text-high outline-none focus:border-primary focus:shadow-glow-cyan transition-all" />
            </div>

            <div>
              <label className="block text-xs font-mono font-semibold text-text-ghost uppercase tracking-wider mb-2">PostgreSQL Connection String</label>
              <input type="password" defaultValue="postgresql://user:pass@localhost:5432/db" className="w-full text-sm font-mono border border-border-inactive rounded px-3 py-2.5 bg-void text-text-high outline-none focus:border-primary focus:shadow-glow-cyan transition-all" />
            </div>
          </div>
        </div>

        {/* Right col */}
        <div className="space-y-6">
          <div className="bg-surface-1 border border-border-inactive rounded p-6 space-y-5 shadow-sm">
            <h2 className="label-tactical text-text-high flex items-center gap-2 border-b border-border-inactive pb-3">
              <BellRing size={16} className="text-threat-resolved" /> Notification Preferences
            </h2>
            
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center justify-center">
                 <input type="checkbox" defaultChecked className="w-4 h-4 appearance-none rounded border border-border-inactive bg-void checked:bg-primary checked:border-primary peer transition-all" />
                 <svg className="absolute w-3 h-3 text-void hidden peer-checked:block pointer-events-none" viewBox="0 0 14 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 5L4.5 8.5L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                 </svg>
              </div>
              <span className="text-sm font-mono text-text-muted group-hover:text-text-high transition-colors">Email on Critical Anomalies</span>
            </label>
            
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center justify-center">
                 <input type="checkbox" defaultChecked className="w-4 h-4 appearance-none rounded border border-border-inactive bg-void checked:bg-primary checked:border-primary peer transition-all" />
                 <svg className="absolute w-3 h-3 text-void hidden peer-checked:block pointer-events-none" viewBox="0 0 14 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 5L4.5 8.5L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                 </svg>
              </div>
              <span className="text-sm font-mono text-text-muted group-hover:text-text-high transition-colors">Daily Digest Report</span>
            </label>
            
            <label className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center justify-center">
                 <input type="checkbox" className="w-4 h-4 appearance-none rounded border border-border-inactive bg-void checked:bg-primary checked:border-primary peer transition-all" />
                 <svg className="absolute w-3 h-3 text-void hidden peer-checked:block pointer-events-none" viewBox="0 0 14 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 5L4.5 8.5L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                 </svg>
              </div>
              <span className="text-sm font-mono text-text-muted group-hover:text-text-high transition-colors">Slack Webhook Alerts</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
