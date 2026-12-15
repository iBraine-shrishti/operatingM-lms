import React, { useState } from "react";
import { ShieldCheck, Search, Loader2, AlertCircle } from "lucide-react";

const cleanDomain = (input) => {
  try {
    const withProto = /^https?:\/\//i.test(input) ? input : `https://${input}`;
    return new URL(withProto).hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return input.trim().replace(/^www\./i, "").toLowerCase();
  }
};

export const DomainAuthorityTool = () => {
  const [domainsInput, setDomainsInput] = useState("operatingmedia.com, google.com");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState([]);

  const handleCheck = async (e) => {
    e.preventDefault();
    const apiKey = import.meta.env.VITE_OPENPAGERANK_API_KEY;
    if (!apiKey) {
      setError("VITE_OPENPAGERANK_API_KEY is missing in .env. Please add it and restart the server.");
      return;
    }

    const domains = domainsInput
      .split(/[\n,]+/)
      .map(cleanDomain)
      .filter(Boolean)
      .slice(0, 10);

    if (domains.length === 0) return;

    setLoading(true);
    setError("");
    setResults([]);

    try {
      const params = domains.map((d) => `domains[]=${encodeURIComponent(d)}`).join("&");
      const res = await fetch(`https://openpagerank.com/api/v1.0/getPageRank?${params}`, {
        headers: { "API-OPR": apiKey },
      });
      const data = await res.json();
      if (!res.ok || data.status_code !== 200) {
        throw new Error(data.error || "Failed to fetch Open PageRank data.");
      }
      setResults(Array.isArray(data.response) ? data.response : []);
    } catch (err) {
      setError(err.message || "Could not fetch PageRank scores.");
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
            value={domainsInput}
            onChange={(e) => setDomainsInput(e.target.value)}
            placeholder="Enter domains separated by commas (up to 10)..."
            className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#003873] hover:bg-[#002855] disabled:opacity-60 text-white font-bold text-sm cursor-pointer shrink-0"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            <span>{loading ? "Checking..." : "Check Authority"}</span>
          </button>
        </div>
        <p className="text-[11px] text-slate-400">
          Powered by Open PageRank API (0–10 PageRank score & Global Domain Rank). Supports up to 10 domains at once.
        </p>
      </form>

      {error && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 p-4 rounded-2xl flex items-center gap-2.5 text-xs font-bold text-rose-600 dark:text-rose-400">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {results.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {results.map((item, idx) => {
            const score = Number(item.page_rank_decimal ?? 0);
            const pct = Math.min(100, Math.round((score / 10) * 100));
            return (
              <div
                key={idx}
                className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={18} className="text-blue-600 dark:text-cyan-400" />
                    <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                      {item.domain}
                    </h3>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-cyan-400">
                    Rank: {item.rank ? `#${Number(item.rank).toLocaleString()}` : "N/A"}
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-500 dark:text-slate-400">PageRank Score</span>
                    <span className="text-slate-800 dark:text-slate-100">{score.toFixed(2)} / 10</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
