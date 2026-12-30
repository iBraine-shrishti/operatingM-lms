import React, { useState, useEffect, useCallback } from "react";
import { PortfolioPreview } from "../components/portfolio/PortfolioPreview";
import { createInitialPortfolioData } from "../components/portfolio/portfolioData";
import { PORTFOLIO_THEMES } from "../components/portfolio/portfolioThemes";
import { Copy, Check, Mail, Loader2, FileSearch, AlertCircle, RefreshCw } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { CRM_BASE_URL } from "../services/crmService";

export const PortfolioLivePage = () => {
  const { currentUser, crmProfile, crmBatch } = useAuth();
  const params = new URLSearchParams(window.location.search);
  const queryStudentId = (params.get("student_id") || "").trim();
  const isEmbedMobile = params.get("embed") === "mobile";

  // When a student_id/share_token is in the URL, strictly load ONLY server data (no localStorage, no sample data!)
  const isPublicLookup = Boolean(queryStudentId);

  const [publicState, setPublicState] = useState(isPublicLookup ? "loading" : "ready"); // loading | ready | not_published | error
  const [errorMessage, setErrorMessage] = useState("");

  const [portfolioData, setPortfolioData] = useState(() => {
    if (isPublicLookup) return null;
    const defaultData = createInitialPortfolioData(currentUser, crmProfile, crmBatch);
    try {
      const sid = String(crmProfile?.id || currentUser?.crmAdmissionId || currentUser?.id || "")
        .replace(/^std-/i, "")
        .trim();
      const saved = sid ? localStorage.getItem(`om_lms_portfolio_data_${sid}`) : null;
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...defaultData,
          ...parsed,
          moduleOrder:
            Array.isArray(parsed.moduleOrder) && parsed.moduleOrder.length > 0
              ? parsed.moduleOrder
              : defaultData.moduleOrder,
          student: { ...defaultData.student, ...(parsed.student || {}) },
          modules: { ...defaultData.modules, ...(parsed.modules || {}) },
        };
      }
    } catch {}
    return defaultData;
  });

  const [theme, setTheme] = useState(() => {
    if (isPublicLookup) return PORTFOLIO_THEMES[0];
    try {
      const sid = String(crmProfile?.id || currentUser?.crmAdmissionId || currentUser?.id || "")
        .replace(/^std-/i, "")
        .trim();
      const saved = sid ? localStorage.getItem(`om_lms_portfolio_theme_${sid}`) : null;
      if (saved) return JSON.parse(saved);
    } catch {}
    return PORTFOLIO_THEMES[0];
  });

  const [moduleVisibility, setModuleVisibility] = useState(() => {
    if (isPublicLookup) return {};
    try {
      const sid = String(crmProfile?.id || currentUser?.crmAdmissionId || currentUser?.id || "")
        .replace(/^std-/i, "")
        .trim();
      const saved = sid ? localStorage.getItem(`om_lms_portfolio_modules_${sid}`) : null;
      if (saved) return JSON.parse(saved);
    } catch {}
    return {};
  });

  const [copied, setCopied] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);

  const fetchServerPortfolio = useCallback(async () => {
    if (!queryStudentId) return;
    setPublicState("loading");
    setErrorMessage("");
    try {
      const res = await fetch(
        `${CRM_BASE_URL}/lms/public-showcase/${encodeURIComponent(queryStudentId)}/`
      );
      if (res.status === 404) {
        setPublicState("not_published");
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setPublicState("error");
        setErrorMessage(data?.error || `Failed to load portfolio (${res.status})`);
        return;
      }
      if (!data.portfolio) {
        setPublicState("not_published");
        return;
      }

      const serverPortfolio = {
        ...data.portfolio,
        moduleOrder:
          Array.isArray(data.moduleOrder) && data.moduleOrder.length > 0
            ? data.moduleOrder
            : Array.isArray(data.portfolio.moduleOrder)
            ? data.portfolio.moduleOrder
            : undefined,
      };
      setPortfolioData(serverPortfolio);
      setTheme(data.theme || PORTFOLIO_THEMES[0]);
      setModuleVisibility(data.moduleVisibility || data.module_visibility || {});
      setPublicState("ready");
    } catch (err) {
      setPublicState("error");
      setErrorMessage(err?.message || "Network error loading portfolio.");
    }
  }, [queryStudentId]);

  useEffect(() => {
    if (isPublicLookup) {
      fetchServerPortfolio();
    }
  }, [isPublicLookup, fetchServerPortfolio]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (publicState === "loading") {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center gap-3">
        <Loader2 size={28} className="animate-spin text-[#003873]" />
        <h2 className="text-sm font-extrabold text-slate-900">Loading Portfolio...</h2>
        <p className="text-xs text-slate-500">Fetching the published portfolio snapshot.</p>
      </div>
    );
  }

  if (publicState === "not_published") {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-slate-200/80 flex items-center justify-center">
          <FileSearch size={24} className="text-slate-600" />
        </div>
        <h2 className="text-base font-black text-slate-900">Portfolio Not Published</h2>
        <p className="text-xs text-slate-600 max-w-sm">
          This student has not published a portfolio yet. Log in on the website and click
          {" "}<strong>Save / Print Portfolio</strong> to publish it.
        </p>
      </div>
    );
  }

  if (publicState === "error") {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center">
          <AlertCircle size={24} className="text-rose-600" />
        </div>
        <h2 className="text-base font-black text-slate-900">Unable to Load Portfolio</h2>
        <p className="text-xs text-slate-600 max-w-sm">{errorMessage}</p>
        <button
          type="button"
          onClick={fetchServerPortfolio}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#003873] text-white text-xs font-bold cursor-pointer"
        >
          <RefreshCw size={13} />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50">
      {/* Floating Share & Contact Pill (hidden in ?embed=mobile WebView mode) */}
      {!isEmbedMobile && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center space-x-2 bg-slate-900/90 backdrop-blur-md text-white px-3.5 py-2 rounded-full shadow-2xl border border-slate-700/80">
          <button
            type="button"
            onClick={() => setIsContactOpen(true)}
            className="text-xs font-bold text-white hover:text-amber-300 flex items-center space-x-1.5 cursor-pointer transition-colors pr-2.5 border-r border-slate-700"
            title="Open candidate contact and message modal"
          >
            <Mail size={13} className="text-amber-400" />
            <span>Get in Touch</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="text-xs font-bold text-slate-300 hover:text-white flex items-center space-x-1.5 cursor-pointer transition-colors pl-0.5"
          >
            {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
            <span>{copied ? "Link Copied!" : "Share Link"}</span>
          </button>
        </div>
      )}

      {/* Fullscreen Portfolio Preview (Strict Read-Only Mode) */}
      <PortfolioPreview
        portfolioData={portfolioData}
        theme={theme}
        moduleVisibility={moduleVisibility}
        isStandalone={true}
        isEmbedMobile={isEmbedMobile}
        isContactOpen={isContactOpen}
        onContactOpenChange={setIsContactOpen}
      />
    </div>
  );
};

export default PortfolioLivePage;
