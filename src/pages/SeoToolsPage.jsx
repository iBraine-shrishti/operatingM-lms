import React from "react";
import { useSearchParams } from "react-router-dom";
import { StudentPageHeader } from "../components/student/StudentPageHeader";
import { CaseConverterTool } from "../components/seo-tools/CaseConverterTool";
import { ImageToPdfTool } from "../components/seo-tools/ImageToPdfTool";
import { MetaLengthCheckerTool } from "../components/seo-tools/MetaLengthCheckerTool";
import { TodoListTool } from "../components/seo-tools/TodoListTool";
import { RobotsTxtGeneratorTool } from "../components/seo-tools/RobotsTxtGeneratorTool";
import { MetaTagsGeneratorTool } from "../components/seo-tools/MetaTagsGeneratorTool";
import { SitemapCreatorTool } from "../components/seo-tools/SitemapCreatorTool";
import { ImageCompressorTool } from "../components/seo-tools/ImageCompressorTool";
import { ImageConverterTool } from "../components/seo-tools/ImageConverterTool";
import { WebsiteSpeedCheckerTool } from "../components/seo-tools/WebsiteSpeedCheckerTool";
import { MobileFriendlinessTool } from "../components/seo-tools/MobileFriendlinessTool";
import { KeywordResearchTool } from "../components/seo-tools/KeywordResearchTool";
import { WebsiteTrafficCheckerTool } from "../components/seo-tools/WebsiteTrafficCheckerTool";
import { DomainAuthorityTool } from "../components/seo-tools/DomainAuthorityTool";
import {
  Wrench,
  Type,
  FileText,
  Search,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ExternalLink,
  CheckSquare,
  Bot,
  Code2,
  Network,
  Minimize2,
  RefreshCw,
  Gauge,
  Smartphone,
  TrendingUp,
  KeyRound,
  ShieldCheck,
} from "lucide-react";

