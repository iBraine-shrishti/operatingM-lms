import React, { useState } from "react";
import { Copy, Check, Download, Plus, Trash2 } from "lucide-react";

export const SitemapCreatorTool = () => {
  const [urlsText, setUrlsText] = useState(
    "https://www.operatingmedia.com/\nhttps://www.operatingmedia.com/courses/\nhttps://www.operatingmedia.com/contact/"
  );
  const [changefreq, setChangefreq] = useState("weekly");
  const [priority, setPriority] = useState("0.8");
  const [includeLastmod, setIncludeLastmod] = useState(true);
  const [copied, setCopied] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  const validUrls = urlsText
    .split(/\r?\n/)
    .map((u) => u.trim())
    .filter((u) => u.length > 0);

  const escapeXml = (str) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");

  const xmlOutput = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...validUrls.map((url) => {
      const lines = [
        `  <url>`,
        `    <loc>${escapeXml(url)}</loc>`,
        includeLastmod ? `    <lastmod>${today}</lastmod>` : null,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority}</priority>`,
        `  </url>`,
      ].filter(Boolean);
      return lines.join("\n");
    }),
    `</urlset>`,
  ].join("\n");

  const handleCopy = () => {
    navigator.clipboard.writeText(xmlOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([xmlOutput], { type: "application/xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sitemap.xml";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Inputs */}
      <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
            Enter URLs (one per line) — {validUrls.length} URL{validUrls.length === 1 ? "" : "s"}
          </label>
          <textarea
            rows={8}
            value={urlsText}
            onChange={(e) => setUrlsText(e.target.value)}
            placeholder="https://example.com/"
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-mono text-slate-800 dark:text-slate-100"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Change Frequency
            </label>
            <select
              value={changefreq}
              onChange={(e) => setChangefreq(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
            >
              <option value="always">always</option>
              <option value="hourly">hourly</option>
              <option value="daily">daily</option>
              <option value="weekly">weekly</option>
              <option value="monthly">monthly</option>
              <option value="yearly">yearly</option>
              <option value="never">never</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
            >
              <option value="1.0">1.0 (Highest)</option>
              <option value="0.8">0.8 (High)</option>
              <option value="0.6">0.6 (Medium)</option>
              <option value="0.4">0.4 (Low)</option>
              <option value="0.2">0.2 (Lowest)</option>
            </select>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={includeLastmod}
            onChange={(e) => setIncludeLastmod(e.target.checked)}
            className="rounded border-slate-300 text-blue-600"
          />
          <span>Include today&apos;s date as &lt;lastmod&gt; ({today})</span>
        </label>
      </div>

      {/* XML Output */}
      <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 flex flex-col space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            Generated sitemap.xml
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
              <span>Download XML</span>
            </button>
          </div>
        </div>
        <pre className="bg-slate-900 text-amber-200 p-4 rounded-xl text-xs font-mono overflow-x-auto max-h-[340px] whitespace-pre">
          {xmlOutput}
        </pre>
      </div>
    </div>
  );
};
