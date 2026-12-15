import React, { useState } from "react";
import { Gauge, Search, Loader2, AlertCircle } from "lucide-react";

const ScoreRing = ({ label, score }) => {
  const pct = Math.round((score || 0) * 100);
  const color =
    pct >= 90
      ? "text-emerald-600 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30"
      : pct >= 50
      ? "text-amber-600 border-amber-500 bg-amber-50 dark:bg-amber-950/30"
      : "text-rose-600 border-rose-500 bg-rose-50 dark:bg-rose-950/30";

  return (
    <div className="flex flex-col items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800">
      <div className={`w-14 h-14 rounded-full border-4 flex items-center justify-center font-black text-base ${color}`}>
        {pct}
      </div>
      <span className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-2 text-center">
        {label}
      </span>
    </div>
  );
};

export const WebsiteSpeedCheckerTool = () => {
  const [url, setUrl] = useState("https://www.operatingmedia.com/");
  const [strategy, setStrategy] = useState("mobile");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleCheck = async (e) => {
    e.preventDefault();
    const target = url.trim();
    if (!target) return;
    const normalizedUrl = /^https?:\/\//i.test(target) ? target : `https://${target}`;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const apiKey = import.meta.env.VITE_PAGESPEED_API_KEY;
      const keyParam = apiKey ? `&key=${encodeURIComponent(apiKey)}` : "";
      const apiUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(
        normalizedUrl
      )}&strategy=${strategy}&category=performance&category=accessibility&category=best-practices&category=seo${keyParam}`;

      const res = await fetch(apiUrl);
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error?.message || "Failed to analyze website speed.");
      }

      const cats = data.lighthouseResult?.categories || {};
      const audits = data.lighthouseResult?.audits || {};

      setResult({
        finalUrl: data.lighthouseResult?.finalUrl || normalizedUrl,
        scores: {
          performance: cats.performance?.score ?? 0,
          accessibility: cats.accessibility?.score ?? 0,
          bestPractices: cats["best-practices"]?.score ?? 0,
          seo: cats.seo?.score ?? 0,
        },
        vitals: [
          { label: "First Contentful Paint (FCP)", value: audits["first-contentful-paint"]?.displayValue || "—" },
          { label: "Largest Contentful Paint (LCP)", value: audits["largest-contentful-paint"]?.displayValue || "—" },
          { label: "Total Blocking Time (TBT)", value: audits["total-blocking-time"]?.displayValue || "—" },
          { label: "Cumulative Layout Shift (CLS)", value: audits["cumulative-layout-shift"]?.displayValue || "—" },
          { label: "Speed Index", value: audits["speed-index"]?.displayValue || "—" },
        ],
      });
    } catch (err) {
      setError(err.message || "Could not fetch PageSpeed Insights data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleCheck}
        className="bg-white dark:bg-[#0b1329] p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100"
          />
          <select
            value={strategy}
            onChange={(e) => setStrategy(e.target.value)}
            className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-200"
          >
            <option value="mobile">Mobile</option>
            <option value="desktop">Desktop</option>
          </select>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#003873] hover:bg-[#002855] disabled:opacity-60 text-white font-bold text-sm cursor-pointer shrink-0"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            <span>{loading ? "Analyzing..." : "Check Speed"}</span>
          </button>
        </div>
        <p className="text-[11px] text-slate-400">
          Powered by Google PageSpeed Insights API (may take 10–20 seconds per scan).
        </p>
      </form>

      {error && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 p-4 rounded-2xl flex items-center gap-2.5 text-xs font-bold text-rose-600 dark:text-rose-400">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 inline-flex items-center gap-2">
              <Gauge size={16} className="text-blue-600" />
              <span>Results for {result.finalUrl}</span>
            </h3>
            <span className="text-xs font-bold uppercase px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-cyan-400">
              {strategy}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <ScoreRing label="Performance" score={result.scores.performance} />
            <ScoreRing label="Accessibility" score={result.scores.accessibility} />
            <ScoreRing label="Best Practices" score={result.scores.bestPractices} />
            <ScoreRing label="SEO" score={result.scores.seo} />
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Core Web Vitals & Metrics
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {result.vitals.map((v, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-between"
                >
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {v.label}
                  </span>
                  <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                    {v.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
