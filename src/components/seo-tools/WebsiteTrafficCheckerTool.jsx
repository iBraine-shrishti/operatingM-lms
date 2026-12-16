import React, { useState } from "react";
import {
  Globe,
  Search,
  Loader2,
  AlertCircle,
  Users,
  Clock,
  MousePointerClick,
  Layers,
} from "lucide-react";

const extractDomain = (input) => {
  try {
    const withProto = /^https?:\/\//i.test(input) ? input : `https://${input}`;
    return new URL(withProto).hostname.replace(/^www\./i, "");
  } catch {
    return input.trim().replace(/^www\./i, "");
  }
};

const formatNumber = (num) => {
  if (num === null || num === undefined || Number.isNaN(Number(num))) return "—";
  const n = Number(num);
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
};

const formatPercent = (val) => {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return "—";
  const n = Number(val);
  return `${(n <= 1 ? n * 100 : n).toFixed(1)}%`;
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
      // Check 24h local cache first to save RapidAPI quota
      const cacheKey = `om_traffic_v3_${domain}`;
      const cachedRaw = localStorage.getItem(cacheKey);
      if (cachedRaw) {
        try {
          const cached = JSON.parse(cachedRaw);
          if (cached?.timestamp && Date.now() - cached.timestamp < 24 * 60 * 60 * 1000) {
            setResult(cached.data);
            setLoading(false);
            return;
          }
        } catch {
          // ignore invalid cache
        }
      }

      const apiKey = import.meta.env.VITE_RAPIDAPI_KEY;
      const apiHost = import.meta.env.VITE_RAPIDAPI_HOST || "similarweb-insights.p.rapidapi.com";
      if (!apiKey) {
        throw new Error("VITE_RAPIDAPI_KEY is not configured in .env");
      }

      const res = await fetch(
        `https://${apiHost}/all-insights?domain=${encodeURIComponent(domain)}`,
        {
          method: "GET",
          headers: {
            "x-rapidapi-key": apiKey,
            "x-rapidapi-host": apiHost,
            accept: "application/json",
          },
        }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || data?.error || `API error (${res.status})`);
      }

      const traffic = data?.Traffic || data?.data?.Traffic || data;
      const engagement = traffic?.Engagement || {};
      const visitsObj = traffic?.Visits || {};
      const latestVisits =
        typeof visitsObj === "number"
          ? visitsObj
          : Object.values(visitsObj)[0] ?? null;

      const bounceRate = engagement?.BounceRate ?? null;
      const pagesPerVisit = engagement?.PagesPerVisit ?? null;
      const avgDuration = engagement?.TimeOnSite ?? null;

      const rawSources = traffic?.Sources || {};
      const sources = Object.entries(rawSources)
        .filter(([, v]) => typeof v === "number")
        .map(([k, v]) => ({ name: k, value: v }))
        .sort((a, b) => b.value - a.value);

      const rawCountries = traffic?.TopCountryShares || {};
      const countries = Object.entries(rawCountries)
        .filter(([, v]) => typeof v === "number")
        .map(([country, share]) => ({ country, share }))
        .sort((a, b) => b.share - a.share)
        .slice(0, 5);

      const parsed = {
        domain,
        visits: latestVisits,
        bounceRate,
        pagesPerVisit,
        avgDuration,
        sources,
        countries,
      };

      try {
        localStorage.setItem(
          cacheKey,
          JSON.stringify({ timestamp: Date.now(), data: parsed })
        );
      } catch {
        // ignore storage quota errors
      }

      setResult(parsed);
    } catch (err) {
      setError(err.message || "Failed to fetch website traffic data.");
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
            value={domainInput}
            onChange={(e) => setDomainInput(e.target.value)}
            placeholder="operatingmedia.com"
            className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#003873] hover:bg-[#002855] disabled:opacity-60 text-white font-bold text-sm cursor-pointer shrink-0"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            <span>{loading ? "Checking..." : "Check Traffic"}</span>
          </button>
        </div>
        <p className="text-[11px] text-slate-400">
          Powered by Similarweb Insights API (cached 24h per domain to preserve quota).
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
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 inline-flex items-center gap-2">
              <Globe size={16} className="text-blue-600" />
              <span>Traffic Overview: {result.domain}</span>
            </h3>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase text-slate-400 flex items-center gap-1">
                <Users size={12} /> Monthly Visits
              </p>
              <p className="text-xl font-black text-blue-600 dark:text-blue-400 mt-1">
                {formatNumber(result.visits)}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase text-slate-400 flex items-center gap-1">
                <MousePointerClick size={12} /> Bounce Rate
              </p>
              <p className="text-xl font-black text-amber-600 dark:text-amber-400 mt-1">
                {formatPercent(result.bounceRate)}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase text-slate-400 flex items-center gap-1">
                <Layers size={12} /> Pages / Visit
              </p>
              <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                {result.pagesPerVisit ? Number(result.pagesPerVisit).toFixed(2) : "—"}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase text-slate-400 flex items-center gap-1">
                <Clock size={12} /> Avg. Duration
              </p>
              <p className="text-xl font-black text-purple-600 dark:text-purple-400 mt-1">
                {result.avgDuration ? `${Math.round(Number(result.avgDuration))}s` : "—"}
              </p>
            </div>
          </div>

          {result.sources?.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Traffic Channels
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {result.sources.map((s) => (
                  <div
                    key={s.name}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      {s.name}
                    </span>
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      {formatPercent(s.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.countries?.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Top Countries
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {result.countries.map((c, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-center"
                  >
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {c.country}
                    </p>
                    <p className="text-xs font-extrabold text-blue-600 dark:text-cyan-400 mt-0.5">
                      {formatPercent(c.share)}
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
