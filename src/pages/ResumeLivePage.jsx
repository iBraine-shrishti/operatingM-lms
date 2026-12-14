import React, { useState, useEffect, useLayoutEffect } from "react";
import { ResumePreview } from "../components/resume/ResumePreview";
import { createInitialResumeData } from "../components/resume/resumeData";
import { getThemeById } from "../components/resume/ResumeThemes";
import { CRM_BASE_URL } from "../services/crmService";
import { Printer, Award } from "lucide-react";

export const ResumeLivePage = () => {
  const [resumeData, setResumeData] = useState(() => {
    try {
      const saved = localStorage.getItem("om_lms_resume_data");
      if (saved) return JSON.parse(saved);
    } catch {}
    return createInitialResumeData();
  });
  const [templateId, setTemplateId] = useState(
    () => localStorage.getItem("om_lms_resume_template") || "modern-executive"
  );
  const [themeId, setThemeId] = useState(
    () => localStorage.getItem("om_lms_resume_theme") || "om-navy"
  );
  const [loading, setLoading] = useState(false);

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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sid = params.get("student_id");
    if (!sid) return;

    let mounted = true;
    setLoading(true);
    fetch(`${CRM_BASE_URL}/lms/public-showcase/${encodeURIComponent(sid)}/`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!mounted || !data?.success || !data.resume) return;
        const rData = data.resume;
        if (rData._templateId) setTemplateId(rData._templateId);
        if (rData._themeId) setThemeId(rData._themeId);
        setResumeData({
          ...rData,
          footerInfo: {
            showPageNumber: true,
            ...(rData.footerInfo || {}),
            showLogo: rData.footerInfo?.showLogo ?? true,
          },
        });
      })
      .catch((err) => console.warn("Could not load public LMS resume:", err))
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const activeTheme = getThemeById(themeId, "#003873");

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4">
      <div className="max-w-[850px] mx-auto mb-4 flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-xs print:hidden">
        <div className="flex items-center gap-2 text-xs font-bold text-[#003873]">
          <Award size={16} />
          <span>Operating Media Verified Student Resume</span>
          {loading && <span className="text-slate-400 font-normal">(Syncing...)</span>}
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#003873] text-white text-xs font-bold hover:bg-[#002855] transition cursor-pointer"
        >
          <Printer size={13} />
          <span>Print / Save PDF</span>
        </button>
      </div>

      <div className="max-w-[850px] mx-auto flex justify-center">
        <ResumePreview
          data={resumeData}
          templateId={templateId}
          theme={activeTheme}
          readOnly
        />
      </div>
    </div>
  );
};

export default ResumeLivePage;
