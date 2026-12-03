import React, { useState, useEffect } from "react";
import { lmsService, CRM_BACKEND_API } from "../../services/lmsService";
import { crmService } from "../../services/crmService";
import { checkStudentCourseAccess } from "../profile/profileUtils";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import logoImg from "../../assets/logo.png";
import logoHorizontalImg from "../../assets/logo-horizontal.png";
import logoHorizontalDarkImg from "../../assets/logo-horizontal-dark.png";
import logoMarkImg from "../../assets/logo-mark.png";
import {
  LayoutDashboard,
  BookOpen,
  Activity,
  User,
  GraduationCap,
  Award,
  Trophy,
  CheckSquare,
  FileText,
  BookCheck,
  Layers,
  ClipboardList,
  FolderCheck,
  Users,
  HelpCircle,
  MessageCircle,
  BarChart3,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Calendar,
  MessagesSquare,
  Briefcase,
  Sparkles,
  Wrench,
} from "lucide-react";

export const Sidebar = ({ collapsed, onToggleCollapse, onCloseMobile }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isStudent, logout, enrolledCoursesCount, assignmentsCount, crmProfile, crmAttendance, crmBatch, currentUser, assignedCourseIds } = useAuth();
  const { isDark } = useTheme();
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    if (collapsed) {
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    if (collapsed) {
      setIsHovered(false);
    }
  };

  useEffect(() => {
    if (!collapsed) {
      setIsHovered(false);
    }
  }, [collapsed]);

  const isExpanded = !collapsed || isHovered;

  const [liveCoursesCount, setLiveCoursesCount] = useState(() => {
    try {
      const studentId = crmService.getSelectedStudentId() || crmProfile?.id || currentUser?.crmAdmissionId;
      if (studentId) {
        const raw = localStorage.getItem(`om_lms_v12_perms_${studentId}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const granted = parsed.filter((p) => p.hasAccess);
            if (granted.length > 0) return granted.length;
          }
        }
      }
      if (typeof enrolledCoursesCount === "number" && enrolledCoursesCount > 0) {
        return enrolledCoursesCount;
      }
      if (Array.isArray(assignedCourseIds) && assignedCourseIds.length > 0) {
        return assignedCourseIds.length;
      }
    } catch {}
    return enrolledCoursesCount ?? 0;
  });

  const [liveAssignmentsCount, setLiveAssignmentsCount] = useState(assignmentsCount ?? 0);
  const [liveQuizzesCount, setLiveQuizzesCount] = useState(0);
  const [hasJobAccess, setHasJobAccess] = useState(() => {
    try {
      const studentId = crmProfile?.id || currentUser?.crmAdmissionId || crmService.getSelectedStudentId() || "";
      const cleanId = String(studentId).replace("std-", "").replace("OMC-", "").replace(/^0+/, "");
      const studentAdmissionNo = crmProfile?.admission_no || currentUser?.admissionNo || "";

      const keysToCheck = [
        studentId ? `om_lms_student_jobs_${studentId}` : null,
        cleanId ? `om_lms_student_jobs_${cleanId}` : null,
        cleanId ? `om_lms_student_jobs_std-${cleanId}` : null,
        studentAdmissionNo ? `om_lms_student_jobs_${studentAdmissionNo}` : null,
      ].filter(Boolean);

      for (const k of keysToCheck) {
        const cached = localStorage.getItem(k);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return true;
        }
      }

      const rawMap = localStorage.getItem("om_crm_student_job_access_map");
      if (rawMap) {
        const map = JSON.parse(rawMap);
        if (studentId && Array.isArray(map[studentId]) && map[studentId].length > 0) return true;
        if (cleanId && Array.isArray(map[cleanId]) && map[cleanId].length > 0) return true;
        if (studentAdmissionNo && Array.isArray(map[studentAdmissionNo]) && map[studentAdmissionNo].length > 0) return true;
      }

      const rawApps = localStorage.getItem("om_crm_student_job_applications");
      if (rawApps) {
        const apps = JSON.parse(rawApps);
        if (apps.some((a) => a.studentAdmissionNo === studentAdmissionNo || a.studentId === studentId || a.studentEmail === currentUser?.email)) {
          return true;
        }
      }
      return false;
    } catch {
      return false;
    }
  });
  const [liveJobsCount, setLiveJobsCount] = useState(0);
  const [liveExamsCount, setLiveExamsCount] = useState(() => {
    try {
      const cached = localStorage.getItem("om_lms_student_exams_cache");
      return cached ? JSON.parse(cached).length : 0;
    } catch {
      return 0;
    }
  });
  const [liveActivitiesCount, setLiveActivitiesCount] = useState(() => {
    try {
      const studentId = crmService.getSelectedStudentId() || crmProfile?.id || currentUser?.crmAdmissionId;
      const acts = lmsService.getStudentActivities({
        studentId,
        currentUser,
        crmProfile,
        crmAttendance,
        crmBatch,
      });
      return Array.isArray(acts) ? acts.length : 0;
    } catch {
      return 0;
    }
  });
  const [liveNotesCount, setLiveNotesCount] = useState(() => {
    try {
      const studentId =
        crmService.getSelectedStudentId() ||
        crmProfile?.id ||
        currentUser?.crmAdmissionId ||
        null;
      if (!studentId) return 0;
      const notes = lmsService.getNotes(studentId);
      return Array.isArray(notes) ? notes.length : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    if (typeof enrolledCoursesCount === "number" && enrolledCoursesCount > 0) {
      setLiveCoursesCount(enrolledCoursesCount);
    } else if (Array.isArray(assignedCourseIds) && assignedCourseIds.length > 0) {
      setLiveCoursesCount(assignedCourseIds.length);
    }
  }, [enrolledCoursesCount, assignedCourseIds]);

  useEffect(() => {
    let isMounted = true;
    const studentId = crmService.getSelectedStudentId() || crmProfile?.id || currentUser?.crmAdmissionId;

    if (studentId) {
      lmsService
        .fetchStudentCoursePermissions(studentId)
        .then((perms) => {
          if (isMounted && Array.isArray(perms)) {
            const accessStatus = checkStudentCourseAccess(crmProfile, currentUser);
            if (accessStatus.isVideoExpired || accessStatus.videoDaysLeft <= 0) {
              setLiveCoursesCount(0);
            } else {
              const granted = perms.filter((p) => p.hasAccess);
              setLiveCoursesCount(granted.length);
            }
          }
        })
        .catch(() => {});
    }

    const handleCoursesUpdated = (e) => {
      if (isMounted) {
        if (typeof e.detail === "number") {
          setLiveCoursesCount(e.detail);
        } else if (Array.isArray(e.detail)) {
          setLiveCoursesCount(e.detail.length);
        }
      }
    };

    window.addEventListener("om_lms_courses_updated", handleCoursesUpdated);
    window.addEventListener("storage", () => {
      if (!isMounted) return;
      try {
        const sid = crmService.getSelectedStudentId() || crmProfile?.id || currentUser?.crmAdmissionId;
        if (sid) {
          const raw = localStorage.getItem(`om_lms_v12_perms_${sid}`);
          if (raw) {
            const p = JSON.parse(raw);
            if (Array.isArray(p)) {
              setLiveCoursesCount(p.filter((x) => x.hasAccess).length);
            }
          }
        }
      } catch {}
    });

    return () => {
      isMounted = false;
      window.removeEventListener("om_lms_courses_updated", handleCoursesUpdated);
    };
  }, [crmProfile?.id, currentUser?.crmAdmissionId]);

  useEffect(() => {
    if (typeof assignmentsCount === "number") {
      setLiveAssignmentsCount(assignmentsCount);
    }
  }, [assignmentsCount]);

  useEffect(() => {
    const studentId = crmService.getSelectedStudentId() || crmProfile?.id || currentUser?.crmAdmissionId;
    if (!studentId) return;

    let isMounted = true;
    lmsService
      .fetchStudentBatchAssignments(studentId)
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          setLiveAssignmentsCount(data.length);
        }
      })
      .catch((err) => {
        console.warn("Could not load assignments count in sidebar:", err);
      });

    return () => {
      isMounted = false;
    };
  }, [location.pathname, crmProfile?.id, currentUser?.crmAdmissionId]);

  useEffect(() => {
    let isMounted = true;
    try {
      const studentUser = JSON.parse(localStorage.getItem("om_lms_student_user") || "{}");
      const cachedProfile = JSON.parse(localStorage.getItem("om_lms_crm_cached_profile") || "{}");
      const studentId = crmService.getSelectedStudentId() || crmProfile?.id || currentUser?.crmAdmissionId || studentUser.id || studentUser.student_id || "";
      const baseApi = CRM_BACKEND_API || "https://crm.dmsoi.org/api";

      fetch(`${baseApi}/lms/student/quizzes/${studentId ? `?student_id=${studentId}` : ""}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (isMounted && data && data.success && Array.isArray(data.quizzes)) {
            setLiveQuizzesCount(data.quizzes.length);
          }
        })
        .catch(() => {
          if (isMounted) {
            const localQ = lmsService.getQuizzes();
            if (Array.isArray(localQ) && localQ.length > 0) {
              setLiveQuizzesCount(localQ.length);
            }
          }
        });
    } catch (e) {
      const localQ = lmsService.getQuizzes();
      if (Array.isArray(localQ) && localQ.length > 0) {
        setLiveQuizzesCount(localQ.length);
      }
    }

    return () => {
      isMounted = false;
    };
  }, [location.pathname, crmProfile?.id, currentUser?.crmAdmissionId]);

  useEffect(() => {
    let isMounted = true;
    const fetchExams = async () => {
      try {
        const studentUser = JSON.parse(localStorage.getItem("om_lms_student_user") || "{}");
        const studentId =
          crmService.getSelectedStudentId() ||
          crmProfile?.id ||
          currentUser?.crmAdmissionId ||
          studentUser.id ||
          studentUser.student_id ||
          "";

        if (!studentId) {
          if (isMounted) setLiveExamsCount(0);
          return;
        }

        const exams = await lmsService.fetchStudentExams(studentId);
        if (isMounted && Array.isArray(exams)) {
          setLiveExamsCount(exams.length);
        }
      } catch (err) {
        console.warn("Could not load exams count in sidebar:", err);
      }
    };

    fetchExams();

    return () => {
      isMounted = false;
    };
  }, [location.pathname, crmProfile?.id, currentUser?.crmAdmissionId]);

  useEffect(() => {
    const updateActivitiesCount = () => {
      try {
        const studentId = crmService.getSelectedStudentId() || crmProfile?.id || currentUser?.crmAdmissionId;
        const acts = lmsService.getStudentActivities({
          studentId,
          currentUser,
          crmProfile,
          crmAttendance,
          crmBatch,
        });
        if (Array.isArray(acts)) {
          setLiveActivitiesCount(acts.length);
        }
      } catch (err) {
        console.warn("Could not calculate activities count in sidebar:", err);
      }
    };

    updateActivitiesCount();
    window.addEventListener("om_lms_activity_updated", updateActivitiesCount);
    window.addEventListener("storage", updateActivitiesCount);
    return () => {
      window.removeEventListener("om_lms_activity_updated", updateActivitiesCount);
      window.removeEventListener("storage", updateActivitiesCount);
    };
  }, [location.pathname, crmProfile?.id, currentUser?.crmAdmissionId, crmAttendance, crmBatch]);

  useEffect(() => {
    const studentId = lmsService.getActiveStudentId(
      crmService.getSelectedStudentId() ||
      crmProfile?.id ||
      currentUser?.crmAdmissionId ||
      currentUser?.id
    );

    const updateNotesFromCache = () => {
      try {
        const notes = lmsService.getNotes(studentId);
        if (Array.isArray(notes)) {
          setLiveNotesCount(notes.length);
        }
      } catch (err) {
        console.warn("Could not calculate notes count in sidebar:", err);
      }
    };

    // Initialize from local cache immediately
    updateNotesFromCache();

    // Fetch once in background from backend
    lmsService.fetchStudentNotes(studentId).then((live) => {
      if (Array.isArray(live)) {
        setLiveNotesCount(live.length);
      }
    });

    window.addEventListener("lms_notes_changed", updateNotesFromCache);
    window.addEventListener("storage", updateNotesFromCache);
    return () => {
      window.removeEventListener("lms_notes_changed", updateNotesFromCache);
      window.removeEventListener("storage", updateNotesFromCache);
    };
  }, [crmProfile?.id, currentUser?.crmAdmissionId]);

  useEffect(() => {
    let isMounted = true;
    const studentId = crmProfile?.id || currentUser?.crmAdmissionId || crmService.getSelectedStudentId() || "";
    const cleanId = String(studentId).replace("std-", "").replace("OMC-", "").replace(/^0+/, "");
    const studentAdmissionNo = crmProfile?.admission_no || currentUser?.admissionNo || "";

    const checkAccess = () => {
      try {
        const keysToCheck = [
          studentId ? `om_lms_student_jobs_${studentId}` : null,
          cleanId ? `om_lms_student_jobs_${cleanId}` : null,
          cleanId ? `om_lms_student_jobs_std-${cleanId}` : null,
          studentAdmissionNo ? `om_lms_student_jobs_${studentAdmissionNo}` : null,
        ].filter(Boolean);

        for (const k of keysToCheck) {
          const cached = localStorage.getItem(k);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (Array.isArray(parsed) && parsed.length > 0) {
              if (isMounted) setHasJobAccess(true);
              return;
            }
          }
        }

        const rawMap = localStorage.getItem("om_crm_student_job_access_map");
        if (rawMap) {
          const map = JSON.parse(rawMap);
          if (
            (studentId && Array.isArray(map[studentId]) && map[studentId].length > 0) ||
            (cleanId && Array.isArray(map[cleanId]) && map[cleanId].length > 0) ||
            (studentAdmissionNo && Array.isArray(map[studentAdmissionNo]) && map[studentAdmissionNo].length > 0)
          ) {
            if (isMounted) setHasJobAccess(true);
            return;
          }
        }

        const rawApps = localStorage.getItem("om_crm_student_job_applications");
        if (rawApps) {
          const apps = JSON.parse(rawApps);
          if (
            apps.some(
              (a) =>
                a.studentAdmissionNo === studentAdmissionNo ||
                a.studentId === studentId ||
                a.studentEmail === currentUser?.email
            )
          ) {
            if (isMounted) setHasJobAccess(true);
            return;
          }
        }

        if (isMounted) setHasJobAccess(false);
      } catch {
        if (isMounted) setHasJobAccess(false);
      }
    };

    checkAccess();

    if (cleanId) {
      lmsService
        .fetchStudentJobAccess(cleanId)
        .then((jobs) => {
          if (isMounted && Array.isArray(jobs) && jobs.length > 0) {
            setHasJobAccess(true);
          }
        })
        .catch(() => {});
    }

    const updateJobsCount = () => {
      const baseApi = CRM_BACKEND_API || "https://crm.dmsoi.org/api";
      fetch(`${baseApi}/lms/jobs/${cleanId ? `?student_id=${encodeURIComponent(cleanId)}` : ""}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!isMounted || !data || !data.success) return;
          const jobsLen = Array.isArray(data.jobs) ? data.jobs.length : 0;
          const appsLen = Array.isArray(data.applications) ? data.applications.length : 0;
          setLiveJobsCount(jobsLen);
          if (jobsLen > 0 || appsLen > 0) {
            setHasJobAccess(true);
          }
        })
        .catch((err) => {
          console.warn("Could not fetch jobs count in sidebar:", err);
        });
    };

    updateJobsCount();

    window.addEventListener("storage", checkAccess);
    window.addEventListener("storage", updateJobsCount);
    window.addEventListener("om_crm_job_access_updated", checkAccess);
    window.addEventListener("om_crm_jobs_changed", checkAccess);
    window.addEventListener("om_crm_jobs_changed", updateJobsCount);

    return () => {
      isMounted = false;
      window.removeEventListener("storage", checkAccess);
      window.removeEventListener("storage", updateJobsCount);
      window.removeEventListener("om_crm_job_access_updated", checkAccess);
      window.removeEventListener("om_crm_jobs_changed", checkAccess);
      window.removeEventListener("om_crm_jobs_changed", updateJobsCount);
    };
  }, [crmProfile?.id, crmProfile?.admission_no, currentUser?.crmAdmissionId, currentUser?.admissionNo]);

  const sections = [
    {
      title: "MAIN",
      items: [
        {
          name: "Dashboard",
          path: "/dashboard",
          icon: LayoutDashboard,
          color: "text-blue-500 dark:text-blue-400",
        },
        { 
          name: "Activity", 
          path: "/activity", 
          icon: Activity, 
          badge: String(liveActivitiesCount ?? 0),
          color: "text-emerald-500 dark:text-emerald-400",
        },
        {
          name: "Profile",
          path: "/profile",
          icon: User,
          color: "text-indigo-500 dark:text-indigo-400",
        },
      ],
    },
    {
      title: "LEARNING",
      items: [
        {
          name: "Enrolled Courses",
          path: "/enrolled-courses",
          icon: GraduationCap,
          badge: String(liveCoursesCount ?? enrolledCoursesCount ?? 0),
          color: "text-sky-500 dark:text-sky-400",
        },
        {
          name: "Exams",
          path: "/exam",
          icon: Award,
          badge: String(liveExamsCount ?? 0),
          color: "text-amber-500 dark:text-amber-400",
        },
        {
          name: "Achievements",
          path: "/achievements",
          icon: Trophy,
          color: "text-amber-500 dark:text-amber-400",
        },
        {
          name: "My Assignments",
          path: "/my-assignments",
          icon: BookCheck,
          badge: String(liveAssignmentsCount ?? 0),
          color: "text-violet-500 dark:text-violet-400",
        },
        {
          name: "My Quizzes",
          path: "/my-quizzes",
          icon: CheckSquare,
          badge: String(liveQuizzesCount ?? 0),
          color: "text-teal-500 dark:text-teal-400",
        },
        {
          name: "Notes",
          path: "/notes",
          icon: FileText,
          badge: String(liveNotesCount ?? 0),
          color: "text-orange-500 dark:text-orange-400",
        },
        {
          name: "Forums",
          path: "/forums",
          icon: MessagesSquare,
          color: "text-rose-500 dark:text-rose-400",
        },
        {
          name: "Schedule",
          path: "/schedule",
          icon: Calendar,
          color: "text-cyan-500 dark:text-cyan-400",
        },
        {
          name: "Grievance & Feedback",
          path: "/grievance",
          icon: HelpCircle,
          color: "text-yellow-600 dark:text-yellow-400",
        },
        {
          name: "Resume Builder",
          path: "/resume-builder",
          icon: FileText,
          color: "text-purple-600 dark:text-purple-400",
        },
        {
          name: "Portfolio Builder",
          path: "/portfolio-builder",
          icon: Sparkles,
          badge: "New",
          color: "text-pink-500 dark:text-pink-400",
        },
        {
          name: "SEO Tools",
          path: "/seo-tools",
          icon: Wrench,
          badge: "New",
          color: "text-blue-600 dark:text-cyan-400",
        },
        ...(hasJobAccess
          ? [
              {
                name: "Placement",
                path: "/placement",
                icon: Briefcase,
                badge: liveJobsCount === 1 ? "1 Job" : `${liveJobsCount} Jobs`,
                color: "text-blue-600 dark:text-cyan-400",
              },
            ]
          : []),
      ],
    },
  ];

  return (
    <aside
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`fixed top-0 left-0 h-screen bg-white dark:bg-[#0b1329] border-r border-slate-200/80 dark:border-slate-800/90 transition-all duration-300 flex flex-col text-slate-800 dark:text-slate-200 ${
        isExpanded ? "w-64" : "w-20"
      } ${
        isHovered && collapsed
          ? "z-50 shadow-2xl ring-1 ring-slate-900/10 dark:ring-white/10"
          : "z-30"
      }`}
    >
      {/* Sidebar Header / Logo */}
      <div className="relative h-18 sm:h-20 flex items-center border-b border-slate-100 dark:border-slate-800/90 shrink-0">
        {/* When expanded: logo shown inside sidebar. When collapsed: logo shown outside in Topbar (guarantees strictly ONE logo) */}
        {isExpanded && (
          <NavLink
            to="/dashboard"
            className="flex items-center w-full h-full px-3.5 sm:px-4 py-2 overflow-hidden group"
            title="Operating Media Dashboard"
          >
            <img
              src={isDark ? logoHorizontalDarkImg : logoHorizontalImg}
              alt="Operating Media"
              className="h-12 sm:h-13 w-auto max-w-[225px] object-contain transition-transform duration-200 group-hover:scale-[1.02]"
            />
          </NavLink>
        )}

        {/* Floating Side Closer / Toggle Button (outside container, on the border boundary) */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="absolute -right-3.5 top-1/2 -translate-y-1/2 z-40 w-7 h-7 rounded-full bg-[#194b81] hover:bg-[#0f345c] dark:bg-[#194b81] dark:hover:bg-[#2563eb] text-white border-2 border-white dark:border-[#0b1329] shadow-md flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110 active:scale-95 focus:outline-hidden"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {!isExpanded ? (
            <ChevronRight size={14} strokeWidth={2.8} className="translate-x-px" />
          ) : (
            <ChevronLeft size={14} strokeWidth={2.8} className="-translate-x-px" />
          )}
        </button>
      </div>

      {/* Nav List */}
      <div className={`flex-1 overflow-y-auto overflow-x-hidden py-5 ${isExpanded ? "px-3" : "px-2"} space-y-6 custom-scrollbar`}>
        {sections.map((section, sIdx) => (
          <div key={sIdx} className="space-y-1">
            {isExpanded && (
              <h3 className="px-3 text-[10px] font-black text-slate-400 dark:text-slate-400 uppercase tracking-widest mb-2">
                {section.title}
              </h3>
            )}
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                location.pathname === item.path ||
                (item.path === "/manage-courses" && location.pathname === "/");
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onCloseMobile}
                  className={({ isActive: isLinkActive }) => {
                    const active =
                      isLinkActive ||
                      (item.path === "/manage-courses" &&
                        location.pathname === "/");
                    return `group relative flex items-center ${
                      !isExpanded
                        ? "justify-center px-2 py-2.5"
                        : "justify-between px-3.5 py-2.5"
                    } rounded-xl font-semibold text-xs sm:text-sm transition-all duration-150 ${
                      active
                        ? "bg-[#eff6ff] text-[#2563eb] dark:bg-blue-600/15 dark:text-cyan-400 dark:border dark:border-blue-500/30 dark:shadow-[0_0_12px_rgba(37,99,235,0.25)] shadow-2xs"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-white"
                    }`;
                  }}
                  title={!isExpanded ? item.name : undefined}
                >
                  <div
                    className={`flex items-center min-w-0 ${!isExpanded ? "justify-center" : "space-x-3"}`}
                  >
                    <Icon
                      size={18}
                      className={`shrink-0 transition-all duration-200 ${item.color || "text-blue-500 dark:text-blue-400"} ${
                        isActive
                          ? "opacity-100 scale-105"
                          : "opacity-85 group-hover:opacity-100 group-hover:scale-110"
                      }`}
                    />
                    {isExpanded && (
                      <span className="truncate whitespace-nowrap">{item.name}</span>
                    )}
                  </div>

                  {isExpanded && item.badge && (
                    <span
                      className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full ${
                        isActive
                          ? "bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-cyan-300 border border-transparent dark:border-blue-500/30"
                          : "bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-300 border border-blue-100/60 dark:border-blue-900/60"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}


                </NavLink>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer / Sign Out (matching DASHBOARD.png) */}
      <div className={`border-t border-slate-100 dark:border-slate-800/90 shrink-0 ${!isExpanded ? "p-2" : "p-3"}`}>
        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className={`w-full flex items-center ${
            !isExpanded ? "justify-center px-2 py-2.5" : "space-x-3 px-3.5 py-2.5"
          } rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer`}
          title={!isExpanded ? "Sign Out" : undefined}

        >
          <LogOut
            size={18}
            className="text-rose-500 dark:text-rose-400 opacity-85 group-hover:opacity-100 group-hover:scale-110 transition-all duration-200 shrink-0"
          />
          {isExpanded && (
            <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">Sign Out</span>
          )}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
