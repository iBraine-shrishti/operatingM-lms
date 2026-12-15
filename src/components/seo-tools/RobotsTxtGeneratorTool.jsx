import React, { useState } from "react";
import { Copy, Check, Download, Plus, Trash2 } from "lucide-react";

export const RobotsTxtGeneratorTool = () => {
  const [userAgent, setUserAgent] = useState("*");
  const [crawlDelay, setCrawlDelay] = useState("");
  const [sitemapUrl, setSitemapUrl] = useState("https://example.com/sitemap.xml");
  const [rules, setRules] = useState([
    { type: "Disallow", path: "/admin/" },
    { type: "Allow", path: "/" },
  ]);
  const [copied, setCopied] = useState(false);

  const addRule = () => {
    setRules((prev) => [...prev, { type: "Disallow", path: "/private/" }]);
  };

  const updateRule = (idx, field, value) => {
    setRules((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r))
    );
  };

  const removeRule = (idx) => {
    setRules((prev) => prev.filter((_, i) => i !== idx));
  };

  const applyPreset = (preset) => {
    if (preset === "allow-all") {
      setUserAgent("*");
      setRules([{ type: "Allow", path: "/" }]);
    } else if (preset === "block-all") {
      setUserAgent("*");
      setRules([{ type: "Disallow", path: "/" }]);
    } else if (preset === "wordpress") {
      setUserAgent("*");
      setRules([
        { type: "Disallow", path: "/wp-admin/" },
        { type: "Allow", path: "/wp-admin/admin-ajax.php" },
      ]);
    }
  };

  const output = [
    `User-agent: ${userAgent || "*"}`,
    ...rules
      .filter((r) => r.path.trim() !== "")
      .map((r) => `${r.type}: ${r.path.trim()}`),
    ...(crawlDelay.trim() ? [`Crawl-delay: ${crawlDelay.trim()}`] : []),
    ...(sitemapUrl.trim() ? ["", `Sitemap: ${sitemapUrl.trim()}`] : []),
  ].join("\n");

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "robots.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Configuration */}
      <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Presets:</span>
          <button
            type="button"
            onClick={() => applyPreset("allow-all")}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            Allow All
          </button>
          <button
            type="button"
            onClick={() => applyPreset("block-all")}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            Block All
          </button>
          <button
            type="button"
            onClick={() => applyPreset("wordpress")}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            WordPress Default
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              User-agent
            </label>
            <input
              type="text"
              value={userAgent}
              onChange={(e) => setUserAgent(e.target.value)}
              placeholder="*"
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Crawl-delay (seconds, optional)
            </label>
            <input
              type="number"
              min="0"
              value={crawlDelay}
              onChange={(e) => setCrawlDelay(e.target.value)}
              placeholder="e.g. 10"
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
            Sitemap URL
          </label>
          <input
            type="url"
            value={sitemapUrl}
            onChange={(e) => setSitemapUrl(e.target.value)}
            placeholder="https://example.com/sitemap.xml"
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Directives
            </label>
            <button
              type="button"
              onClick={addRule}
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline cursor-pointer"
            >
              <Plus size={14} /> Add Rule
            </button>
          </div>
          {rules.map((rule, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <select
                value={rule.type}
                onChange={(e) => updateRule(idx, "type", e.target.value)}
                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                <option value="Disallow">Disallow</option>
                <option value="Allow">Allow</option>
              </select>
              <input
                type="text"
                value={rule.path}
                onChange={(e) => updateRule(idx, "path", e.target.value)}
                placeholder="/path/"
                className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => removeRule(idx)}
                className="p-2 rounded-xl text-slate-400 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Live Output */}
      <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              Generated robots.txt
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#003873] hover:bg-[#002855] text-white text-xs font-bold cursor-pointer"
              >
                <Download size={14} />
                <span>Download</span>
              </button>
            </div>
          </div>
          <pre className="bg-slate-900 text-emerald-300 p-4 rounded-xl text-xs font-mono overflow-x-auto min-h-[220px] whitespace-pre-wrap">
            {output}
          </pre>
        </div>
      </div>
    </div>
  );
};
