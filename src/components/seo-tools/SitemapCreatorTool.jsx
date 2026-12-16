import React, { useState } from "react";
import { Copy, Check, Download, Globe, Loader2, ExternalLink, FileCode2, BarChart3, ChevronDown, ChevronUp } from "lucide-react";

const fetchViaCorsProxy = async (targetUrl) => {
  const proxies = [
    { url: `https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`, json: true },
    { url: `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(targetUrl)}`, json: false },
    { url: `https://r.jina.ai/${targetUrl}`, json: false },
  ];

  for (const proxy of proxies) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9000);
      const res = await fetch(proxy.url, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        if (proxy.json) {
          const data = await res.json();
          if (data?.contents) return data.contents;
        } else {
          return await res.text();
        }
      }
    } catch {
      // try next proxy
    }
  }
  return null;
};

export const SitemapCreatorTool = () => {
  const [domainInput, setDomainInput] = useState("https://operatingmedia.com/");
  const [crawling, setCrawling] = useState(false);
  const [crawlError, setCrawlError] = useState("");
  const [crawlSummary, setCrawlSummary] = useState(null);
  const [showReport, setShowReport] = useState(false);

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
    ...validUrls.map((url, idx) => {
      const p = idx === 0 && crawlSummary ? "1.00" : priority;
      const lines = [
        `  <url>`,
        `    <loc>${escapeXml(url)}</loc>`,
        includeLastmod ? `    <lastmod>${today}</lastmod>` : null,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${p}</priority>`,
        `  </url>`,
      ].filter(Boolean);
      return lines.join("\n");
    }),
    `</urlset>`,
  ].join("\n");

  const handleCrawlDomain = async (e) => {
    e.preventDefault();
    const raw = domainInput.trim();
    if (!raw) return;

    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    let parsedOrigin;
    let hostname;
    try {
      const u = new URL(normalized);
      parsedOrigin = u.origin;
      hostname = u.hostname;
    } catch {
      setCrawlError("Please enter a valid domain or URL (e.g., https://operatingmedia.com).");
      return;
    }

    setCrawling(true);
    setCrawlError("");
    setCrawlSummary(null);

    try {
      // 1. Try fetching existing sitemap.xml first
      const existingXml = await fetchViaCorsProxy(`${parsedOrigin}/sitemap.xml`);
      if (existingXml && existingXml.includes("<loc>")) {
        const doc = new DOMParser().parseFromString(existingXml, "text/xml");
        const locs = Array.from(doc.querySelectorAll("loc"))
          .map((el) => el.textContent?.trim())
          .filter(Boolean);

        if (locs.length > 0) {
          const uniqueLocs = [...new Set(locs)].slice(0, 200);
          setUrlsText(uniqueLocs.join("\n"));
          setCrawlSummary({
            domain: hostname,
            startingUrl: normalized,
            pagesCount: uniqueLocs.length,
            imagesCount: 0,
            externalCount: 0,
            source: "Existing sitemap.xml",
            updatedAt: new Date().toLocaleString(),
          });
          setCrawling(false);
          return;
        }
      }

      // 2. Fallback: Crawl homepage HTML for internal links, images, and external links
      const html = await fetchViaCorsProxy(normalized);
      if (!html) {
        setCrawlError(
          "Could not fetch this website (site may block external proxies). You can still paste URLs manually below."
        );
        setCrawling(false);
        return;
      }

      const doc = new DOMParser().parseFromString(html, "text/html");
      const anchors = Array.from(doc.querySelectorAll("a[href]"));
      let imagesCount = doc.querySelectorAll("img").length;

      const isAssetUrl = (u) =>
        /\.(png|jpe?g|webp|gif|svg|ico|css|js|woff2?|ttf|eot)(\?.*)?$/i.test(u);
      const isImageUrl = (u) =>
        /\.(png|jpe?g|webp|gif|svg|ico)(\?.*)?$/i.test(u);

      const internalSet = new Set([`${parsedOrigin}/`]);
      const externalSet = new Set();

      anchors.forEach((a) => {
        const href = a.getAttribute("href")?.trim();
        if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:")) {
          return;
        }
        try {
          const resolved = new URL(href, parsedOrigin);
          if (isImageUrl(resolved.pathname)) imagesCount += 1;
          if (isAssetUrl(resolved.pathname)) return;
          if (resolved.hostname === hostname || resolved.hostname === `www.${hostname}` || `www.${resolved.hostname}` === hostname) {
            resolved.hash = "";
            internalSet.add(resolved.toString());
          } else {
            externalSet.add(resolved.toString());
          }
        } catch {
          // ignore malformed href
        }
      });

      const discovered = Array.from(internalSet).slice(0, 200);
      if (discovered.length <= 1) {
        const urlMatches = html.match(/https?:\/\/[^\s"'<>()]+/g) || [];
        const relMatches = Array.from(html.matchAll(/\]\((\/[^)\s#]+)\)/g), (m) => `${parsedOrigin}${m[1]}`);
        const seenImages = new Set();
        [...urlMatches, ...relMatches].forEach((rawUrl) => {
          try {
            const resolved = new URL(rawUrl);
            if (isImageUrl(resolved.pathname)) seenImages.add(resolved.toString());
            if (isAssetUrl(resolved.pathname)) return;
            if (
              resolved.hostname === hostname ||
              resolved.hostname === `www.${hostname}` ||
              `www.${resolved.hostname}` === hostname
            ) {
              resolved.hash = "";
              internalSet.add(resolved.toString());
            } else {
              externalSet.add(resolved.toString());
            }
          } catch {
            // ignore
          }
        });
        if (imagesCount === 0) {
          imagesCount = seenImages.size;
        }
      }

      const finalDiscovered = Array.from(internalSet).slice(0, 200);
      setUrlsText(finalDiscovered.join("\n"));
      setCrawlSummary({
        domain: hostname,
        startingUrl: normalized,
        pagesCount: finalDiscovered.length,
        imagesCount,
        externalCount: externalSet.size,
        source: "Live Homepage Crawl",
        updatedAt: new Date().toLocaleString(),
      });
    } catch {
      setCrawlError("An error occurred while scanning the domain.");
    } finally {
      setCrawling(false);
    }
  };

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
    <div className="space-y-5">
      {/* Domain Crawler Bar (xml-sitemaps.com style) */}
      <form
        onSubmit={handleCrawlDomain}
        className="bg-white dark:bg-[#0b1329] p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Globe size={16} className="text-blue-600" />
              <span>Generate Sitemap from Domain</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter your website URL to automatically discover pages and build sitemap.xml, or edit URLs manually below.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={domainInput}
            onChange={(e) => setDomainInput(e.target.value)}
            placeholder="https://operatingmedia.com/"
            className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={crawling}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#003873] hover:bg-[#002855] disabled:opacity-60 text-white font-bold text-sm cursor-pointer shrink-0"
          >
            {crawling ? <Loader2 size={16} className="animate-spin" /> : <Globe size={16} />}
            <span>{crawling ? "Scanning..." : "Generate Sitemap"}</span>
          </button>
        </div>

        {crawlError && (
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{crawlError}</p>
        )}
      </form>

      {/* Sitemap Details Summary Card */}
      {crawlSummary && (
        <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Sitemap Details ({crawlSummary.source})
              </p>
              <h4 className="text-lg font-black text-slate-900 dark:text-white">
                {crawlSummary.domain}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Starting URL:{" "}
                <a
                  href={crawlSummary.startingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
                >
                  {crawlSummary.startingUrl} <ExternalLink size={11} />
                </a>{" "}
                · Updated {crawlSummary.updatedAt}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowReport((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-cyan-300 border border-blue-200 dark:border-blue-800 text-xs font-bold cursor-pointer"
              >
                <BarChart3 size={14} />
                <span>{showReport ? "Hide Sitemap Report" : "View Sitemap Report"}</span>
                {showReport ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                <Download size={14} />
                <span>Download sitemap.xml</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800">
              <p className="text-xl font-black text-blue-600 dark:text-blue-400">
                {crawlSummary.pagesCount}
              </p>
              <p className="text-[11px] font-bold uppercase text-slate-500">Pages Indexed</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800">
              <p className="text-xl font-black text-purple-600 dark:text-purple-400">
                {crawlSummary.imagesCount}
              </p>
              <p className="text-[11px] font-bold uppercase text-slate-500">Images Found</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800">
              <p className="text-xl font-black text-amber-600 dark:text-amber-400">
                {crawlSummary.externalCount}
              </p>
              <p className="text-[11px] font-bold uppercase text-slate-500">External Links</p>
            </div>
          </div>

          {showReport && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Detailed Sitemap Report (View Only)
                </h5>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  Latest Report · {crawlSummary.updatedAt}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
                  <p className="text-[11px] font-bold uppercase text-blue-600 dark:text-blue-400">
                    Pages Sitemap
                  </p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                    {crawlSummary.pagesCount}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Indexed internal URLs
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
                  <p className="text-[11px] font-bold uppercase text-purple-600 dark:text-purple-400">
                    Images
                  </p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                    {crawlSummary.imagesCount}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Discovered image assets
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
                  <p className="text-[11px] font-bold uppercase text-amber-600 dark:text-amber-400">
                    External / Skipped
                  </p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                    {crawlSummary.externalCount}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Outbound domain links
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200/80 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300">
                  Indexed URLs Preview ({validUrls.length})
                </div>
                <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70 text-xs">
                  {validUrls.map((u, i) => (
                    <div key={`${u}-${i}`} className="px-4 py-2 flex items-center justify-between gap-3">
                      <span className="font-mono text-slate-700 dark:text-slate-200 truncate">
                        {i + 1}. {u}
                      </span>
                      <span className="text-[11px] font-bold text-slate-400 shrink-0">
                        Priority {i === 0 ? "1.00" : priority}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Existing Manual Editor + XML Output */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Inputs */}
        <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              URLs (one per line) — {validUrls.length} URL{validUrls.length === 1 ? "" : "s"}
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
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <FileCode2 size={15} className="text-amber-500" />
              <span>Generated sitemap.xml</span>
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
    </div>
  );
};
