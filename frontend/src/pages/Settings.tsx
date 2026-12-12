import React, { useState } from "react";

export default function Settings() {
  const [ollamaUrl, setOllamaUrl] = useState("http://localhost:11434");
  const [modelName, setModelName] = useState("mistral");
  const [embedModel, setEmbedModel] = useState("sentence-transformers/all-MiniLM-L6-v2");
  const [neo4jUri, setNeo4jUri] = useState("bolt://localhost:7687");
  const [pgConn, setPgConn] = useState("postgresql://user:pass@localhost:5432/db");
  const [notifyCritical, setNotifyCritical] = useState(true);
  const [notifyDigest, setNotifyDigest] = useState(true);
  const [notifySlack, setNotifySlack] = useState(false);

  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    setError(null);

    if (!ollamaUrl.trim() || !modelName.trim() || !embedModel.trim() || !neo4jUri.trim()) {
      setError("Please fill in all required endpoint and model fields before saving.");
      return;
    }

    try {
      localStorage.setItem(
        "cpg_portal_settings",
        JSON.stringify({
          ollamaUrl,
          modelName,
          embedModel,
          neo4jUri,
          notifyCritical,
          notifyDigest,
          notifySlack,
        })
      );
      setSaved(true);
    } catch {
      setError("Unable to save settings.");
    }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-[29px] font-semibold text-[#172B44] m-0">
          System settings
        </h1>
        <small className="text-sm text-[#526477]">
          Configure model endpoints, database connections, and notification preferences
        </small>
      </div>

      <form onSubmit={handleSave} className="cpg-box space-y-6">
        <section className="space-y-4">
          <h2 className="cpg-box-header">AI configuration</h2>
          <label className="block font-semibold text-sm text-[#172B44]">
            Ollama endpoint
            <input
              type="url"
              required
              value={ollamaUrl}
              onChange={(e) => {
                setOllamaUrl(e.target.value);
                setSaved(false);
              }}
              className="cpg-input mt-1.5"
            />
          </label>
          <label className="block font-semibold text-sm text-[#172B44]">
            LLM model name
            <input
              type="text"
              required
              value={modelName}
              onChange={(e) => {
                setModelName(e.target.value);
                setSaved(false);
              }}
              className="cpg-input mt-1.5"
            />
          </label>
          <label className="block font-semibold text-sm text-[#172B44]">
            Embedding model
            <input
              type="text"
              required
              value={embedModel}
              onChange={(e) => {
                setEmbedModel(e.target.value);
                setSaved(false);
              }}
              className="cpg-input mt-1.5"
            />
          </label>
        </section>

        <section className="space-y-4 pt-4 border-t border-[#DCE3EB]">
          <h2 className="text-[18px] font-semibold text-[#172B44] m-0">
            Database configuration
          </h2>
          <label className="block font-semibold text-sm text-[#172B44]">
            Neo4j URI
            <input
              type="text"
              required
              value={neo4jUri}
              onChange={(e) => {
                setNeo4jUri(e.target.value);
                setSaved(false);
              }}
              className="cpg-input mt-1.5"
            />
          </label>
          <label className="block font-semibold text-sm text-[#172B44]">
            PostgreSQL connection string
            <input
              type="password"
              value={pgConn}
              onChange={(e) => {
                setPgConn(e.target.value);
                setSaved(false);
              }}
              className="cpg-input mt-1.5"
            />
          </label>
        </section>

        <section className="space-y-3 pt-4 border-t border-[#DCE3EB]">
          <h2 className="text-[18px] font-semibold text-[#172B44] m-0">
            Notifications
          </h2>
          <label className="flex items-center gap-2.5 text-sm font-medium text-[#263749] cursor-pointer">
            <input
              type="checkbox"
              checked={notifyCritical}
              onChange={(e) => {
                setNotifyCritical(e.target.checked);
                setSaved(false);
              }}
              className="w-4 h-4 accent-[#205493]"
            />
            <span>Critical anomaly emails</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm font-medium text-[#263749] cursor-pointer">
            <input
              type="checkbox"
              checked={notifyDigest}
              onChange={(e) => {
                setNotifyDigest(e.target.checked);
                setSaved(false);
              }}
              className="w-4 h-4 accent-[#205493]"
            />
            <span>Daily digest report</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm font-medium text-[#263749] cursor-pointer">
            <input
              type="checkbox"
              checked={notifySlack}
              onChange={(e) => {
                setNotifySlack(e.target.checked);
                setSaved(false);
              }}
              className="w-4 h-4 accent-[#205493]"
            />
            <span>Slack webhook alerts</span>
          </label>
        </section>

        {error && (
          <p role="alert" className="text-sm font-medium text-[#9A312B] bg-[#FCE9E6] px-3 py-2.5 rounded m-0">
            {error}
          </p>
        )}

        {saved && (
          <p role="status" className="text-sm font-semibold text-[#166048] bg-[#E3F3ED] px-3 py-2.5 rounded m-0">
            Settings saved.
          </p>
        )}

        <div>
          <button type="submit" className="cpg-btn">
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
}
