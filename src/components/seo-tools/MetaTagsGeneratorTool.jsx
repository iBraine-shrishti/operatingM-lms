import React, { useState, useMemo, useEffect } from "react";
import { Copy, Check, Sparkles, ChevronLeft, ChevronRight, Code2, X, AlertTriangle } from "lucide-react";

const PAGE_TYPES = [
  { id: "course", label: "Course / Training" },
  { id: "blog", label: "Blog / Guide" },
  { id: "service", label: "Service / Agency" },
  { id: "product", label: "Product / Tool" },
];

const PAGE_SIZE = 4;

const toTitleCase = (str) =>
  str
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

const clampText = (str, max) =>
  str.length <= max ? str : str.slice(0, max - 1).trimEnd() + "…";

export const MetaTagsGeneratorTool = () => {
  const [keywordsInput, setKeywordsInput] = useState("digital marketing, seo course, google ads");
  const [customDescription, setCustomDescription] = useState("");
  const [brandName, setBrandName] = useState("Operating Media");
  const [pageType, setPageType] = useState("course");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [copiedKey, setCopiedKey] = useState(null);
  const [modalSuggestion, setModalSuggestion] = useState(null);
  const [dynamicKeywords, setDynamicKeywords] = useState([]);
  const [kwModalOpen, setKwModalOpen] = useState(false);
  const [kwSeed, setKwSeed] = useState("");
  const [kwLoading, setKwLoading] = useState(false);

  const fetchDynamicKeywords = (query) => {
    const q = (query || rawPrimary).trim();
    if (!q) return;
    setKwLoading(true);
    const cbName = `om_meta_kw_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement("script");
    const cleanup = () => {
      delete window[cbName];
      if (script.parentNode) script.parentNode.removeChild(script);
    };
    const timer = setTimeout(() => {
      cleanup();
      setKwLoading(false);
    }, 5000);

    window[cbName] = (data) => {
      clearTimeout(timer);
      cleanup();
      const list = Array.isArray(data?.[1]) ? data[1].slice(0, 16) : [];
      if (list.length > 0) setDynamicKeywords(list);
      setKwLoading(false);
      setKwModalOpen(false);
    };
    script.src = `https://suggestqueries.google.com/complete/search?client=chrome&q=${encodeURIComponent(q)}&callback=${cbName}`;
    script.onerror = () => {
      clearTimeout(timer);
      cleanup();
      setKwLoading(false);
    };
    document.body.appendChild(script);
  };

  useEffect(() => {
    const primaryKw = keywordsInput.split(",")[0]?.trim() || "";
    if (!primaryKw) return;
    const timer = setTimeout(() => {
      fetchDynamicKeywords(primaryKw);
    }, 500);
    return () => clearTimeout(timer);
  }, [keywordsInput]);

  const keywords = useMemo(
    () =>
      keywordsInput
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean),
    [keywordsInput]
  );

  const rawPrimary = keywords[0] || "digital marketing";
  const primary = toTitleCase(rawPrimary);
  const brand = brandName.trim() || "Operating Media";
  const year = new Date().getFullYear();

  // Generate 8 genuinely distinct, non-repetitive Meta Title & Description suggestions
  const suggestions = useMemo(() => {
    const kwLower = rawPrimary.toLowerCase();
    const byType = {
      course: [
        {
          angle: "Career & Placement",
          title: clampText(`${primary} Course (${year}) | ${brand}`, 60),
          description: clampText(
            `Launch your career with practical ${kwLower} training at ${brand}. Live projects, expert mentors & certification.`,
            160
          ),
        },
        {
          angle: "Hands-On Learning",
          title: clampText(`Learn ${primary} – Practical Training`, 60),
          description: clampText(
            `Stop watching theory. Master ${kwLower} by running real campaigns, audits, and live assignments with ${brand}.`,
            160
          ),
        },
        {
          angle: "Certification Focus",
          title: clampText(`${primary} Certification Program | ${brand}`, 60),
          description: clampText(
            `Earn an industry-recognized ${kwLower} certificate. Flexible batches, portfolio building & 100% placement support.`,
            160
          ),
        },
        {
          angle: "Beginner to Pro",
          title: clampText(`${primary}: Beginner to Pro in Weeks`, 60),
          description: clampText(
            `Step-by-step ${kwLower} curriculum designed for students & professionals. Join ${brand} and build job-ready skills.`,
            160
          ),
        },
        {
          angle: "Top Rated",
          title: clampText(`Best ${primary} Institute – ${brand}`, 60),
          description: clampText(
            `Rated top ${kwLower} training institute. Small batch sizes, 1-on-1 doubt solving, and updated ${year} syllabus.`,
            160
          ),
        },
        {
          angle: "Skills & Tools",
          title: clampText(`Master ${primary} Tools & Strategy`, 60),
          description: clampText(
            `Get hands-on with top ${kwLower} tools, analytics, and frameworks. Enroll at ${brand} for a free demo session.`,
            160
          ),
        },
        {
          angle: "Fast-Track",
          title: clampText(`Fast-Track ${primary} Bootcamp (${year})`, 60),
          description: clampText(
            `Upgrade your resume fast with our intensive ${kwLower} bootcamp. Weekend & weekday batches available at ${brand}.`,
            160
          ),
        },
        {
          angle: "Action / Demo",
          title: clampText(`${primary} Classes – Book Free Demo`, 60),
          description: clampText(
            `Explore our ${kwLower} syllabus, fee structure, and student reviews. Book your free trial class with ${brand} today.`,
            160
          ),
        },
      ],
      blog: [
        {
          angle: "Complete Guide",
          title: clampText(`${primary}: The Complete ${year} Guide`, 60),
          description: clampText(
            `Everything you need to know about ${kwLower} in one place. Clear examples, workflows, and actionable takeaways.`,
            160
          ),
        },
        {
          angle: "How-To",
          title: clampText(`How to Master ${primary} Step-by-Step`, 60),
          description: clampText(
            `Follow this beginner-friendly ${kwLower} roadmap to get better results faster without common mistakes.`,
            160
          ),
        },
        {
          angle: "Listicle / Tips",
          title: clampText(`10 Proven ${primary} Tips That Work`, 60),
          description: clampText(
            `Discover practical ${kwLower} strategies you can apply today. Backed by real-world data and expert insights.`,
            160
          ),
        },
        {
          angle: "Mistakes to Avoid",
          title: clampText(`${primary} Mistakes You Should Avoid`, 60),
          description: clampText(
            `Not seeing results from ${kwLower}? Fix these common errors and boost your performance with ${brand}'s checklist.`,
            160
          ),
        },
        {
          angle: "Trends",
          title: clampText(`${primary} Trends to Watch in ${year}`, 60),
          description: clampText(
            `Stay ahead of the curve with the latest ${kwLower} updates, tools, and shifts shaping the industry this year.`,
            160
          ),
        },
        {
          angle: "Checklist",
          title: clampText(`Free ${primary} Checklist & Templates`, 60),
          description: clampText(
            `Save hours with our ready-to-use ${kwLower} checklist. Built for marketers, creators, and growing teams.`,
            160
          ),
        },
        {
          angle: "Comparison",
          title: clampText(`What Is ${primary}? Examples & Uses`, 60),
          description: clampText(
            `New to ${kwLower}? Learn how it works, when to use it, and see real examples explained simply by ${brand}.`,
            160
          ),
        },
        {
          angle: "Case Study",
          title: clampText(`${primary} Strategy: Real Case Study`, 60),
          description: clampText(
            `See how a smart ${kwLower} strategy drove measurable growth. Full breakdown, metrics, and lessons learned.`,
            160
          ),
        },
      ],
      service: [
        {
          angle: "ROI Focused",
          title: clampText(`${primary} Services | ${brand}`, 60),
          description: clampText(
            `Drive qualified leads and measurable ROI with ${brand}'s tailored ${kwLower} services. Request a free audit today.`,
            160
          ),
        },
        {
          angle: "Agency Authority",
          title: clampText(`Top ${primary} Agency – ${brand}`, 60),
          description: clampText(
            `Partner with certified ${kwLower} specialists. Transparent monthly reporting, dedicated account managers & proven growth.`,
            160
          ),
        },
        {
          angle: "Hire Experts",
          title: clampText(`Hire ${primary} Experts for Growth`, 60),
          description: clampText(
            `Scale faster with custom ${kwLower} campaigns built around your business goals. Book a free strategy call with ${brand}.`,
            160
          ),
        },
        {
          angle: "Packages & Pricing",
          title: clampText(`Affordable ${primary} Packages (${year})`, 60),
          description: clampText(
            `Flexible ${kwLower} plans for startups and growing brands. No hidden fees—just clear deliverables and real results.`,
            160
          ),
        },
        {
          angle: "Problem-Solution",
          title: clampText(`Fix Low Traffic with ${primary}`, 60),
          description: clampText(
            `Struggling to convert? Our ${kwLower} team audits your funnel and builds high-converting campaigns that scale.`,
            160
          ),
        },
        {
          angle: "Local / B2B",
          title: clampText(`Result-Driven ${primary} Solutions`, 60),
          description: clampText(
            `From strategy to execution, ${brand} delivers end-to-end ${kwLower} solutions trusted by 100+ businesses.`,
            160
          ),
        },
        {
          angle: "Free Consultation",
          title: clampText(`${primary} Consulting – Free Audit`, 60),
          description: clampText(
            `Get an actionable ${kwLower} roadmap from ${brand}. Identify quick wins and long-term growth opportunities.`,
            160
          ),
        },
        {
          angle: "Full-Service",
          title: clampText(`End-to-End ${primary} Management`, 60),
          description: clampText(
            `Let ${brand} handle your ${kwLower} end-to-end while you focus on your business. Schedule a discovery call now.`,
            160
          ),
        },
      ],
      product: [
        {
          angle: "Core Value",
          title: clampText(`${primary} – Smart Tool by ${brand}`, 60),
          description: clampText(
            `Simplify ${kwLower} in minutes with ${brand}. Fast, intuitive, and built to save your team hours every week.`,
            160
          ),
        },
        {
          angle: "Free Trial",
          title: clampText(`Best ${primary} Software (${year})`, 60),
          description: clampText(
            `Try ${brand}'s ${kwLower} platform free. Automated workflows, real-time insights, and zero setup hassle.`,
            160
          ),
        },
        {
          angle: "Speed & Ease",
          title: clampText(`Fast ${primary} App for Teams`, 60),
          description: clampText(
            `Get more done with our lightweight ${kwLower} tool. Collaborate, track progress, and export reports in one click.`,
            160
          ),
        },
        {
          angle: "All-in-One",
          title: clampText(`All-in-One ${primary} Platform`, 60),
          description: clampText(
            `Replace 5 separate tools with ${brand}. Everything you need for ${kwLower} in one clean dashboard.`,
            160
          ),
        },
        {
          angle: "Pricing / Value",
          title: clampText(`${primary} Tool – Features & Pricing`, 60),
          description: clampText(
            `Compare plans and explore how ${brand} makes ${kwLower} effortless for creators, freelancers, and agencies.`,
            160
          ),
        },
        {
          angle: "No-Code / Instant",
          title: clampText(`Instant ${primary} Generator Online`, 60),
          description: clampText(
            `Use ${brand} right in your browser—no sign-up required. Fast, private, and reliable ${kwLower} results.`,
            160
          ),
        },
        {
          angle: "Productivity",
          title: clampText(`Boost Output with ${primary}`, 60),
          description: clampText(
            `Automate repetitive ${kwLower} tasks and focus on strategy. Trusted by thousands of ${brand} users.`,
            160
          ),
        },
        {
          angle: "Modern Solution",
          title: clampText(`Modern ${primary} Suite | ${brand}`, 60),
          description: clampText(
            `Built for ${year} workflows: smarter ${kwLower}, cleaner UI, and instant exports. Start using ${brand} today.`,
            160
          ),
        },
      ],
    };

    return byType[pageType] || byType.course;
  }, [rawPrimary, primary, brand, pageType, year]);

  // Generate at least 15 distinct suggested meta keywords
  const suggestedKeywords = useMemo(() => {
    const base = rawPrimary.toLowerCase();
    const suffixesByType = {
      course: [
        "course",
        "training",
        "certification",
        "classes",
        "online course",
        "institute",
        "syllabus",
        "for beginners",
        "workshop",
        "bootcamp",
        "career",
        "placement",
        "tutorial",
        "skills",
        "fees",
      ],
      blog: [
        "guide",
        "tips",
        "strategy",
        "examples",
        "checklist",
        "tutorial",
        "for beginners",
        "best practices",
        "trends",
        "tools",
        "benefits",
        "how to",
        "step by step",
        "mistakes",
        "case study",
      ],
      service: [
        "services",
        "agency",
        "company",
        "experts",
        "consultants",
        "packages",
        "pricing",
        "near me",
        "solutions",
        "audit",
        "management",
        "strategy",
        "for small business",
        "roi",
        "hire",
      ],
      product: [
        "tool",
        "software",
        "app",
        "platform",
        "online",
        "free",
        "generator",
        "pricing",
        "features",
        "review",
        "alternative",
        "for teams",
        "automation",
        "dashboard",
        "download",
      ],
    };

    const modifiers = suffixesByType[pageType] || suffixesByType.course;
    const combined = [
      ...keywords.map((k) => k.toLowerCase()),
      `${base} ${year}`,
      `best ${base}`,
      ...modifiers.map((m) => (base.includes(m) ? base : `${base} ${m}`)),
    ];

    return [...new Set(combined)].slice(0, 16);
  }, [keywords, rawPrimary, pageType, year]);

  const totalPages = Math.ceil(suggestions.length / PAGE_SIZE);
  const paginatedSuggestions = suggestions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const activeSuggestion = suggestions[selectedIdx] || suggestions[0];
  const previewDescription = customDescription.trim() || activeSuggestion.description;

  const handleCopy = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Left: Inputs & 15+ Suggested Keywords */}
      <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
            Target Keywords (comma-separated)
          </label>
          <textarea
            rows={2}
            value={keywordsInput}
            onChange={(e) => {
              setKeywordsInput(e.target.value);
              setSelectedIdx(0);
              setCurrentPage(1);
            }}
            placeholder="e.g., digital marketing, seo course, google ads"
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Meta Description Input with 160 char limit */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Custom Meta Description (Optional)
            </label>
            <span
              className={`text-xs font-bold ${
                customDescription.length > 160
                  ? "text-rose-500"
                  : customDescription.length >= 120
                  ? "text-emerald-600"
                  : "text-slate-400"
              }`}
            >
              {customDescription.length} / 160
            </span>
          </div>
          <textarea
            rows={3}
            maxLength={160}
            value={customDescription}
            onChange={(e) => setCustomDescription(e.target.value)}
            placeholder="Write your own meta description (max 160 chars) or leave blank to use the suggested descriptions..."
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              Page Type
            </label>
            <select
              value={pageType}
              onChange={(e) => {
                setPageType(e.target.value);
                setSelectedIdx(0);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
            >
              {PAGE_TYPES.map((pt) => (
                <option key={pt.id} value={pt.id}>
                  {pt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              Brand / Site Name
            </label>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Operating Media"
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        {/* 15+ Suggested Meta Keywords */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Suggested Meta Keywords ({dynamicKeywords.length})
            </span>
            <button
              type="button"
              onClick={() => handleCopy("keywords", dynamicKeywords.join(", "))}
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline cursor-pointer"
            >
              {copiedKey === "keywords" ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedKey === "keywords" ? "Copied" : "Copy All"}</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {kwLoading && dynamicKeywords.length === 0 ? (
              <span className="text-xs text-slate-400">Loading dynamic keywords...</span>
            ) : dynamicKeywords.length === 0 ? (
              <span className="text-xs text-slate-400">Enter a keyword above to generate live suggestions.</span>
            ) : (
              dynamicKeywords.map((tag, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleCopy(`kw-${i}`, tag)}
                  title="Click to copy keyword"
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                >
                  {copiedKey === `kw-${i}` ? "✓ Copied" : tag}
                </button>
              ))
            )}
          </div>
          <div className="mt-3">
            <button
              type="button"
              onClick={() => {
                setKwSeed(rawPrimary);
                setKwModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Sparkles size={14} />
              <span>Generate New</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right: SERP Preview + Paginated Suggestions */}
      <div className="space-y-4">
        {/* Live SERP Preview */}
        <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Live Google SERP Preview
          </p>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 space-y-1">
            <p className="text-xs text-emerald-700 dark:text-emerald-400 truncate">
              https://www.{brand.toLowerCase().replace(/\s+/g, "")}.com/
            </p>
            <p className="text-base font-semibold text-blue-700 dark:text-blue-400 leading-snug">
              {activeSuggestion.title}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
              {previewDescription}
            </p>
          </div>
        </div>

        {/* Suggested Meta Tags with Pagination */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5">
              <Sparkles size={15} className="text-blue-600 dark:text-cyan-400" />
              Suggested Meta Tags ({suggestions.length})
            </h3>

            {/* Pagination Controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
                aria-label="Previous page"
              >
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    currentPage === page
                      ? "bg-[#003873] text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
                aria-label="Next page"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {paginatedSuggestions.map((item, idx) => {
            const globalIdx = (currentPage - 1) * PAGE_SIZE + idx;
            const isSelected = globalIdx === selectedIdx;
            return (
              <div
                key={globalIdx}
                onClick={() => {
                  setSelectedIdx(globalIdx);
                  setModalSuggestion(item);
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                  isSelected
                    ? "bg-blue-50/60 dark:bg-blue-950/30 border-blue-500/50 shadow-2xs"
                    : "bg-white dark:bg-[#0b1329] border-slate-200/90 dark:border-slate-800 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                        #{globalIdx + 1} • {item.angle}
                      </span>
                      <span
                        className={`text-[10px] font-bold ${
                          item.title.length > 60 ? "text-amber-500" : "text-emerald-600"
                        }`}
                      >
                        Title: {item.title.length}/60 · Desc: {item.description.length}/160
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      {item.title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(`title-${globalIdx}`, item.title);
                    }}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-blue-600 cursor-pointer shrink-0"
                    title="Copy Title"
                  >
                    {copiedKey === `title-${globalIdx}` ? (
                      <Check size={14} className="text-emerald-500" />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                </div>

                <div className="flex items-start justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/80">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Description
                      </span>
                      <span
                        className={`text-[10px] font-bold ${
                          item.description.length > 160 ? "text-amber-500" : "text-emerald-600"
                        }`}
                      >
                        {item.description.length}/160
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {item.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(`desc-${globalIdx}`, item.description);
                    }}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-blue-600 cursor-pointer shrink-0"
                    title="Copy Description"
                  >
                    {copiedKey === `desc-${globalIdx}` ? (
                      <Check size={14} className="text-emerald-500" />
                    ) : (
                      <Copy size={14} />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      {/* Small Keyword Generator Modal */}
      {kwModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          onClick={() => setKwModalOpen(false)}
        >
          <div
            className="relative w-full max-w-md bg-white dark:bg-[#0b1329] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles size={15} className="text-emerald-500" />
                <span>Dynamic Keyword Generator</span>
              </h3>
              <button
                type="button"
                onClick={() => setKwModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter a seed word to dynamically generate up to 16 live meta keywords.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={kwSeed}
                onChange={(e) => setKwSeed(e.target.value)}
                placeholder="e.g. digital marketing"
                className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
              />
              <button
                type="button"
                disabled={kwLoading}
                onClick={() => fetchDynamicKeywords(kwSeed)}
                className="px-4 py-2 rounded-xl bg-[#003873] hover:bg-[#002855] disabled:opacity-60 text-white text-xs font-bold cursor-pointer shrink-0"
              >
                {kwLoading ? "Generating..." : "Generate"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Meta Tags Popup Modal */}
      {modalSuggestion && (() => {
        const siteUrl = `https://www.${brand.toLowerCase().replace(/\s+/g, "")}.com/`;
        const esc = (s) => String(s || "").replace(/"/g, "&quot;");
        const desc = customDescription.trim() || modalSuggestion.description;
        const modalHtml = [
          `<!-- Primary Meta Tags -->`,
          `<title>${modalSuggestion.title}</title>`,
          `<meta name="title" content="${esc(modalSuggestion.title)}" />`,
          `<meta name="description" content="${esc(desc)}" />`,
          ``,
          `<!-- Open Graph / Facebook -->`,
          `<meta property="og:type" content="website" />`,
          `<meta property="og:url" content="${siteUrl}" />`,
          `<meta property="og:title" content="${esc(modalSuggestion.title)}" />`,
          `<meta property="og:description" content="${esc(desc)}" />`,
          `<meta property="og:image" content="${siteUrl}og-image.jpg" />`,
          ``,
          `<!-- X (Twitter) -->`,
          `<meta property="twitter:card" content="summary_large_image" />`,
          `<meta property="twitter:url" content="${siteUrl}" />`,
          `<meta property="twitter:title" content="${esc(modalSuggestion.title)}" />`,
          `<meta property="twitter:description" content="${esc(desc)}" />`,
          `<meta property="twitter:image" content="${siteUrl}og-image.jpg" />`,
        ].join("\n");

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
            onClick={() => setModalSuggestion(null)}
          >
            <div
              className="relative w-full max-w-2xl bg-white dark:bg-[#0b1329] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setModalSuggestion(null)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>

              <div className="text-center space-y-1">
                <div className="mx-auto w-9 h-9 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center">
                  <Code2 size={20} />
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Your Meta Tags
                </h3>
              </div>

              <div className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <AlertTriangle size={15} className="text-amber-500 shrink-0" />
                <span>Warning: Be sure to upload your image to your CMS or host.</span>
              </div>

              <pre className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-sky-300 p-4 rounded-xl text-xs font-mono overflow-x-auto max-h-[300px] whitespace-pre">
                {modalHtml}
              </pre>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Copy the code into your website{" "}
                  <code className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 font-mono text-[11px]">
                    &lt;head&gt;
                  </code>
                </p>
                <button
                  type="button"
                  onClick={() => handleCopy("modal-html", modalHtml)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#003873] hover:bg-[#002855] text-white text-xs font-bold cursor-pointer"
                >
                  {copiedKey === "modal-html" ? <Check size={14} /> : <Code2 size={14} />}
                  <span>{copiedKey === "modal-html" ? "COPIED" : "COPY"}</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      </div>
    </div>
  );
};
