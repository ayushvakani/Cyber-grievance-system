import { useState } from "react";
import { Play, ChevronDown, ChevronUp } from "lucide-react";
import { api } from "../services/api";

export default function PipelineDemo() {
  const [text, setText] = useState(
    "I was scammed out of 10,000 INR via a fake trading app link sent on Telegram by 9876543210. The app asked me to invest more to unlock my funds."
  );
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState<any[]>([]);
  const [totalStages, setTotalStages] = useState<number | null>(null);
  const [demoId, setDemoId] = useState<string | null>(null);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runPipeline = async () => {
    if (!text.trim()) return;
    setRunning(true);
    setSteps([]);
    setTotalStages(null);
    setDemoId(null);
    setExpandedStep(null);
    setError(null);

    try {
      const res = await api.simulatePipeline(text);
      setDemoId(res.demo_id || null);
      const allSteps = Array.isArray(res.steps) ? res.steps : [];
      setTotalStages(allSteps.length);

      for (let i = 0; i < allSteps.length; i++) {
        await new Promise((r) => setTimeout(r, 400));
        setSteps((prev) => [...prev, allSteps[i]]);
      }
    } catch (e: any) {
      setError(e.message || "Pipeline simulation failed. Please check that the backend is running.");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-[29px] font-semibold text-[#172B44] m-0">
          AI pipeline simulator
        </h1>
        <small className="text-sm text-[#526477]">
          Interactive simulation of the complaint analysis pipeline
        </small>
      </div>

      <div className="cpg-box space-y-4">
        <p className="text-sm text-[#526477] m-0">
          Run a simulated execution trace on sample or custom complaint text to inspect each stage output and timing.
        </p>

        <label className="block font-semibold text-sm text-[#172B44]">
          Complaint text
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={running}
            placeholder="Paste a complaint description here..."
            className="cpg-input mt-1.5 min-h-[110px] resize-y"
          />
        </label>

        {error && (
          <p role="alert" className="text-sm font-medium text-[#9A312B] bg-[#FCE9E6] px-3 py-2.5 rounded m-0">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={runPipeline}
          disabled={running || !text.trim()}
          className="cpg-btn"
        >
          <Play size={16} aria-hidden="true" />
          <span>{running ? "Running simulation..." : "Run simulation"}</span>
        </button>
      </div>

      {(steps.length > 0 || running) && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[19px] font-semibold text-[#172B44] m-0">
              Execution trace
              {demoId && (
                <span className="ml-2 text-xs font-mono font-normal text-[#526477]">
                  ({demoId})
                </span>
              )}
            </h2>
            {running && (
              <span className="text-xs font-medium text-[#205493]">
                Processing stage {steps.length + 1}
                {totalStages ? ` of ${totalStages}` : ""}...
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            {steps.map((s, idx) => {
              const isOpen = expandedStep === idx;
              const stageTotal = totalStages || steps.length;
              return (
                <div
                  key={idx}
                  className="bg-white border border-[#DCE3EB] rounded-md overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedStep(isOpen ? null : idx)}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F8FAFC]"
                    aria-expanded={isOpen}
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-[#172B44] text-[15px]">
                        {s.step ?? idx + 1}/{stageTotal}. {s.name}
                      </span>
                      <span className="ml-2 text-xs font-medium text-[#166048] bg-[#E3F3ED] px-2 py-0.5 rounded-[4px]">
                        Completed in {s.time}s
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronUp size={18} className="text-[#526477] flex-shrink-0" />
                    ) : (
                      <ChevronDown size={18} className="text-[#526477] flex-shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-5 py-4 bg-[#F8FAFC] border-t border-[#DCE3EB] overflow-x-auto text-xs font-mono text-[#263749]">
                      <pre className="m-0">{JSON.stringify(s.data, null, 2)}</pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
