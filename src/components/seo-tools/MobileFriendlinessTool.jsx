import React, { useState } from "react";
import { Smartphone, Search, Loader2, CheckCircle2, XCircle, AlertCircle } from "lucide-react";

export const MobileFriendlinessTool = () => {
  const [url, setUrl] = useState("https://www.operatingmedia.com/");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleTest = async (e) => {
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
      )}&strategy=mobile&category=performance&category=accessibility&category=seo${keyParam}`;

      const res = await fetch(apiUrl);
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error?.message || "Failed to run mobile friendliness test.");
      }

      const audits = data.lighthouseResult?.audits || {};
      const cats = data.lighthouseResult?.categories || {};

      const checks = [
        {
          label: "Mobile Viewport Configured",
          passed: audits["viewport"]?.score === 1,
          detail: audits["viewport"]?.title || "Has a <meta name='viewport'> tag",
        },
        {
          label: "Readable Font Sizes",
          passed: audits["font-size"] ? audits["font-size"].score === 1 : true,
          detail: "Document uses legible font sizes on mobile",
        },
        {
          label: "Tap Targets Sized Appropriately",
          passed: audits["tap-targets"] ? audits["tap-targets"].score === 1 : true,
          detail: "Buttons and links have enough spacing for touch",
        },
        {
          label: "Content Fits Viewport Width",
          passed: audits["content-width"] ? audits["content-width"].score === 1 : true,
          detail: "No horizontal scrolling required on mobile",
        },
      ];

      const passedCount = checks.filter((c) => c.passed).length;

      setResult({
        finalUrl: data.lighthouseResult?.finalUrl || normalizedUrl,
        mobileSeoScore: Math.round((cats.seo?.score ?? 0) * 100),
        mobilePerfScore: Math.round((cats.performance?.score ?? 0) * 100),
        isFriendly: passedCount >= 3,
        checks,
      });
    } catch (err) {
      setError(err.message || "Could not test mobile friendliness.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleTest}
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
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#003873] hover:bg-[#002855] disabled:opacity-60 text-white font-bold text-sm cursor-pointer shrink-0"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            <span>{loading ? "Testing..." : "Test Mobile"}</span>
          </button>
        </div>
        <p className="text-[11px] text-slate-400">
          Powered by Google PageSpeed Insights Mobile Audit.
        </p>
      </form>

      {error && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 p-4 rounded-2xl flex items-center gap-2.5 text-xs font-bold text-rose-600 dark:text-rose-400">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Smartphone size={20} className={result.isFriendly ? "text-emerald-600" : "text-rose-600"} />
              <div>
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                  {result.isFriendly ? "Page is Mobile-Friendly" : "Needs Mobile Improvements"}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{result.finalUrl}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-cyan-400">
                Mobile Perf: {result.mobilePerfScore}/100
              </span>
              <span className="px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                Mobile SEO: {result.mobileSeoScore}/100
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {result.checks.map((c, i) => (
              <div
                key={i}
                className={`p-3.5 rounded-xl border flex items-start gap-2.5 ${
                  c.passed
                    ? "bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-200/70 dark:border-emerald-900/40"
                    : "bg-rose-50/40 dark:bg-rose-950/15 border-rose-200/70 dark:border-rose-900/40"
                }`}
              >
                {c.passed ? (
                  <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle size={18} className="text-rose-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                    {c.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {c.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
