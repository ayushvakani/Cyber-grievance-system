import { useState } from "react";
import { Play, Activity, Database, Network, BrainCircuit, CheckCircle2, ChevronDown, ChevronUp, ShieldAlert } from "lucide-react";
import { api } from "../services/api";

export default function PipelineDemo() {
  const [text, setText] = useState(
    "I was scammed out of 10,000 INR via a fake trading app link sent on Telegram by 9876543210. The app asked me to invest more to unlock my funds."
  );
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<any[]>([]);
  const [demoId, setDemoId] = useState<string | null>(null);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  const runPipeline = async () => {
    if (!text.trim()) return;
    setRunning(true);
    setSteps([]);
    setDemoId(null);
    setExpandedStep(null);
    
    try {
      // Create a dummy timeline array that we will fill up over time to simulate a live process
      const res = await api.simulatePipeline(text);
      setDemoId(res.demo_id);
      
      // Simulate live streaming by sequentially revealing the steps
      for (let i = 0; i < res.steps.length; i++) {
        await new Promise((r) => setTimeout(r, 1200)); // fake delay between steps for presentation
        setSteps((prev) => [...prev, res.steps[i]]);
      }
    } catch (e) {
      alert("Pipeline simulation failed.");
    } finally {
      setRunning(false);
    }
  };

  const getStepIcon = (idx: number) => {
    switch (idx) {
      case 0: return <BrainCircuit size={16} className="text-purple-400" />;
      case 1: return <Network size={16} className="text-blue-400" />;
      case 2: return <Database size={16} className="text-amber-400" />;
      case 3: return <Activity size={16} className="text-orange-400" />;
      case 4: return <ShieldAlert size={16} className="text-threat-critical" />;
      case 5: return <CheckCircle2 size={16} className="text-threat-resolved" />;
      default: return <Activity size={16} className="text-primary" />;
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="bg-surface-1 p-6 rounded border border-border-inactive shadow-sm">
        <h1 className="text-xl font-bold text-text-high flex items-center gap-2">
          <Activity size={24} className="text-primary" /> RAG Pipeline Simulator
        </h1>
        <p className="text-sm font-mono text-text-muted mt-2">
          Interactive demo showing the internal 7-step architecture of the cyber grievance pipeline.
        </p>
      </div>

      <div className="bg-surface-1 p-6 rounded border border-border-inactive shadow-sm space-y-4">
        <label className="block text-xs font-mono font-bold text-text-ghost uppercase tracking-wider">Input Complaint</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={running}
          className="w-full bg-void border border-border-inactive rounded p-4 text-sm font-mono text-text-high focus:border-primary focus:shadow-glow-cyan outline-none min-h-[100px] transition-all"
          placeholder="Paste a complaint here..."
        />
        
        <button
          onClick={runPipeline}
          disabled={running}
          className="bg-primary hover:shadow-glow-cyan text-void text-sm font-bold uppercase tracking-wider px-6 py-3 rounded flex items-center gap-2 transition-all disabled:opacity-50"
        >
          {running ? (
            <span className="animate-spin h-4 w-4 border-2 border-void border-t-transparent rounded-full" />
          ) : (
            <Play size={16} className="fill-current" />
          )}
          {running ? "Processing Pipeline..." : "Run AI Pipeline"}
        </button>
      </div>

      {/* Execution Timeline */}
      {(steps.length > 0 || running) && (
        <div className="bg-surface-2 p-6 rounded border border-border-inactive shadow-sm">
          <h2 className="label-tactical text-text-high mb-6 flex items-center justify-between">
            <span>Execution Trace {demoId && <span className="text-xs text-primary ml-2 font-mono">({demoId})</span>}</span>
            {running && <span className="text-xs text-primary animate-pulse font-mono flex items-center gap-2"><Activity size={12}/> Running...</span>}
          </h2>

          <div className="space-y-4">
            {steps.map((s, idx) => (
              <div key={idx} className="bg-surface-1 border border-border-inactive rounded shadow-sm overflow-hidden">
                <div 
                  className="px-5 py-3 bg-void border-b border-border-inactive flex items-center justify-between cursor-pointer hover:bg-surface-2 transition-colors"
                  onClick={() => setExpandedStep(expandedStep === idx ? null : idx)}
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-surface-2 p-2 rounded shadow-sm border border-border-inactive">
                      {getStepIcon(idx)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-text-high font-mono tracking-tight">
                        <span className="text-text-ghost mr-2">[{s.step}/6]</span> 
                        {s.name}
                      </p>
                      <p className="text-xs text-text-muted font-mono mt-0.5">Completed in <span className="text-primary">{s.time}s</span></p>
                    </div>
                  </div>
                  {expandedStep === idx ? <ChevronUp size={18} className="text-text-ghost"/> : <ChevronDown size={18} className="text-text-ghost"/>}
                </div>
                
                {expandedStep === idx && (
                  <div className="p-5 bg-[#0d1117] overflow-x-auto text-xs text-[#0eebe3] font-mono border-t border-border-inactive shadow-inner">
                    <pre>{JSON.stringify(s.data, null, 2)}</pre>
                  </div>
                )}
              </div>
            ))}

            {running && steps.length < 6 && (
              <div className="flex items-center gap-4 p-5 bg-surface-1 border border-dashed border-border-inactive rounded opacity-70">
                <div className="animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full shadow-glow-cyan" />
                <span className="text-sm font-mono font-semibold text-text-ghost uppercase tracking-widest">Executing step {steps.length + 1}...</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
