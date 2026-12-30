import React, { useState, useEffect, useLayoutEffect, useCallback } from "react";
import { ResumePreview } from "../components/resume/ResumePreview";
import { getThemeById } from "../components/resume/ResumeThemes";
import { CRM_BASE_URL } from "../services/crmService";
import { Printer, Award, AlertCircle, FileQuestion, RefreshCw } from "lucide-react";

export const ResumeLivePage = () => {
  const params = new URLSearchParams(window.location.search);
  const sid = String(params.get("student_id") || "").replace(/^std-/i, "").trim();

  const [resumeData, setResumeData] = useState(null);
  const [templateId, setTemplateId] = useState("modern-executive");
  const [themeId, setThemeId] = useState("om-navy");
  const [customColor, setCustomColor] = useState("#003873");
  const [status, setStatus] = useState(() => (sid ? "loading" : "not_found")); // loading | ready | not_found | error

  // Force crisp light mode on public recruiter resume view
  useLayoutEffect(() => {
    const root = document.documentElement;
    const hadDark = root.classList.contains("dark");
    const prevScheme = root.style.colorScheme;
    root.classList.remove("dark");
    root.style.colorScheme = "light";
    return () => {
      if (hadDark) root.classList.add("dark");
      root.style.colorScheme = prevScheme;
    };
  }, []);

  const fetchPublicResume = useCallback(async () => {
    if (!sid) {
      setStatus("not_found");
      return;
    }
    setStatus("loading");
    try {
      const resp = await fetch(
        `${CRM_BASE_URL}/lms/public-showcase/${encodeURIComponent(sid)}/`
      );
      if (resp.status === 404) {
        setResumeData(null);
        setStatus("not_found");
        return;
      }
      if (!resp.ok) {
        setResumeData(null);
        setStatus("error");
        return;
      }
      const data = await resp.json();
      if (!data?.success || !data.resume) {
        setResumeData(null);
        setStatus("not_found");
        return;
      }
      const rData = data.resume;
      if (rData._templateId) setTemplateId(rData._templateId);
      if (rData._themeId) setThemeId(rData._themeId);
      if (rData._customColor) setCustomColor(rData._customColor);
      setResumeData({
        ...rData,
        footerInfo: {
          showPageNumber: true,
          ...(rData.footerInfo || {}),
          showLogo: rData.footerInfo?.showLogo ?? true,
        },
      });
      setStatus("ready");
    } catch (err) {
      console.warn("Could not load public LMS resume:", err);
      setResumeData(null);
      setStatus("error");
    }
  }, [sid]);

  useEffect(() => {
    fetchPublicResume();
  }, [fetchPublicResume]);

  const activeTheme = getThemeById(themeId, customColor || "#003873");

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4">
      <div className="max-w-[850px] mx-auto mb-4 flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-xs print:hidden">
        <div className="flex items-center gap-2 text-xs font-bold text-[#003873]">
          <Award size={16} />
          <span>Operating Media Student Resume</span>
          {status === "loading" && (
            <span className="text-slate-400 font-normal">(Loading...)</span>
          )}
        </div>
        {status === "ready" && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#003873] text-white text-xs font-bold hover:bg-[#002855] transition cursor-pointer"
          >
            <Printer size={13} />
            <span>Print / Save PDF</span>
          </button>
        )}
      </div>

      <div className="max-w-[850px] mx-auto flex justify-center">
        {status === "loading" && (
          <div className="w-full max-w-[600px] bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2 shadow-xs">
            <RefreshCw size={24} className="mx-auto text-[#003873] animate-spin" />
            <p className="text-sm font-bold text-slate-800">Loading published resume...</p>
            <p className="text-xs text-slate-500">Fetching the latest verified version from Operating Media.</p>
          </div>
        )}

        {status === "not_found" && (
          <div className="w-full max-w-[600px] bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2 shadow-xs">
            <FileQuestion size={28} className="mx-auto text-slate-400" />
            <p className="text-sm font-bold text-slate-800">Resume Not Published</p>
            <p className="text-xs text-slate-500">
              No published resume was found for this link. Please ask the student to save and publish their resume from the LMS Resume Builder.
            </p>
          </div>
        )}

        {status === "error" && (
          <div className="w-full max-w-[600px] bg-white border border-rose-200 rounded-2xl p-10 text-center space-y-3 shadow-xs">
            <AlertCircle size={28} className="mx-auto text-rose-500" />
            <p className="text-sm font-bold text-slate-800">Unable to Load Resume</p>
            <p className="text-xs text-slate-500">
              Could not reach the server. Please check your connection and try again.
            </p>
            <button
              type="button"
              onClick={fetchPublicResume}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#003873] text-white text-xs font-bold hover:bg-[#002855] transition cursor-pointer"
            >
              <RefreshCw size={13} />
              <span>Retry</span>
            </button>
          </div>
        )}

        {status === "ready" && resumeData && (
          <ResumePreview
            data={resumeData}
            templateId={templateId}
            theme={activeTheme}
            readOnly
          />
        )}
      </div>
    </div>
  );
};
