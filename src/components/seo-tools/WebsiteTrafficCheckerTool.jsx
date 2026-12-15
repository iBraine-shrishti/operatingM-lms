import React, { useState } from "react";
import { Globe, Search, Loader2, AlertCircle, TrendingUp, Award, ArrowUpRight, ArrowDownRight } from "lucide-react";

const extractDomain = (input) => {
  try {
    const withProto = /^https?:\/\//i.test(input) ? input : `https://${input}`;
    return new URL(withProto).hostname.replace(/^www\./i, "");
  } catch {
    return input.trim().replace(/^www\./i, "");
  }
};

const getPopularityTier = (rank) => {
  if (!rank) return { label: "Unranked (< Top 1M)", color: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" };
  if (rank <= 1000) return { label: "Global Elite (Top 1K)", color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" };
  if (rank <= 10000) return { label: "High Authority (Top 10K)", color: "bg-blue-500/10 text-blue-600 dark:text-cyan-400" };
  if (rank <= 100000) return { label: "Established (Top 100K)", color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400" };
  return { label: "Top 1M Ranked", color: "bg-amber-500/10 text-amber-600 dark:text-amber-400" };
};

export const WebsiteTrafficCheckerTool = () => {
  const [domainInput, setDomainInput] = useState("operatingmedia.com");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleCheck = async (e) => {
    e.preventDefault();
    const domain = extractDomain(domainInput);
    if (!domain) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(`https://tranco-list.eu/api/ranks/domain/${encodeURIComponent(domain)}`);
      if (!res.ok) {
        throw new Error("Could not fetch domain rank data.");
      }
      const data = await res.json();
      const ranks = Array.isArray(data.ranks) ? data.ranks : [];
      const latest = ranks[0] || null;
      const previous = ranks[1] || null;
      const delta = latest && previous ? previous.rank - latest.rank : null;

      setResult({
        domain,
        rank: latest?.rank || null,
        date: latest?.date || null,
        delta,
        history: ranks.slice(0, 5),
      });
    } catch (err) {
      setError(err.message || "Failed to check domain popularity rank.");
    } finally {
      setLoading(false);
    }
  };

  const tier = result ? getPopularityTier(result.rank) : null;

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleCheck}
        className="bg-white dark:bg-[#0b1329] p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={domainInput}
            onChange={(e) => setDomainInput(e.target.value)}
            placeholder="Enter domain (e.g., google.com, operatingmedia.com)"
            className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#003873] hover:bg-[#002855] disabled:opacity-60 text-white font-bold text-sm cursor-pointer shrink-0"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            <span>{loading ? "Checking..." : "Check Rank"}</span>
          </button>
        </div>
        <p className="text-[11px] text-slate-400">
          Powered by Tranco Top-1M Global Domain Rank (100% free popularity indicator; exact monthly visits require paid Similarweb/Semrush APIs).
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
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-cyan-400">
                <Globe size={22} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                    {result.domain}
                  </h3>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${tier.color}`}>
                    <Award size={11} />
                    {tier.label}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {result.rank ? `Last updated: ${result.date}` : "Not currently in Tranco Top 1M"}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Global Rank</p>
              <div className="flex items-center justify-end gap-2">
                <p className="text-2xl font-black text-blue-600 dark:text-cyan-400">
                  {result.rank ? `#${result.rank.toLocaleString()}` : "Unranked"}
                </p>
                {result.delta !== null && result.delta !== 0 && (
                  <span
                    className={`inline-flex items-center text-xs font-bold px-2 py-0.5 rounded-md ${
                      result.delta > 0
                        ? "bg-emerald-500/10 text-emerald-600"
                        : "bg-rose-500/10 text-rose-600"
                    }`}
                  >
                    {result.delta > 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                    {Math.abs(result.delta).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>

          {result.history.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1.5">
                <TrendingUp size={13} /> Recent Rank History
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {result.history.map((h, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-center"
                  >
                    <p className="text-[10px] font-semibold text-slate-400">{h.date}</p>
                    <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mt-0.5">
                      #{h.rank.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