export const SeoToolsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeToolId = searchParams.get("tool");

  const tools = [
    {
      id: "todo-list",
      title: "To-Do List & Daily Task Manager",
      shortName: "Task Manager",
      badge: "Productivity",
      description:
        "Organize daily study goals, assignments, and SEO tasks with priorities, categories, and due dates.",
      iconBg: "bg-blue-500/10 text-blue-600 border-blue-500/20",
      accentBg: "bg-blue-600",
      icon: CheckSquare,
      features: ["Priority & Category Tags", "Due Date Tracking", "Auto-Synced Web & Mobile"],
      component: <TodoListTool />,
    },
    {
      id: "case-converter",
      title: "Case Converter Tool",
      shortName: "Case Converter",
      badge: "Text Utility",
      description:
        "Transform text case, remove duplicate lines, sort alphabetically, and extract emails & URLs with one click.",
      iconBg: "bg-amber-500/10 text-[#f58220] border-amber-500/20",
      accentBg: "bg-[#f58220]",
      icon: Type,
      features: ["Uppercase / Lowercase / Title Case", "Remove Duplicates & Blank Lines", "Extract Valid Emails & URLs"],
      component: <CaseConverterTool />,
    },
    {
      id: "image-to-pdf",
      title: "Image to PDF Converter",
      shortName: "Image to PDF",
      badge: "Document Tool",
      description:
        "Convert multiple JPG, PNG, and WEBP images into an organized, presentation-ready multi-page PDF document.",
      iconBg: "bg-rose-500/10 text-rose-600 border-rose-500/20",
      accentBg: "bg-rose-600",
      icon: FileText,
      features: ["A4 & Letter Page Sizes", "Portrait & Landscape Modes", "100% In-Browser Private Conversion"],
      component: <ImageToPdfTool />,
    },
    {
      id: "meta-length-checker",
      title: "Meta Title & Description Length Checker",
      shortName: "Meta Checker",
      badge: "SEO Validator",
      description:
        "Check character counts of meta titles and descriptions against Google search display limits with live SERP preview.",
      iconBg: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
      accentBg: "bg-emerald-600",
      icon: Search,
      features: ["Live Google SERP Snippet Preview", "Optimal Character Warnings", "Instant HTML Meta Tag Export"],
      component: <MetaLengthCheckerTool />,
    },
    {
      id: "robots-txt-creator",
      title: "Robots.txt Creator",
      shortName: "Robots.txt",
      badge: "Technical SEO",
      description:
        "Generate valid robots.txt directives for search engine crawlers with presets and instant file download.",
      iconBg: "bg-purple-500/10 text-purple-600 border-purple-500/20",
      accentBg: "bg-purple-600",
      icon: Bot,
      features: ["Allow / Disallow Rules", "WordPress & Block Presets", "One-Click .txt Download"],
      component: <RobotsTxtGeneratorTool />,
    },
    {
      id: "meta-tags-generator",
      title: "Meta Tags Generator",
      shortName: "Meta Tags",
      badge: "On-Page SEO",
      description:
        "Create complete SEO, Open Graph, and Twitter Card meta tags with a live Google SERP snippet preview.",
      iconBg: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20",
      accentBg: "bg-cyan-600",
      icon: Code2,
      features: ["Open Graph & Twitter Cards", "Canonical & Robots Tags", "Copyable HTML Output"],
      component: <MetaTagsGeneratorTool />,
    },
    {
      id: "sitemap-creator",
      title: "XML Sitemap Creator",
      shortName: "Sitemap XML",
      badge: "Technical SEO",
      description:
        "Build a clean, standards-compliant sitemap.xml file from your website URLs with frequency and priority.",
      iconBg: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
      accentBg: "bg-indigo-600",
      icon: Network,
      features: ["Bulk URL Input", "Changefreq & Priority", "Downloadable sitemap.xml"],
      component: <SitemapCreatorTool />,
    },
    {
      id: "image-compressor",
      title: "Image Compressor",
      shortName: "Compressor",
      badge: "Media Utility",
      description:
        "Reduce JPG, PNG, and WEBP image file sizes in your browser with adjustable quality and max width.",
      iconBg: "bg-teal-500/10 text-teal-600 border-teal-500/20",
      accentBg: "bg-teal-600",
      icon: Minimize2,
      features: ["Quality Slider (10–100%)", "Before & After Size Stats", "100% In-Browser Compression"],
      component: <ImageCompressorTool />,
    },
    {
      id: "image-converter",
      title: "Image Converter",
      shortName: "Converter",
      badge: "Media Utility",
      description:
        "Convert images between PNG, JPG, and WEBP formats instantly with zero server uploads.",
      iconBg: "bg-orange-500/10 text-orange-600 border-orange-500/20",
      accentBg: "bg-orange-600",
      icon: RefreshCw,
      features: ["PNG / JPG / WEBP", "Instant Client-Side Conversion", "One-Click Download"],
      component: <ImageConverterTool />,
    },
    {
      id: "website-speed-checker",
      title: "Website Speed Checker",
      shortName: "Speed Checker",
      badge: "Performance",
      description:
        "Analyze desktop and mobile page speed, Core Web Vitals, and Lighthouse scores using Google PageSpeed Insights.",
      iconBg: "bg-sky-500/10 text-sky-600 border-sky-500/20",
      accentBg: "bg-sky-600",
      icon: Gauge,
      features: ["Core Web Vitals (LCP, CLS, FCP)", "Mobile & Desktop Modes", "Google Lighthouse Scores"],
      component: <WebsiteSpeedCheckerTool />,
    },
    {
      id: "mobile-friendliness-test",
      title: "Website Mobile Friendliness Test",
      shortName: "Mobile Test",
      badge: "Mobile SEO",
      description:
        "Test if a webpage is mobile-friendly by checking viewport setup, font legibility, tap targets, and mobile SEO.",
      iconBg: "bg-lime-500/10 text-lime-600 border-lime-500/20",
      accentBg: "bg-lime-600",
      icon: Smartphone,
      features: ["Viewport & Tap Target Audit", "Mobile Perf & SEO Score", "Google PageSpeed Powered"],
      component: <MobileFriendlinessTool />,
    },
    {
      id: "keyword-research",
      title: "Keyword Research Tool",
      shortName: "Keyword Research",
      badge: "Keyword SEO",
      description:
        "Discover real-time Google Autocomplete keyword ideas and long-tail variations with one-click CSV export.",
      iconBg: "bg-fuchsia-500/10 text-fuchsia-600 border-fuchsia-500/20",
      accentBg: "bg-fuchsia-600",
      icon: KeyRound,
      features: ["Live Google Autocomplete", "Long-Tail Variations", "Copy All & CSV Export"],
      component: <KeywordResearchTool />,
    },
    {
      id: "website-traffic-checker",
      title: "Website Traffic Checker",
      shortName: "Traffic Checker",
      badge: "Domain Analytics",
      description:
        "Analyze estimated monthly visits, bounce rate, traffic channels, and top countries for any domain.",
      iconBg: "bg-violet-500/10 text-violet-600 border-violet-500/20",
      accentBg: "bg-violet-600",
      icon: TrendingUp,
      features: ["Monthly Visits & Engagement", "Traffic Channels Breakdown", "Top Countries Share"],
      component: <WebsiteTrafficCheckerTool />,
    },
    {
      id: "domain-authority-checker",
      title: "Domain Authority & PageRank Checker",
      shortName: "Domain Authority",
      badge: "Authority SEO",
      description:
        "Check Open PageRank (0–10) and Global Domain Rank for up to 10 domains simultaneously.",
      iconBg: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
      accentBg: "bg-emerald-600",
      icon: ShieldCheck,
      features: ["Open PageRank (0–10)", "Bulk Check (Up to 10 Domains)", "Global Domain Rank"],
      component: <DomainAuthorityTool />,
    },
  ];

  const TOOL_ID_ALIASES = {
    "robots-txt-generator": "robots-txt-creator",
    "mobile-friendliness": "mobile-friendliness-test",
    "domain-authority": "domain-authority-checker",
  };
  const resolvedToolId = TOOL_ID_ALIASES[activeToolId] || activeToolId;
  const activeTool = tools.find((t) => t.id === resolvedToolId);

  const handleOpenTool = (toolId) => {
    setSearchParams({ tool: toolId });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackToTools = () => {
    setSearchParams({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="w-full space-y-4">
      {/* 1. TOP HEADER */}
      {!activeTool ? (
        /* Full Header when on Catalog Hub */
        <StudentPageHeader
          icon={Wrench}
          category="DIGITAL MARKETING SUITE"
          badgeText="14 Tools Available"
          title="SEO & Utility Tools"
          description="Professional utilities built for Operating Media digital marketing students. Format text cases, compress & convert images, manage daily tasks, and run live SEO & speed audits."
          metrics={[
            {
              value: "14 Tools",
              label: "Productivity",
              dotColor: "bg-blue-600",
            },
            {
              value: "100% Private",
              label: "Client-Side Processing",
              dotColor: "bg-emerald-500",
            },
            {
              value: "Live Google SERP",
              label: "Real-time Snippet",
              dotColor: "bg-purple-600",
            },
          ]}
        />
      ) : (
        /* Slim, Compact Header Bar when inside an Active Tool (Brings tool immediately above the fold) */
        <div className="flex items-center justify-between bg-white dark:bg-[#0b1329] px-4 py-2.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center gap-2.5 text-xs">
            <button
              type="button"
              onClick={handleBackToTools}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-[#003873] hover:text-white text-slate-700 dark:text-slate-200 font-bold transition-all cursor-pointer shadow-2xs"
            >
              <ArrowLeft size={13} />
              <span>All Tools</span>
            </button>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <span className="font-extrabold text-slate-900 dark:text-slate-100 sm:text-sm">
              {activeTool.title}
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-[#f58220] text-[11px] font-bold border border-amber-200/60 dark:border-amber-800/40">
            <Sparkles size={11} />
            <span>{activeTool.badge}</span>
          </div>
        </div>
      )}

      {/* 2. MAIN CONTENT AREA */}
      {activeTool ? (
        /* Active Tool Editor Screen positioned immediately above the fold */
        <div className="w-full animate-in fade-in-50 duration-150">
          {activeTool.component}
        </div>
      ) : (
        /* Cards Catalog Grid (iLovePDF Style Cards) */
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Select an SEO Utility
            </h2>
            <span className="text-xs text-slate-400">
              Click any tool card to launch
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <div
                  key={tool.id}
                  onClick={() => handleOpenTool(tool.id)}
                  className="bg-white dark:bg-[#0b1329] p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs hover:border-[#f58220] hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition-transform group-hover:scale-105 ${tool.iconBg}`}>
                        <Icon size={24} />
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {tool.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-[#f58220] transition-colors flex items-center gap-1.5">
                        <span>{tool.title}</span>
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                        {tool.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-1">
                      {tool.features.map((feat, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                          <span className="w-1 h-1 rounded-full bg-[#f58220]" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-[#003873] dark:text-sky-400 group-hover:text-[#f58220] transition-colors">
                    <span>Open Tool</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SeoToolsPage;
