import React, { useState } from "react";
import { Copy, Check, Download, Plus, Trash2, ShieldCheck, ShieldAlert, Play, Loader2 } from "lucide-react";

const parseAndTestRobots = (robotsText, targetPath, userAgent) => {
  const lines = robotsText.split(/\r?\n/);
  const groups = [];
  let currentAgents = [];
  let currentRules = [];

  for (const rawLine of lines) {
    const line = rawLine.split("#")[0].trim();
    if (!line) {
      if (currentAgents.length > 0 && currentRules.length > 0) {
        groups.push({ agents: currentAgents, rules: currentRules });
        currentAgents = [];
        currentRules = [];
      }
      continue;
    }
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim().toLowerCase();
    const val = line.slice(colonIdx + 1).trim();

    if (key === "user-agent") {
      if (currentRules.length > 0) {
        groups.push({ agents: currentAgents, rules: currentRules });
        currentAgents = [];
        currentRules = [];
      }
      currentAgents.push(val.toLowerCase());
    } else if (key === "allow" || key === "disallow") {
      currentRules.push({ type: key, path: val, raw: line, lineIndex: lines.indexOf(rawLine) });
    }
  }
  if (currentAgents.length > 0) {
    groups.push({ agents: currentAgents, rules: currentRules });
  }

  const uaLower = userAgent.toLowerCase();
  let matchedGroup = groups.find((g) => g.agents.includes(uaLower));
  if (!matchedGroup) {
    matchedGroup = groups.find((g) => g.agents.includes("*"));
  }

  if (!matchedGroup) {
    return { allowed: true, matchedRule: "No matching User-agent group (Allowed by default)" };
  }

  let bestRule = null;
  for (const rule of matchedGroup.rules) {
    if (!rule.path) continue;
    const escaped = rule.path.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
    const regex = new RegExp(`^${escaped}`);
    if (regex.test(targetPath)) {
      if (!bestRule || rule.path.length > bestRule.path.length || (rule.path.length === bestRule.path.length && rule.type === "allow")) {
        bestRule = rule;
      }
    }
  }

  if (!bestRule) {
    return { allowed: true, matchedRule: "No matching Disallow rule (Allowed)" };
  }
  return {
    allowed: bestRule.type === "allow",
    matchedRule: bestRule.raw,
    matchedLineIndex: bestRule.lineIndex,
  };
};

