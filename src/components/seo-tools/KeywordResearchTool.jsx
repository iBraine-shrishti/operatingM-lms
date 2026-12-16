import React, { useState, useMemo } from "react";
import {
  Search,
  Copy,
  Check,
  Download,
  Loader2,
  Sparkles,
  HelpCircle,
  TrendingUp,
  Layers,
} from "lucide-react";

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

const fetchDatamuseRelated = async (query) => {
  try {
    const res = await fetch(
      `https://api.datamuse.com/words?ml=${encodeURIComponent(query)}&max=15`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data.map((d) => d.word).filter(Boolean) : [];
  } catch {
    return [];
  }
};

const classifyIntent = (kw) => {
  const lower = kw.toLowerCase();
  if (/\b(buy|price|cost|pricing|order|book|discount|deal|near me|download)\b/i.test(lower)) {
    return { code: "T", label: "Transactional", cls: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" };
  }
  if (/\b(best|top|review|vs|compare|course|training|agency|service|tool|software)\b/i.test(lower)) {
    return { code: "C", label: "Commercial", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300" };
  }
  if (/^(how|what|why|when|where|which|who|can|is|are)\b/i.test(lower)) {
    return { code: "I", label: "Informational", cls: "bg-blue-500/15 text-blue-700 dark:text-blue-300" };
  }
  return { code: "I", label: "Informational", cls: "bg-sky-500/15 text-sky-700 dark:text-sky-300" };
};

const estimateDifficulty = (kw) => {
  const words = kw.trim().split(/\s+/).length;
  const lower = kw.toLowerCase();
  let score = words <= 1 ? 82 : words === 2 ? 64 : words === 3 ? 45 : 26;
  if (/\b(best|top|buy|course|software|agency)\b/i.test(lower)) score += 10;
  if (/^(how|what|why|when|where)\b/i.test(lower)) score -= 8;
  score = Math.max(10, Math.min(95, score));
  const color =
    score >= 70 ? "bg-rose-500" : score >= 45 ? "bg-amber-500" : "bg-emerald-500";
  return { score, color };
};

export const KeywordResearchTool = () => {
  const [seed, setSeed] = useState("digital marketing");
  const [keywords, setKeywords] = useState([]);
  const [relatedWords, setRelatedWords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 25;

  const handleSearch = async (e) => {
    e.preventDefault();
    const q = seed.trim();
    if (!q) return;
    setLoading(true);
    setActiveTab("all");
    setSearchTerm("");
    setCurrentPage(1);

    const queries = [
      q,
      `best ${q}`,
      `how to ${q}`,
      `what is ${q}`,
      `why ${q}`,
      `${q} for`,
      `${q} vs`,
      `${q} near me`,
      `${q} free`,
      `${q} course`,
    ];

    const [googleResults, datamuseResults] = await Promise.all([
      Promise.all(queries.map(fetchGoogleSuggestionsJsonp)),
      fetchDatamuseRelated(q),
    ]);

    const merged = [...new Set(googleResults.flat().map((k) => k.trim()).filter(Boolean))];
    setKeywords(merged);
    setRelatedWords(datamuseResults);
    setLoading(false);
  };

  const stats = useMemo(() => {
    const questions = keywords.filter((k) =>
      /^(how|what|why|when|where|which|who|can|is|are)\b/i.test(k)
    ).length;
    const commercial = keywords.filter((k) =>
      /\b(best|top|course|training|agency|service|tool|price|cost|review|buy)\b/i.test(k)
    ).length;
    const longtail = keywords.filter((k) => k.trim().split(/\s+/).length >= 4).length;
    return { total: keywords.length, questions, commercial, longtail };
  }, [keywords]);

  const topModifiers = useMemo(() => {
    const counts = {};
    const seedWords = new Set(seed.toLowerCase().split(/\s+/));
    keywords.forEach((kw) => {
      kw.toLowerCase()
        .split(/\s+/)
        .forEach((w) => {
          if (w.length > 2 && !seedWords.has(w)) {
            counts[w] = (counts[w] || 0) + 1;
          }
        });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [keywords, seed]);

  const filteredKeywords = useMemo(() => {
    const list =
      activeTab === "related"
        ? relatedWords.map((w) => `${seed.trim()} ${w}`)
        : keywords;

    return list.filter((kw) => {
      const lower = kw.toLowerCase();
      if (searchTerm.trim() && !lower.includes(searchTerm.toLowerCase())) return false;
      if (activeTab === "questions") {
        return /^(how|what|why|when|where|which|who|can|is|are)\b/i.test(lower);
      }
      if (activeTab === "commercial") {
        return /\b(best|top|course|training|agency|service|tool|price|cost|review|buy)\b/i.test(lower);
      }
      if (activeTab === "longtail") {
        return lower.split(/\s+/).length >= 4;
      }
      return true;
    });
  }, [keywords, relatedWords, activeTab, searchTerm, seed]);

  const totalPages = Math.max(1, Math.ceil(filteredKeywords.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedKeywords = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredKeywords.slice(start, start + PAGE_SIZE);
  }, [filteredKeywords, safePage]);

  const handleCopy = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleExportCsv = () => {
    const headers = ["#", "Keyword", "Intent", "Est. KD %", "Word Count"];
    const rows = filteredKeywords.map((k, idx) => {
      const intent = classifyIntent(k);
      const kd = estimateDifficulty(k);
      return [
        idx + 1,
        `"${k.replace(/"/g, '""')}"`,
        intent.label,
        kd.score,
        k.trim().split(/\s+/).length,
      ];
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `keywords-${seed.trim().replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <form
        onSubmit={handleSearch}
        className="bg-white dark:bg-[#0b1329] p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            placeholder="Enter seed keyword (e.g. digital marketing, seo, movies)..."
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#003873] hover:bg-[#002855] disabled:opacity-60 text-white font-bold text-sm cursor-pointer shrink-0"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
          <span>{loading ? "Analyzing..." : "Analyze Keyword"}</span>
        </button>
      </form>

      {/* Overview Cards */}
      {keywords.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white dark:bg-[#0b1329] p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800">
            <p className="text-xs font-bold text-slate-400 uppercase">Total Keywords</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{stats.total}</p>
          </div>
          <div className="bg-white dark:bg-[#0b1329] p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800">
            <p className="text-xs font-bold text-slate-400 uppercase flex items-center gap-1">
              <HelpCircle size={12} /> Questions
            </p>
            <p className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">{stats.questions}</p>
          </div>
          <div className="bg-white dark:bg-[#0b1329] p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800">
            <p className="text-xs font-bold text-slate-400 uppercase flex items-center gap-1">
              <TrendingUp size={12} /> Commercial
            </p>
            <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{stats.commercial}</p>
          </div>
          <div className="bg-white dark:bg-[#0b1329] p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800">
            <p className="text-xs font-bold text-slate-400 uppercase flex items-center gap-1">
              <Layers size={12} /> Long-Tail (4+ words)
            </p>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{stats.longtail}</p>
          </div>
        </div>
      )}

      {/* Tabs + Filter + Export */}
      {keywords.length > 0 && (
        <div className="bg-white dark:bg-[#0b1329] p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: "all", label: "All Keywords" },
                { id: "questions", label: "Questions" },
                { id: "commercial", label: "Commercial" },
                { id: "longtail", label: "Long-Tail" },
                { id: "related", label: `Related (${relatedWords.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Filter results..."
                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                <Download size={14} />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Top Modifiers */}
          {topModifiers.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] font-bold text-slate-400 mr-1">Top Modifiers:</span>
              {topModifiers.map(([word, count]) => (
                <button
                  key={word}
                  type="button"
                  onClick={() => {
                    setSearchTerm(searchTerm === word ? "" : word);
                    setCurrentPage(1);
                  }}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                    searchTerm === word
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700"
                  }`}
                >
                  {word} ({count})
                </button>
              ))}
            </div>
          )}

          {/* Results Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Keyword</th>
                  <th className="py-2.5 px-3">Intent</th>
                  <th className="py-2.5 px-3">Est. KD %</th>
                  <th className="py-2.5 px-3 text-right">Copy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-sm">
                {paginatedKeywords.map((kw, idx) => {
                  const globalIdx = (safePage - 1) * PAGE_SIZE + idx;
                  const intent = classifyIntent(kw);
                  const kd = estimateDifficulty(kw);
                  return (
                    <tr
                      key={`${kw}-${globalIdx}`}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors"
                    >
                      <td className="py-2.5 px-3 text-xs text-slate-400 font-semibold">{globalIdx + 1}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-100">
                        {kw}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          title={intent.label}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${intent.cls}`}
                        >
                          {intent.code} · {intent.label}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-200 w-7">
                            {kd.score}%
                          </span>
                          <span className={`w-2.5 h-2.5 rounded-full ${kd.color}`} />
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleCopy(idx, kw)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
                          title="Copy keyword"
                        >
                          {copiedKey === idx ? (
                            <Check size={14} className="text-emerald-500" />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredKeywords.length > PAGE_SIZE && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="font-semibold text-slate-500 dark:text-slate-400">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredKeywords.length)} of{" "}
                {filteredKeywords.length} keywords
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold disabled:opacity-40 cursor-pointer"
                >
                  Prev
                </button>
                <span className="px-2.5 font-bold text-slate-700 dark:text-slate-200">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
