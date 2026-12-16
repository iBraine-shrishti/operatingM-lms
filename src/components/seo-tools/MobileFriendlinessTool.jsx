import React, { useState } from "react";
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export const MobileFriendlinessTool = () => {
  const [url, setUrl] = useState("https://www.operatingmedia.com/");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [openCriteria, setOpenCriteria] = useState({});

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
          label: "Viewport is set correctly",
          passed: audits["viewport"] ? audits["viewport"].score === 1 : (cats.seo?.score ?? 0) >= 0.5,
          description:
            "Checks if the page includes a <meta name='viewport'> tag with width=device-width.",
          recommendation:
            "Add <meta name='viewport' content='width=device-width, initial-scale=1'> inside your <head>.",
        },
        {
          label: "Readable font sizes on mobile",
          passed: audits["font-size"] ? audits["font-size"].score === 1 : true,
          description:
            "Checks if text on the page is large enough to be read easily on mobile screens without zooming.",
          recommendation:
            "Use a base font size of at least 16px and avoid tiny text below 12px.",
        },
        {
          label: "Clickable elements are too close together / Tap targets",
          passed: audits["tap-targets"] ? audits["tap-targets"].score === 1 : true,
          description:
            "Checks if any clickable elements (buttons, links, icons) on your page are smaller than the recommended 48 pixels.",
          recommendation:
            "Adjust the margins or padding of clickable elements so each element, including borders, is at least 48 pixels or larger.",
        },
        {
          label: "Content is wider than the screen / Viewport width",
          passed: audits["content-width"] ? audits["content-width"].score === 1 : true,
          description:
            "Checks if some page elements are wider than the device's screen, making the content difficult to view and interact with.",
          recommendation:
            "Ensure all width attributes are relative (<=100%) or their pixel width doesn't exceed the screen width.",
        },
      ];

      const initialOpen = {};
      checks.forEach((c, idx) => {
        if (!c.passed) initialOpen[idx] = true;
      });
      setOpenCriteria(initialOpen);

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
        <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-4">
              <div
                className={`w-14 h-14 rounded-full border-4 flex items-center justify-center font-black text-lg ${
                  result.mobilePerfScore >= 90
                    ? "border-emerald-500 text-emerald-600"
                    : result.mobilePerfScore >= 50
                    ? "border-amber-500 text-amber-600"
                    : "border-rose-500 text-rose-600"
                }`}
              >
                {result.mobilePerfScore}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    Your page
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-xs font-extrabold ${
                      result.isFriendly && result.mobilePerfScore >= 50
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : "bg-amber-400/25 text-amber-800 dark:text-amber-300"
                    }`}
                  >
                    {result.isFriendly && result.mobilePerfScore >= 50
                      ? "is mobile-friendly"
                      : "needs improvements"}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Mobile performance score · {result.finalUrl}
                </p>
              </div>
            </div>

            <span className="text-xs font-bold px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              Mobile SEO: {result.mobileSeoScore}/100
            </span>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Other mobile-friendly test criteria:
            </h4>
            {result.checks.map((c, i) => {
              const isOpen = !!openCriteria[i];
              return (
                <div
                  key={i}
                  className={`rounded-xl border overflow-hidden ${
                    c.passed
                      ? "border-slate-200/90 dark:border-slate-800"
                      : "border-rose-300 dark:border-rose-800/70 bg-rose-50/40 dark:bg-rose-950/20"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenCriteria((prev) => ({ ...prev, [i]: !prev[i] }))}
                    className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer ${
                      c.passed
                        ? "bg-white dark:bg-[#0b1329] hover:bg-slate-50 dark:hover:bg-slate-900/50"
                        : "bg-rose-50/60 dark:bg-rose-950/30 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {c.passed ? (
                        <CheckCircle2 size={17} className="text-emerald-600 shrink-0" />
                      ) : (
                        <AlertTriangle size={17} className="text-amber-500 shrink-0" />
                      )}
                      <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                        {c.label}
                      </span>
                    </div>
                    <span
                      className={`p-1 rounded-lg ${
                        isOpen
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="p-4 pt-1 grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50/70 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-800">
                      <div className="p-3 rounded-xl bg-white dark:bg-[#0b1329] border-l-2 border-blue-500">
                        <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100 mb-1">
                          Description
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {c.description}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-white dark:bg-[#0b1329] border-l-2 border-blue-500">
                        <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100 mb-1">
                          Recommendation
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {c.recommendation}
                        </p>
                      </div>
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
};