export const RobotsTxtGeneratorTool = () => {
  const [userAgent, setUserAgent] = useState("*");
  const [crawlDelay, setCrawlDelay] = useState("");
  const [sitemapUrl, setSitemapUrl] = useState("https://example.com/sitemap.xml");
  const [rules, setRules] = useState([
    { type: "Disallow", path: "/admin/" },
    { type: "Allow", path: "/" },
  ]);
  const [copied, setCopied] = useState(false);

  // Tester state
  const [testUrl, setTestUrl] = useState("https://example.com/admin/");
  const [testAgent, setTestAgent] = useState("*");
  const [testMode, setTestMode] = useState("live");
  const [checkResources, setCheckResources] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const addRule = () => {
    setRules((prev) => [...prev, { type: "Disallow", path: "/private/" }]);
  };

  const updateRule = (idx, field, value) => {
    setRules((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r))
    );
  };

  const removeRule = (idx) => {
    setRules((prev) => prev.filter((_, i) => i !== idx));
  };

  const applyPreset = (preset) => {
    if (preset === "allow-all") {
      setUserAgent("*");
      setRules([{ type: "Allow", path: "/" }]);
    } else if (preset === "block-all") {
      setUserAgent("*");
      setRules([{ type: "Disallow", path: "/" }]);
    } else if (preset === "wordpress") {
      setUserAgent("*");
      setRules([
        { type: "Disallow", path: "/wp-admin/" },
        { type: "Allow", path: "/wp-admin/admin-ajax.php" },
      ]);
    }
  };

  const output = [
    `User-agent: ${userAgent || "*"}`,
    ...rules
      .filter((r) => r.path.trim() !== "")
      .map((r) => `${r.type}: ${r.path.trim()}`),
    ...(crawlDelay.trim() ? [`Crawl-delay: ${crawlDelay.trim()}`] : []),
    ...(sitemapUrl.trim() ? ["", `Sitemap: ${sitemapUrl.trim()}`] : []),
  ].join("\n");

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "robots.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRunTest = async (e) => {
    e.preventDefault();
    const raw = testUrl.trim();
    if (!raw) return;

    let pathToTest = "/";
    let origin = "";
    try {
      const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      const u = new URL(normalized);
      pathToTest = u.pathname + u.search;
      origin = u.origin;
    } catch {
      pathToTest = raw.startsWith("/") ? raw : `/${raw}`;
    }

    setTesting(true);
    setTestResult(null);

    let robotsSource = output;
    if (testMode === "live") {
      if (!origin) {
        setTestResult({ error: "Enter a full URL (e.g. https://example.com/page) for Live mode." });
        setTesting(false);
        return;
      }
      let fetchedText = null;
      const proxyUrls = [
        `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(`${origin}/robots.txt`)}`,
        `https://r.jina.ai/${origin}/robots.txt`,
      ];
      for (const pUrl of proxyUrls) {
        try {
          const res = await fetch(pUrl);
          if (res.ok) {
            let txt = await res.text();
            if (pUrl.includes("r.jina.ai") && txt.includes("Markdown Content:")) {
              txt = txt.split("Markdown Content:")[1].trim();
            }
            if (txt && /user-agent|disallow|allow|sitemap/i.test(txt)) {
              fetchedText = txt;
              break;
            }
          }
        } catch {
          // try next proxy
        }
      }

      if (fetchedText) {
        robotsSource = fetchedText;
        // Sync fetched robots.txt into the editor below
        const fetchedLines = robotsSource.split(/\r?\n/);
        let firstUa = "*";
        let foundUa = false;
        let fetchedDelay = "";
        let fetchedSitemap = "";
        const fetchedRules = [];

        for (const raw of fetchedLines) {
          const clean = raw.split("#")[0].trim();
          if (!clean) continue;
          const idx = clean.indexOf(":");
          if (idx === -1) continue;
          const k = clean.slice(0, idx).trim().toLowerCase();
          const v = clean.slice(idx + 1).trim();
          if (k === "user-agent" && !foundUa) {
            firstUa = v || "*";
            foundUa = true;
          } else if (k === "crawl-delay" && !fetchedDelay) {
            fetchedDelay = v;
          } else if (k === "sitemap" && !fetchedSitemap) {
            fetchedSitemap = v;
          } else if (k === "allow" || k === "disallow") {
            fetchedRules.push({
              type: k === "allow" ? "Allow" : "Disallow",
              path: v,
            });
          }
        }

        setUserAgent(firstUa);
        setCrawlDelay(fetchedDelay);
        if (fetchedSitemap) setSitemapUrl(fetchedSitemap);
        if (fetchedRules.length > 0) setRules(fetchedRules);
      } else {
        setTestResult({ error: `Failed to fetch live robots.txt from ${origin}.` });
        setTesting(false);
        return;
      }
    }

    const mainRes = parseAndTestRobots(robotsSource, pathToTest, testAgent);
    const resourceChecks = checkResources
      ? [
          { label: "CSS (/style.css)", ...parseAndTestRobots(robotsSource, "/style.css", testAgent) },
          { label: "JS (/app.js)", ...parseAndTestRobots(robotsSource, "/app.js", testAgent) },
          { label: "Images (/image.png)", ...parseAndTestRobots(robotsSource, "/image.png", testAgent) },
        ]
      : [];

    const sitemaps = robotsSource
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => /^sitemap:/i.test(l))
      .map((l) => l.replace(/^sitemap:\s*/i, "").trim())
      .filter(Boolean);

    setTestResult({
      path: pathToTest,
      agent: testAgent,
      mode: testMode,
      origin,
      robotsLines: robotsSource.split(/\r?\n/),
      sitemaps,
      ...mainRes,
      resourceChecks,
    });
    setTesting(false);
  };

  return (
    <div className="space-y-5">
      {/* Robots.txt Tester & Validator */}
      <form
        id="robots-tester-form"
        onSubmit={handleRunTest}
        className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-3"
      >
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Test and validate your <code className="font-mono font-bold">robots.txt</code>. Check if a URL is blocked, which statement is blocking it, and whether page resources (CSS, JS, images) are disallowed.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={testUrl}
            onChange={(e) => setTestUrl(e.target.value)}
            placeholder="URL (e.g. https://example.com/admin/)"
            className="flex-1 min-w-[200px] bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-slate-100"
          />

          <select
            value={testAgent}
            onChange={(e) => setTestAgent(e.target.value)}
            className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
          >
            <option value="*">User Agent: * (All)</option>
            <option value="Googlebot">Googlebot</option>
            <option value="Bingbot">Bingbot</option>
            <option value="Googlebot-Image">Googlebot-Image</option>
            <option value="AdsBot-Google">AdsBot-Google</option>
          </select>

          <div className="flex items-center gap-3 text-xs font-bold text-slate-700 dark:text-slate-200">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="robotsTestMode"
                checked={testMode === "live"}
                onChange={() => setTestMode("live")}
              />
              <span>Live</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                name="robotsTestMode"
                checked={testMode === "editor"}
                onChange={() => setTestMode("editor")}
              />
              <span>Editor</span>
            </label>
          </div>

          <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={checkResources}
              onChange={(e) => setCheckResources(e.target.checked)}
            />
            <span>Check Resources</span>
          </label>

          <button
            type="submit"
            disabled={testing}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#003873] hover:bg-[#002855] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
          >
            {testing ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            <span>{testing ? "TESTING..." : "TEST"}</span>
          </button>
        </div>

        {testResult && (
          <div
            className={`p-3.5 rounded-xl border text-xs space-y-2 ${
              testResult.error
                ? "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300"
                : testResult.allowed
                ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
                : "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300"
            }`}
          >
            {testResult.error ? (
              <p className="font-bold">{testResult.error}</p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-extrabold text-sm">
                    {testResult.allowed ? <ShieldCheck size={16} /> : <ShieldAlert size={16} />}
                    {testResult.allowed ? "ALLOWED" : "BLOCKED"} — {testResult.path}
                  </span>
                  <span className="font-mono font-bold">
                    Matched: {testResult.matchedRule}
                  </span>
                </div>

                {testResult.robotsLines && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-x-auto font-mono text-[11px] text-slate-700 dark:text-slate-300">
                    {testResult.robotsLines.map((lineText, idx) => {
                      const isMatched = idx === testResult.matchedLineIndex;
                      return (
                        <div
                          key={idx}
                          className={`flex items-center px-3 py-0.5 ${
                            isMatched
                              ? testResult.allowed
                                ? "bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 font-bold"
                                : "bg-rose-500/20 text-rose-900 dark:text-rose-200 font-bold"
                              : ""
                          }`}
                        >
                          <span className="w-7 shrink-0 text-slate-400 select-none">{idx + 1}</span>
                          <span className="whitespace-pre">{lineText || " "}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {testResult.sitemaps?.length > 0 && (
                  <div className="pt-1 text-[11px]">
                    <span className="font-bold">Sitemap URLs: </span>
                    {testResult.sitemaps.join(", ")}
                  </div>
                )}

                {testResult.resourceChecks?.length > 0 && (
                  <div className="flex flex-wrap gap-3 pt-1 border-t border-black/10 dark:border-white/10">
                    {testResult.resourceChecks.map((rc) => (
                      <span key={rc.label} className="font-semibold">
                        {rc.label}: {rc.allowed ? "Allowed" : "Blocked"}
                      </span>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Configuration */}
      <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Presets:</span>
          <button
            type="button"
            onClick={() => applyPreset("allow-all")}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            Allow All
          </button>
          <button
            type="button"
            onClick={() => applyPreset("block-all")}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            Block All
          </button>
          <button
            type="button"
            onClick={() => applyPreset("wordpress")}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            WordPress Default
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              User-agent
            </label>
            <input
              type="text"
              value={userAgent}
              onChange={(e) => setUserAgent(e.target.value)}
              placeholder="*"
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Crawl-delay (seconds, optional)
            </label>
            <input
              type="number"
              min="0"
              value={crawlDelay}
              onChange={(e) => setCrawlDelay(e.target.value)}
              placeholder="e.g. 10"
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
            Sitemap URL
          </label>
          <input
            type="url"
            value={sitemapUrl}
            onChange={(e) => setSitemapUrl(e.target.value)}
            placeholder="https://example.com/sitemap.xml"
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Directives
            </label>
            <button
              type="button"
              onClick={addRule}
              className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline cursor-pointer"
            >
              <Plus size={14} /> Add Rule
            </button>
          </div>
          {rules.map((rule, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <select
                value={rule.type}
                onChange={(e) => updateRule(idx, "type", e.target.value)}
                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200"
              >
                <option value="Disallow">Disallow</option>
                <option value="Allow">Allow</option>
              </select>
              <input
                type="text"
                value={rule.path}
                onChange={(e) => updateRule(idx, "path", e.target.value)}
                placeholder="/path/"
                className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => removeRule(idx)}
                className="p-2 rounded-xl text-slate-400 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Live Output */}
      <div className="bg-white dark:bg-[#0b1329] p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              Generated robots.txt
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTestMode("editor");
                  setTimeout(() => {
                    const form = document.getElementById("robots-tester-form");
                    if (form) form.requestSubmit();
                  }, 0);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-cyan-300 border border-blue-200 dark:border-blue-800 text-xs font-bold cursor-pointer"
              >
                <Play size={13} />
                <span>Test Rules</span>
              </button>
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
                <span>Download</span>
              </button>
            </div>
          </div>
          <pre className="bg-slate-900 text-emerald-300 p-4 rounded-xl text-xs font-mono overflow-x-auto min-h-[220px] whitespace-pre-wrap">
            {output}
          </pre>
        </div>
      </div>
    </div>
    </div>
  );
};
