import React, { useState, useEffect } from "react";
import { StudentPageHeader } from "../components/student/StudentPageHeader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  createInitialPortfolioData,
  MODULES_CATALOG,
} from "../components/portfolio/portfolioData";
import {
  PORTFOLIO_THEMES,
  getThemeById,
} from "../components/portfolio/portfolioThemes";
import { PortfolioFormEditor } from "../components/portfolio/PortfolioFormEditor";
import { PortfolioPreview } from "../components/portfolio/PortfolioPreview";
import { PortfolioPdfExporter } from "../components/portfolio/PortfolioPdfExporter";
import {
  fetchMyPortfolioStatus,
  findModulesWithSampleData,
} from "../components/portfolio/portfolioPublishUtils";
import {
  Sparkles,
  Download,
  RotateCcw,
  Palette,
  Columns,
  Eye,
  Edit3,
  FileCode,
  Check,
  ExternalLink,
  Copy,
  Printer,
} from "lucide-react";

export const PortfolioBuilderPage = () => {
  const { currentUser, crmProfile, crmBatch, crmCertificates } = useAuth();
  const { showToast } = useToast();
  const studentScopeId = String(
    crmProfile?.id || currentUser?.crmAdmissionId || currentUser?.id || "guest"
  )
    .replace(/^std-/i, "")
    .trim();
  const dataKey = `om_lms_portfolio_data_${studentScopeId}`;
  const themeKey = `om_lms_portfolio_theme_${studentScopeId}`;
  const modulesKey = `om_lms_portfolio_modules_${studentScopeId}`;
  const publicIdKey = `om_lms_portfolio_public_id_${studentScopeId}`;

  const [publicId, setPublicId] = useState(() => {
    try {
      return localStorage.getItem(publicIdKey) || "";
    } catch {
      return "";
    }
  });

  // 1. Portfolio Data State (strictly student-scoped localStorage — never shared across accounts)
  const [portfolioData, setPortfolioData] = useState(() => {
    const defaultData = createInitialPortfolioData(
      currentUser,
      crmProfile,
      crmBatch,
      crmCertificates
    );
    try {
      const saved = localStorage.getItem(dataKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        const savedStudent = parsed.student || {};
        const lowerSavedName = (savedStudent.name || "").toLowerCase();
        const lowerSavedEmail = (savedStudent.email || "").toLowerCase();
        const isDefaultStudent =
          lowerSavedName.includes("ram charan") ||
          lowerSavedName.includes("sahil") ||
          lowerSavedName.includes("hasolkar") ||
          lowerSavedName.includes("aditya jadhav") ||
          lowerSavedName.includes("vishal chaurasiya") ||
          lowerSavedName.includes("sakshi") ||
          savedStudent.name === "Student Candidate" ||
          lowerSavedEmail.includes("ram.charan") ||
          lowerSavedEmail.includes("hasolkar") ||
          lowerSavedEmail.includes("adityajadhav") ||
          savedStudent.email === "student@operatingmedia.com";

        return {
          ...defaultData,
          ...parsed,
          moduleOrder:
            Array.isArray(parsed.moduleOrder) && parsed.moduleOrder.length > 0
              ? parsed.moduleOrder
              : defaultData.moduleOrder,
          // Prioritize dynamic backend profile photo & contact details
          student: {
            ...defaultData.student,
            ...savedStudent,
            name: isDefaultStudent ? defaultData.student.name : (savedStudent.name || defaultData.student.name),
            email: isDefaultStudent ? defaultData.student.email : (savedStudent.email || defaultData.student.email),
            phone: isDefaultStudent ? defaultData.student.phone : (savedStudent.phone || defaultData.student.phone),
            location: isDefaultStudent ? defaultData.student.location : (savedStudent.location || defaultData.student.location),
            avatarUrl: defaultData.student.avatarUrl || savedStudent.avatarUrl,
          },
          modules: {
            ...defaultData.modules,
            ...(parsed.modules || {}),
            digitalPlanning:
              parsed.modules?.digitalPlanning?.brandAuditDeck?.[0]?.findings
                ? parsed.modules.digitalPlanning
                : defaultData.modules.digitalPlanning,
            seo:
              parsed.modules?.seo?.auditCategories
                ? parsed.modules.seo
                : defaultData.modules.seo,
            influencerMarketing:
              parsed.modules?.influencerMarketing?.creators
                ? parsed.modules.influencerMarketing
                : defaultData.modules.influencerMarketing,
            aiApp:
              parsed.modules?.aiApp?.systemPromptInstruction
                ? parsed.modules.aiApp
                : defaultData.modules.aiApp,
            performanceMarketing:
              parsed.modules?.performanceMarketing?.funnelArchitecture
                ? parsed.modules.performanceMarketing
                : defaultData.modules.performanceMarketing,
            videoEditing:
              parsed.modules?.videoEditing?.reels
                ? parsed.modules.videoEditing
                : defaultData.modules.videoEditing,
          },
        };
      }
    } catch (e) {
      console.warn("Failed to read saved portfolio:", e);
    }
    return defaultData;
  });

  // 2. Theme State (strictly student-scoped)
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(themeKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return PORTFOLIO_THEMES[0];
  });

  // 3. Modules Visibility State (strictly student-scoped)
  const [moduleVisibility, setModuleVisibility] = useState(() => {
    try {
      const saved = localStorage.getItem(modulesKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      wordpress: true,
      canva: true,
      socialOrganic: true,
      socialMarketing: true,
      googleAds: true,
      seo: true,
      digitalPlanning: true,
      influencerMarketing: true,
      shopify: true,
      videoEditing: true,
      dropshipping: true,
      aiApp: true,
      performanceMarketing: true,
    };
  });

  // Load published shareToken/publicId from authenticated owner endpoint
  useEffect(() => {
    if (!studentScopeId || studentScopeId === "guest") return;
    let active = true;
    fetchMyPortfolioStatus()
      .then((res) => {
        if (!active || !res?.published || !res.publicId) return;
        setPublicId(res.publicId);
        try {
          localStorage.setItem(publicIdKey, res.publicId);
        } catch {}
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [studentScopeId, publicIdKey]);

  // 4. View Mode: "split" | "edit" | "preview"
  const [viewMode, setViewMode] = useState("split");
  const [isPdfExportOpen, setIsPdfExportOpen] = useState(false);

  // Auto-sync backend student profile details dynamically (Profile Photo & Contact Details)
  useEffect(() => {
    const backendAvatar =
      crmProfile?.photo ||
      crmProfile?.avatar ||
      currentUser?.avatar ||
      currentUser?.profilePicture ||
      (typeof localStorage !== "undefined" ? localStorage.getItem("om_lms_student_avatar") : null);

    const studentName =
      crmProfile?.name ||
      crmProfile?.fullName ||
      currentUser?.name ||
      currentUser?.fullName;

    const studentEmail =
      crmProfile?.email ||
      currentUser?.email;

    const studentPhone =
      crmProfile?.phone ||
      crmProfile?.mobile ||
      currentUser?.phone;

    const studentBranch =
      crmProfile?.branch ||
      crmBatch?.branch ||
      currentUser?.branch;

    if (backendAvatar || studentName || studentEmail || studentPhone || studentBranch) {
      setPortfolioData((prev) => {
        let changed = false;
        const updatedStudent = { ...prev.student };

        // 1. Profile photo
        if (backendAvatar && updatedStudent.avatarUrl !== backendAvatar) {
          updatedStudent.avatarUrl = backendAvatar;
          changed = true;
        }

        // 2. Full Name
        const lowerName = (updatedStudent.name || "").toLowerCase();
        if (
          studentName &&
          (lowerName.includes("ram charan") ||
            lowerName.includes("sahil") ||
            lowerName.includes("hasolkar") ||
            lowerName.includes("aditya jadhav") ||
            lowerName.includes("vishal chaurasiya") ||
            lowerName.includes("sakshi") ||
            updatedStudent.name === "Student Candidate" ||
            !updatedStudent.name)
        ) {
          updatedStudent.name = studentName;
          changed = true;
        }

        // 3. Email
        const lowerEmail = (updatedStudent.email || "").toLowerCase();
        if (
          studentEmail &&
          (lowerEmail.includes("ram.charan") ||
            lowerEmail.includes("hasolkar") ||
            lowerEmail.includes("adityajadhav") ||
            updatedStudent.email === "student@operatingmedia.com" ||
            !updatedStudent.email)
        ) {
          updatedStudent.email = studentEmail;
          changed = true;
        }

        // 4. Phone
        if (
          studentPhone &&
          (updatedStudent.phone === "+91 98201 54321" || !updatedStudent.phone)
        ) {
          updatedStudent.phone = studentPhone;
          changed = true;
        }

        // 5. Branch
        if (
          studentBranch &&
          (updatedStudent.location === "Andheri Center, Mumbai" ||
            !updatedStudent.location)
        ) {
          updatedStudent.location = studentBranch;
          changed = true;
        }

        // Account Switch detection: if logged in as a different student with a valid email
        if (studentEmail && updatedStudent.email && studentEmail !== updatedStudent.email) {
          updatedStudent.name = studentName || updatedStudent.name;
          updatedStudent.email = studentEmail;
          updatedStudent.phone = studentPhone || updatedStudent.phone;
          updatedStudent.location = studentBranch || updatedStudent.location;
          if (backendAvatar) updatedStudent.avatarUrl = backendAvatar;
          changed = true;
        }

        if (changed) {
          const updated = {
            ...prev,
            student: updatedStudent,
          };
          try {
            localStorage.setItem(dataKey, JSON.stringify(updated));
          } catch (e) {}
          return updated;
        }
        return prev;
      });
    }
  }, [
    currentUser?.avatar,
    currentUser?.name,
    currentUser?.email,
    currentUser?.phone,
    crmProfile?.photo,
    crmProfile?.avatar,
    crmProfile?.name,
    crmProfile?.email,
    crmProfile?.phone,
    crmProfile?.mobile,
    crmProfile?.branch,
    crmBatch?.branch,
  ]);

  // Save changes strictly to student-scoped localStorage
  const handleDataChange = (updated) => {
    setPortfolioData(updated);
    try {
      localStorage.setItem(dataKey, JSON.stringify(updated));
    } catch (e) {}
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    try {
      localStorage.setItem(themeKey, JSON.stringify(newTheme));
    } catch (e) {}
    showToast(`Portfolio theme updated to "${newTheme.name}"`, "success", "Theme Changed");
  };

  const handleToggleModule = (modId) => {
    setModuleVisibility((prev) => {
      const updated = { ...prev, [modId]: prev[modId] === false ? true : false };
      try {
        localStorage.setItem(modulesKey, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  // Reset to initial profile prefill
  const handleReset = () => {
    if (window.confirm("Reset all portfolio details back to default student LMS template?")) {
      const fresh = createInitialPortfolioData(
        currentUser,
        crmProfile,
        crmBatch,
        crmCertificates
      );
      setPortfolioData(fresh);
      const allVisible = Object.fromEntries(
        (fresh.moduleOrder || []).map((id) => [id, true])
      );
      setModuleVisibility(allVisible);
      setTheme(PORTFOLIO_THEMES[0]);
      try {
        localStorage.setItem(dataKey, JSON.stringify(fresh));
        localStorage.setItem(themeKey, JSON.stringify(PORTFOLIO_THEMES[0]));
        localStorage.setItem(modulesKey, JSON.stringify(allVisible));
      } catch (e) {}
      showToast("Portfolio reset to default student credentials", "info", "Reset Complete");
    }
  };

  const getShareUrl = () => {
    const shareId = publicId || (studentScopeId !== "guest" ? studentScopeId : "");
    return shareId
      ? `${window.location.origin}/portfolio-live?student_id=${encodeURIComponent(shareId)}`
      : `${window.location.origin}/portfolio-live`;
  };

  const handleStartPublishExport = () => {
    const sampleHits = findModulesWithSampleData(portfolioData, moduleVisibility);
    if (sampleHits.length > 0) {
      const listText = sampleHits.map((m) => `• ${m.title}`).join("\n");
      window.alert(
        `Please edit or hide these visible modules that still contain default sample data before publishing:\n\n${listText}`
      );
      showToast(
        `Edit or hide ${sampleHits.length} sample module(s) before publishing.`,
        "warning",
        "Sample Content Detected"
      );
      return;
    }
    setIsPdfExportOpen(true);
  };

  // Export JSON Backup
  const handleExportJSON = () => {
    const jsonStr = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify({ portfolioData, theme, moduleVisibility }, null, 2)
    )}`;
    const dlAnchor = document.createElement("a");
    dlAnchor.setAttribute("href", jsonStr);
    dlAnchor.setAttribute(
      "download",
      `${portfolioData.student.name.toLowerCase().replace(/[^a-z0-9]/g, "_")}_portfolio_backup.json`
    );
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
    showToast("Portfolio JSON data downloaded successfully", "success", "JSON Exported");
  };

  // Export Standalone HTML file
  const handleExportHTML = () => {
    const student = portfolioData.student;
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${student.name} — Digital Marketing Portfolio</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Plus Jakarta Sans', sans-serif; }
  </style>
</head>
<body class="bg-slate-50 text-slate-900 antialiased">
  <div class="py-16 text-white text-center" style="background-color: ${theme.secondary}">
    <h1 class="text-4xl font-black">${student.name}</h1>
    <p class="text-lg font-bold mt-2" style="color: ${theme.primary}">${student.headline}</p>
    <p class="text-sm text-slate-300 max-w-2xl mx-auto mt-2">${student.bio}</p>
  </div>
  <div class="max-w-5xl mx-auto p-8">
    <h2 class="text-2xl font-black mb-6">Key Performance Highlights</h2>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      ${student.highlights
        .map(
          (h) => `
        <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div class="text-xs uppercase font-bold text-slate-400">${h.label}</div>
          <div class="text-2xl font-black mt-1" style="color: ${theme.primary}">${h.value}</div>
          <div class="text-xs text-slate-500 mt-0.5">${h.detail}</div>
        </div>
      `
        )
        .join("")}
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const dlAnchor = document.createElement("a");
    dlAnchor.href = url;
    dlAnchor.download = `${student.name.toLowerCase().replace(/[^a-z0-9]/g, "_")}_portfolio.html`;
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
    URL.revokeObjectURL(url);
    showToast("Standalone HTML portfolio file generated!", "success", "HTML Exported");
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <StudentPageHeader
        icon={Sparkles}
        category="Operating Media Masterclass Curriculum"
        badgeText="Portfolio Studio"
        title="Digital Marketing Portfolio Builder"
        description="Build and customize an interactive 13-module graduation portfolio with personalized color palettes, client case studies, verified metrics, and 1-click HTML export."
        metrics={[
          {
            value: `${Object.values(moduleVisibility).filter((v) => v !== false).length}/13`,
            label: "Modules Active",
            dotColor: "bg-blue-600",
          },
          {
            value: theme.name.split(" ")[0],
            label: "Theme Color",
            dotColor: "bg-amber-500",
          },
          {
            value: "Live Preview",
            label: "Status",
            dotColor: "bg-emerald-500",
          },
          {
            value: "HTML & JSON",
            label: "Exports",
            dotColor: "bg-purple-500",
          },
        ]}
      />

      {/* 2. Top Toolbar: View Mode Switcher & Export Actions */}
      <div className="bg-white dark:bg-[#0b1329] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Left: View Mode Tabs */}
        <div className="flex items-center space-x-1.5 bg-slate-100 dark:bg-slate-900 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setViewMode("split")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
              viewMode === "split"
                ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-cyan-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <Columns size={13} />
            <span>Split View</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("edit")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
              viewMode === "edit"
                ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-cyan-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <Edit3 size={13} />
            <span>Edit Only</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("preview")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer ${
              viewMode === "preview"
                ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-cyan-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <Eye size={13} />
            <span>Preview Only</span>
          </button>
        </div>

        {/* Right: Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleStartPublishExport}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
            title="Download Full Portfolio as 16:9 Presentation PDF & Save to Your Account"
          >
            <Printer size={13} />
            <span>Save / Print Portfolio</span>
          </button>

          <button
            type="button"
            onClick={() => window.open(getShareUrl(), "_blank")}
            className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <ExternalLink size={13} />
            <span>Live Preview in Tab</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const url = getShareUrl();
              navigator.clipboard.writeText(url);
              showToast(
                publicId
                  ? "Published portfolio link copied to clipboard!"
                  : "Portfolio preview link copied. Click Save / Print Portfolio to publish it for mobile & recruiters.",
                "success",
                "Link Copied"
              );
            }}
            className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <Copy size={13} />
            <span>Copy Link</span>
          </button>

          <button
            type="button"
            onClick={handleExportHTML}
            className="px-3 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <FileCode size={13} />
            <span>Export HTML</span>
          </button>

          <button
            type="button"
            onClick={handleExportJSON}
            className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center space-x-1.5 transition-colors cursor-pointer"
          >
            <Download size={13} />
            <span>Backup JSON</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="Reset to Default"
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-white bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* 3. Main Workspace: Split or Full */}
      {viewMode === "split" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Editor */}
          <div className="lg:col-span-5 h-[550px] sm:h-[700px] lg:h-[820px] xl:h-[860px] lg:sticky lg:top-24 overscroll-contain">
            <PortfolioFormEditor
              data={portfolioData}
              onChange={handleDataChange}
              theme={theme}
              onThemeChange={handleThemeChange}
              moduleVisibility={moduleVisibility}
              onToggleModule={handleToggleModule}
              onReset={handleReset}
            />
          </div>

          {/* Right Preview */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm h-[550px] sm:h-[700px] lg:h-[820px] xl:h-[860px] overflow-y-auto overscroll-contain custom-scrollbar">
            <PortfolioPreview
              portfolioData={portfolioData}
              theme={theme}
              moduleVisibility={moduleVisibility}
              onChange={handleDataChange}
              onOpenCustomizer={() => setViewMode("edit")}
              onRequestPdfExport={handleStartPublishExport}
            />
          </div>
        </div>
      )}

      {viewMode === "edit" && (
        <div className="max-w-4xl mx-auto h-[550px] sm:h-[700px] lg:h-[820px] xl:h-[860px]">
          <PortfolioFormEditor
            data={portfolioData}
            onChange={handleDataChange}
            theme={theme}
            onThemeChange={handleThemeChange}
            moduleVisibility={moduleVisibility}
            onToggleModule={handleToggleModule}
            onReset={handleReset}
          />
        </div>
      )}

      <PortfolioPdfExporter
        isOpen={isPdfExportOpen}
        onClose={() => setIsPdfExportOpen(false)}
        portfolioData={portfolioData}
        theme={theme}
        moduleVisibility={moduleVisibility}
        moduleOrder={portfolioData.moduleOrder}
        allowPublish={true}
        onPublished={(res) => {
          if (res?.publicId) {
            setPublicId(res.publicId);
            try {
              localStorage.setItem(publicIdKey, res.publicId);
            } catch {}
            showToast(
              "Portfolio PDF & snapshot saved to your account!",
              "success",
              "Published"
            );
          }
        }}
      />

      {viewMode === "preview" && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-visible shadow-lg">
          <PortfolioPreview
            portfolioData={portfolioData}
            theme={theme}
            moduleVisibility={moduleVisibility}
            onChange={handleDataChange}
            onOpenCustomizer={() => setViewMode("edit")}
            onRequestPdfExport={handleStartPublishExport}
          />
        </div>
      )}
    </div>
  );
};

export default PortfolioBuilderPage;
