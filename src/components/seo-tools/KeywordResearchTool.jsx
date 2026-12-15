import React, { useState, useMemo } from "react";
import { Search, Copy, Check, Download, Loader2, Sparkles, Filter } from "lucide-react";

const fetchGoogleSuggestionsJsonp = (query) =>
  new Promise((resolve) => {
    const cbName = `om_kw_cb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement("script");
    const timeout = setTimeout(() => {
      cleanup();
      resolve([]);
    }, 5000);

    const cleanup = () => {
      clearTimeout(timeout);
      delete window[cbName];
      if (script.parentNode) script.parentNode.removeChild(script);
    };

    window[cbName] = (data) => {
      cleanup();
      resolve(Array.isArray(data?.[1]) ? data[1] : []);
    };

    script.src = `https://suggestqueries.google.com/complete/search?client=chrome&q=${encodeURIComponent(
      query
    )}&callback=${cbName}`;
    script.onerror = () => {
      cleanup();
      resolve([]);
    };
    document.body.appendChild(script);
  });

export const KeywordResearchTool = () => {
  const [seed, setSeed] = useState("digital marketing");
  const [keywords, setKeywords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  const [intentFilter, setIntentFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    const q = seed.trim();
    if (!q) return;
    setLoading(true);
    setIntentFilter("all");
    setSearchTerm("");

    const queries = [q, `best ${q}`, `how to ${q}`, `what is ${q}`, `${q} for`, `${q} course`];
    const results = await Promise.all(queries.map(fetchGoogleSuggestionsJsonp));
    const merged = [...new Set(results.flat().map((k) => k.trim()).filter(Boolean))];

    setKeywords(merged);
    setLoading(false);
  };

  const filteredKeywords = useMemo(() => {
    return keywords.filter((kw) => {
      const lower = kw.toLowerCase();
      if (searchTerm.trim() && !lower.includes(searchTerm.toLowerCase())) return false;
      if (intentFilter === "questions") {
        return /^(how|what|why|when|where|which|who|can|is|are)\b/i.test(lower);
      }
      if (intentFilter === "commercial") {
        return /\b(best|top|course|training|agency|service|tool|price|cost|review|buy)\b/i.test(lower);
      }
      if (intentFilter === "longtail") {
        return lower.split(/\s+/).length >= 4;
      }
      return true;
    });
  }, [keywords, intentFilter, searchTerm]);

  const handleCopy = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleExportCsv = () => {
    const getIntent = (kw) => {
      const lower = kw.toLowerCase();
      if (/^(how|what|why|when|where|which|who|can|is|are)\b/i.test(lower)) return "Question";
      if (/\b(best|top|course|training|agency|service|tool|price|cost|review|buy)\b/i.test(lower)) return "Commercial";
      if (lower.split(/\s+/).length >= 4) return "Long-Tail";
      return "Informational";
    };

    const headers = ["#", "Keyword", "Word Count", "Intent"];
    const rows = filteredKeywords.map((k, idx) => [
      idx + 1,
      `"${k.replace(/"/g, '""')}"`,
      k.trim().split(/\s+/).length,
      getIntent(k),
    ]);

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `keywords-${seed.trim().replace(/\s+/g, "-") || "list"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSearch}
        className="bg-white dark:bg-[#0b1329] p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            placeholder="Enter a seed keyword (e.g., digital marketing, seo tools)..."
            className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#003873] hover:bg-[#002855] disabled:opacity-60 text-white font-bold text-sm cursor-pointer shrink-0"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            <span>{loading ? "Finding..." : "Find Keywords"}</span>
          </button>
        </div>
        <p className="text-[11px] text-slate-400">
          Powered by live Google Autocomplete suggestions (100% free, no API key required).
        </p>
      </form>

      {keywords.length > 0 && (
        <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-4">
          {/* Header & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5">
              <Sparkles size={15} className="text-blue-600 dark:text-cyan-400" />
              <span>{filteredKeywords.length} Keyword Ideas</span>
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy("all", filteredKeywords.join("\n"))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {copiedKey === "all" ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                <span>{copiedKey === "all" ? "Copied" : "Copy All"}</span>
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#003873] text-white text-xs font-bold cursor-pointer"
              >
                <Download size={14} />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Intent Filters & Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              <Filter size={13} className="text-slate-400 mr-1" />
              {[
                { id: "all", label: "All" },
                { id: "questions", label: "Questions" },
                { id: "commercial", label: "Commercial" },
                { id: "longtail", label: "Long-Tail (4+ words)" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setIntentFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    intentFilter === tab.id
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter results..."
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 sm:w-48"
            />
          </div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredKeywords.map((kw, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleCopy(`kw-${idx}`, kw)}
                title="Click to copy keyword"
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 hover:bg-blue-50/70 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer group"
              >
                <span className="truncate">{kw}</span>
                {copiedKey === `kw-${idx}` ? (
                  <Check size={13} className="text-emerald-500 shrink-0" />
                ) : (
                  <Copy size={13} className="text-slate-300 group-hover:text-blue-500 shrink-0" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
