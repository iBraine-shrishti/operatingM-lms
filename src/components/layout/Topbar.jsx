import React, { useState, useEffect, useRef } from "react";
import { db } from "../../firebase";
import { ref, onValue, update } from "firebase/database";
import { CRM_BACKEND_API } from "../../services/lmsService";
import { showDesktopNotification } from "../../utils/desktopNotification";
import {
  ChevronRight,
  Search,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Check,
  Shield,
  GraduationCap,
  Sun,
  Moon,
  AlertCircle,
  MessageSquare,
  Sparkles,
  Volume2,
  VolumeX,
  CalendarX,
  Clock,
  AlertTriangle,
} from "lucide-react";
import {
  playNotificationSound,
  isNotificationSoundMuted,
  toggleNotificationSound,
} from "../../utils/notificationSound";
import { useNavigate, NavLink, useLocation } from "react-router-dom";
import logoHorizontalImg from "../../assets/logo-horizontal.png";
import logoHorizontalDarkImg from "../../assets/logo-horizontal-dark.png";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
export const Topbar = ({ onToggleSidebar, onOpenSearch, sidebarCollapsed }) => {
  const { isDark, toggleTheme } = useTheme();

  const navigate = useNavigate();
  const location = useLocation();
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const {
    currentUser,

    role,

    isAdmin,

    isStudent,

    switchRole,

    logout,

    crmProfile,
  } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationsList, setNotificationsList] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [soundMuted, setSoundMuted] = useState(isNotificationSoundMuted());
  const prevUnreadRef = useRef(null);

  // Close dropdowns on route changes
  useEffect(() => {
    setNotifOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  // Click outside to dismiss dropdowns + Escape key support
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setNotifOpen(false);
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const toggleNotifications = () => {
    setNotifOpen((prev) => !prev);
    setDropdownOpen(false);
  };

  const toggleProfile = () => {
    setDropdownOpen((prev) => !prev);
    setNotifOpen(false);
  };

  // Student ID for Firebase channel (never fall back to a hardcoded student ID)
  const cleanSid = String(
    currentUser?.crmAdmissionId ||
      currentUser?.id ||
      currentUser?.admissionNo ||
      currentUser?.student_id ||
      "",
  )
    .replace(/^std-/i, "")
    .trim();

  // Real-time notification listener (dual sync: Backend MySQL + Firebase)
  useEffect(() => {
    if (!cleanSid) {
      setNotificationsList([]);
      setUnreadNotifications(0);
      return;
    }

    let personalNotifs = {};
    let broadcastNotifs = {};
    let backendNotifs = [];

    const updateCombined = () => {
      const mergedMap = {};

      // 1. Add backend notifications first
      backendNotifs.forEach((n) => {
        const idKey = `b_${n.id}`;
        mergedMap[idKey] = { ...n, key: idKey };
      });

      // 2. Add personal real-time notifications from Firebase (broadcasts strictly managed per-student via MySQL)
      Object.entries(personalNotifs).forEach(([k, v]) => {
        mergedMap[k] = { key: k, ...v };
      });

      const list = Object.values(mergedMap).sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      );
      setNotificationsList(list);
      const unread = list.filter((n) => !n.isRead).length;

      // Desktop push notification trigger (WhatsApp Web Style)
      if (prevUnreadRef.current !== null && unread > prevUnreadRef.current) {
        playNotificationSound();
        list.filter((n) => !n.isRead).forEach((notif) => {
          showDesktopNotification({
            id: notif.id || notif.key,
            title: notif.title || (notif.type === "student_notice" ? "📢 Student Notice" : "LMS Notification"),
            body: notif.message || notif.topic || "New notification received.",
            url: notif.link_url || notif.linkUrl || "/dashboard",
            requireInteraction: notif.type === "student_notice" || notif.priority === "urgent",
          });
        });
      } else if (prevUnreadRef.current === null && unread > 0) {
        // Initial load: show recent unread alerts if not seen yet
        list.filter((n) => !n.isRead).slice(0, 2).forEach((notif) => {
          showDesktopNotification({
            id: notif.id || notif.key,
            title: notif.title || (notif.type === "student_notice" ? "📢 Student Notice" : "LMS Notification"),
            body: notif.message || notif.topic || "New notification received.",
            url: notif.link_url || notif.linkUrl || "/dashboard",
            requireInteraction: notif.type === "student_notice" || notif.priority === "urgent",
          });
        });
      }

      prevUnreadRef.current = unread;
      setUnreadNotifications(unread);
    };

    // Live Backend polling (100% resilient across networks and Firebase permissions)
    const fetchBackend = async () => {
      try {
        const res = await fetch(
          `${CRM_BACKEND_API}/lms/notifications/?student_id=${encodeURIComponent(cleanSid)}`,
        );
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.notifications)) {
            backendNotifs = data.notifications;
            updateCombined();
          }
        }
      } catch (err) {
        console.warn("Backend notification fetch warning:", err);
      }
    };

    fetchBackend();
    const interval = setInterval(fetchBackend, 8000);
    const onFocus = () => fetchBackend();
    window.addEventListener("focus", onFocus);

    // Optional Firebase RTDB listeners
    let unsubPersonal = () => {};
    let unsubBroadcast = () => {};
    try {
      unsubPersonal = onValue(
        ref(db, `lms_notifications/${cleanSid}`),
        (snap) => {
          personalNotifs = snap.val() || {};
          updateCombined();
        },
        (err) => {
          // Gracefully suppress permission_denied warning if RTDB rules restrict direct client reads
          if (err?.code === "PERMISSION_DENIED" || err?.message?.toLowerCase().includes("permission_denied")) {
            try { unsubPersonal(); } catch (_) {}
            return;
          }
          console.warn("Firebase personal listener error:", err);
        },
      );

      unsubBroadcast = onValue(
        ref(db, `lms_notifications/all`),
        (snap) => {
          broadcastNotifs = snap.val() || {};
          updateCombined();
        },
        (err) => {
          // Gracefully suppress permission_denied warning if RTDB rules restrict direct client reads
          if (err?.code === "PERMISSION_DENIED" || err?.message?.toLowerCase().includes("permission_denied")) {
            try { unsubBroadcast(); } catch (_) {}
            return;
          }
          console.warn("Firebase broadcast listener error:", err);
        },
      );
    } catch (fbErr) {
      console.warn("Firebase listener setup:", fbErr);
    }

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      unsubPersonal();
      unsubBroadcast();
    };
  }, [cleanSid]);

  // Mark single notification read
  const handleMarkNotificationRead = async (notif) => {
    // 1. Mark in backend
    if (notif.id && cleanSid) {
      try {
        await fetch(`${CRM_BACKEND_API}/lms/notifications/mark-read/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            student_id: cleanSid,
            notification_id: notif.id,
          }),
        });
      } catch (e) {}
    }

    // 2. Mark in Firebase if applicable
    if (cleanSid && notif.key && !notif.key.startsWith("b_")) {
      try {
        await update(ref(db, `lms_notifications/${cleanSid}/${notif.key}`), {
          isRead: true,
        });
      } catch (err) {}
    }

    // Update local state immediately
    setNotificationsList((prev) =>
      prev.map((n) => (n.key === notif.key ? { ...n, isRead: true } : n)),
    );
    setUnreadNotifications((prev) => Math.max(0, prev - 1));

    const targetUrl = notif.linkUrl || notif.link_url;
    if (targetUrl) {
      setNotifOpen(false);
      navigate(targetUrl);
    }
  };

  // Mark all notifications read
  const handleMarkAllRead = async () => {
    if (!cleanSid) return;
    try {
      await fetch(`${CRM_BACKEND_API}/lms/notifications/mark-read/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student_id: cleanSid }),
      });
    } catch (e) {}

    if (cleanSid && notificationsList.length > 0) {
      try {
        const updates = {};
        notificationsList.forEach((n) => {
          if (!n.isRead && n.key && !n.key.startsWith("b_")) {
            updates[`lms_notifications/${cleanSid}/${n.key}/isRead`] = true;
          }
        });
        if (Object.keys(updates).length > 0) {
          await update(ref(db), updates);
        }
      } catch (e) {}
    }

    setNotificationsList((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadNotifications(0);
  };

  const currentAvatar =
    role === "ADMIN"
      ? currentUser?.avatar || null
      : currentUser?.avatar || crmProfile?.photo || crmProfile?.avatar || null;
  return (
    <header className="sticky top-0 z-20 h-16 bg-white dark:bg-[#0b1329] border-b border-slate-200 dark:border-slate-800/90 px-4 md:px-6 flex items-center justify-between shadow-xs transition-colors duration-200 resume-hide-on-print app-topbar print:hidden">
      {/* Left side: Mobile Toggle & Global Search */}
      <div className="flex items-center space-x-3 flex-1 max-w-xl">
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-hidden cursor-pointer md:hidden"
          aria-label="Open Navigation"
          title="Open Navigation"
        >
          <ChevronRight size={20} />
        </button>

        {/* Operating Media Logo shown outside sidebar (on mobile or when sidebar is collapsed) */}
        <NavLink
          to="/dashboard"
          className={`items-center shrink-0 transition-transform duration-200 hover:scale-[1.02] ${
            sidebarCollapsed ? "flex" : "flex md:hidden"
          }`}
          title="Operating Media Dashboard"
        >
          <img
            src={isDark ? logoHorizontalDarkImg : logoHorizontalImg}
            alt="Operating Media"
            className="h-8 sm:h-9 w-auto max-w-[160px] sm:max-w-[200px] object-contain"
          />
        </NavLink>

        {/* Global Search Bar - shown on desktop screens where width permits */}
        <div
          onClick={onOpenSearch}
          className="relative w-full max-w-md hidden lg:flex items-center cursor-pointer group"
        >
          <Search
            size={17}
            className="absolute left-3.5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-cyan-400 transition-colors"
          />
          <input
            type="text"
            readOnly
            placeholder="Search courses, exams, assignments, quizzes..."
            className="w-full bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl pl-10 pr-14 py-2 text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 cursor-pointer focus:outline-hidden transition-all shadow-xs"
          />
          <kbd className="absolute right-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-300 font-sans text-xs px-2 py-0.5 rounded-md shadow-2xs font-semibold">
            ⌘ K
          </kbd>
        </div>
      </div>

      {/* Right Side: Role Toggle, Notifications & User Profile */}
      <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
        {/* Mobile/Tablet Search Button */}
        <button
          onClick={onOpenSearch}
          className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          aria-label="Open Search"
        >
          <Search size={19} />
        </button>

        {/* Notifications Dropdown Container */}
        <div ref={notifRef} className="relative">
          <button
            onClick={toggleNotifications}
            className={`relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-hidden cursor-pointer ${
              notifOpen
                ? "bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-cyan-400"
                : ""
            }`}
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell size={20} />
            {unreadNotifications > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-extrabold flex items-center justify-center rounded-full border-2 border-white dark:border-slate-900 shadow-xs">
                {unreadNotifications}
              </span>
            )}
          </button>

          <div
            className={`absolute right-0 mt-2 w-80 bg-white dark:bg-[#0f172a] rounded-xl shadow-2xl border border-slate-200/80 dark:border-slate-800 py-3 z-50 transition-all duration-200 ease-out origin-top-right transform ${
              notifOpen
                ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
                : "opacity-0 scale-95 -translate-y-1 pointer-events-none"
            }`}
          >
            <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>Notifications</span>
                  {unreadNotifications > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 text-[10px] font-extrabold">
                      {unreadNotifications} new
                    </span>
                  )}
                </h4>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const next = toggleNotificationSound();
                    setSoundMuted(next);
                  }}
                  title={
                    soundMuted
                      ? "Notification sound is muted (Click to enable & test sound)"
                      : "Notification sound is active (Click to test/mute)"
                  }
                  className="p-1 rounded-md text-slate-400 hover:text-blue-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
                >
                  {soundMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                </button>
              </div>
              {unreadNotifications > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-xs text-blue-600 dark:text-cyan-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Check size={12} /> Mark all read
                </button>
              )}
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/60 max-h-80 overflow-y-auto">
              {notificationsList.length === 0 ? (
                <div className="py-8 text-center text-slate-400 dark:text-slate-500 space-y-1">
                  <Bell size={24} className="mx-auto opacity-40 mb-1" />
                  <p className="text-xs font-semibold">
                    No notifications right now
                  </p>
                  <p className="text-[10px]">You're all caught up!</p>
                </div>
              ) : (
                notificationsList.map((notif) => {
                  const isApproval = notif.type === "forum_approval";
                  const isRejection = notif.type === "forum_rejection";
                  const isNotice = notif.type === "student_notice";
                  const noticeData = notif.data || {};
                  const isUrgent = noticeData.priority === "urgent";
                  const isImportant = noticeData.priority === "important";

                  return (
                    <div
                      key={notif.key || notif.id}
                      onClick={() => handleMarkNotificationRead(notif)}
                      className={`px-4 py-3 transition-colors flex space-x-3 items-start cursor-pointer ${
                        !notif.isRead
                          ? isUrgent
                            ? "bg-rose-50/60 dark:bg-rose-950/40 hover:bg-rose-50 dark:hover:bg-rose-950/60"
                            : "bg-blue-50/50 dark:bg-blue-950/30 hover:bg-blue-50 dark:hover:bg-blue-950/50"
                          : "hover:bg-slate-50 dark:hover:bg-slate-850"
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                          isApproval
                            ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400"
                            : isRejection
                            ? "bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400"
                            : isNotice
                            ? isUrgent
                              ? "bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 animate-pulse"
                              : isImportant
                              ? "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400"
                              : "bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400"
                            : "bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400"
                        }`}
                      >
                        {isApproval ? (
                          <Sparkles size={14} />
                        ) : isRejection ? (
                          <AlertCircle size={14} />
                        ) : isNotice ? (
                          isUrgent ? (
                            <CalendarX size={14} />
                          ) : isImportant ? (
                            <Clock size={14} />
                          ) : (
                            <Bell size={14} />
                          )
                        ) : (
                          <MessageSquare size={14} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                          {isNotice && noticeData.category && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              {noticeData.category}
                            </span>
                          )}
                          {isUrgent && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-rose-600 text-white">
                              URGENT
                            </span>
                          )}
                          <p
                            className={`text-xs leading-snug ${
                              !notif.isRead
                                ? "font-bold text-slate-900 dark:text-white"
                                : "font-medium text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {notif.title || "Notification"}
                          </p>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                          {notif.message}
                        </p>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-1">
                          {notif.createdAt
                            ? isNaN(new Date(notif.createdAt).getTime())
                              ? notif.createdAt
                              : new Date(notif.createdAt).toLocaleTimeString(
                                  [],
                                  { hour: "2-digit", minute: "2-digit" },
                                )
                            : "Just now"}
                        </span>
                      </div>
                      {!notif.isRead && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1.5" />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Dark / Light Theme Toggle Button */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-amber-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          title={isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
          aria-label={isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
        >
          {isDark ? (
            <Moon size={20} className="text-amber-400 fill-amber-400/20" />
          ) : (
            <Sun size={20} className="text-amber-500" />
          )}
        </button>

        {/* User Profile Menu */}
        <div ref={profileRef} className="relative">
          <button
            onClick={toggleProfile}
            className={`flex items-center space-x-2 sm:space-x-2.5 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-hidden cursor-pointer ${
              dropdownOpen
                ? "ring-2 ring-blue-500/30 dark:ring-cyan-500/30 bg-slate-100 dark:bg-slate-800"
                : ""
            }`}
            aria-label="User Profile Menu"
            aria-expanded={dropdownOpen}
          >
            {currentAvatar ? (
              <img
                src={currentAvatar}
                alt={currentUser?.name || "User"}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  if (e.currentTarget.nextElementSibling) {
                    e.currentTarget.nextElementSibling.style.display = "flex";
                  }
                }}
                className="w-9 h-9 sm:w-9.5 sm:h-9.5 rounded-full object-cover ring-2 ring-slate-200/90 dark:ring-slate-700 shadow-2xs shrink-0"
              />
            ) : null}
            <div
              className={`w-9 h-9 sm:w-9.5 sm:h-9.5 rounded-full bg-blue-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold text-xs ring-2 ring-slate-200/90 dark:ring-slate-700 shadow-2xs shrink-0 items-center justify-center ${currentAvatar ? "hidden" : "flex"}`}
            >
              {currentUser?.name ? (
                currentUser.name
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()
              ) : (
                <User size={16} />
              )}
            </div>
            <div className="text-left hidden xl:block pr-1">
              <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                {currentUser.name}
              </div>
              <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                {currentUser.role || "STUDENT"}
              </div>
            </div>
            <ChevronDown
              size={14}
              className={`text-slate-400 hidden xl:block mr-0.5 transition-transform duration-200 ${
                dropdownOpen
                  ? "rotate-180 text-blue-600 dark:text-cyan-400"
                  : ""
              }`}
            />
          </button>

          <div
            className={`absolute right-0 mt-2 w-64 bg-white dark:bg-[#0f172a] rounded-xl shadow-2xl border border-slate-200/90 dark:border-slate-800 py-2 z-50 transition-all duration-200 ease-out origin-top-right transform ${
              dropdownOpen
                ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
                : "opacity-0 scale-95 -translate-y-1 pointer-events-none"
            }`}
          >
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center space-x-3">
              {currentAvatar ? (
                <img
                  src={currentAvatar}
                  alt={currentUser?.name || "User"}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    if (e.currentTarget.nextElementSibling) {
                      e.currentTarget.nextElementSibling.style.display = "flex";
                    }
                  }}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-200 dark:ring-slate-700 shrink-0"
                />
              ) : null}
              <div
                className={`w-10 h-10 rounded-full bg-blue-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold text-xs ring-2 ring-slate-200 dark:ring-slate-700 shrink-0 items-center justify-center ${currentAvatar ? "hidden" : "flex"}`}
              >
                {currentUser?.name ? (
                  currentUser.name
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()
                ) : (
                  <User size={18} />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {currentUser.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-normal truncate">
                  {currentUser.email}
                </p>
                <span className="mt-1 inline-flex items-center space-x-1 text-[10.5px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                  {isAdmin ? (
                    <Shield
                      size={11}
                      className="text-slate-600 dark:text-slate-400"
                    />
                  ) : (
                    <GraduationCap
                      size={11}
                      className="text-teal-700 dark:text-teal-400"
                    />
                  )}
                  <span>{isAdmin ? "Administrator" : "Enrolled Student"}</span>
                </span>
              </div>
            </div>

            <div className="py-1">
              <button
                onClick={() => {
                  setDropdownOpen(false);
                  navigate("/profile");
                }}
                className="w-full px-4 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-white flex items-center space-x-2.5"
              >
                <User size={15} className="text-slate-400" />
                <span>My Profile</span>
              </button>

              {isAdmin && (
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate("/manage-reports");
                  }}
                  className="w-full px-4 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-white flex items-center space-x-2.5"
                >
                  <Settings size={15} className="text-slate-400" />
                  <span>System Settings</span>
                </button>
              )}

              {isStudent && (
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate("/enrolled-courses");
                  }}
                  className="w-full px-4 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-white flex items-center space-x-2.5"
                >
                  <GraduationCap size={15} className="text-slate-400" />
                  <span>My Courses</span>
                </button>
              )}
            </div>

            <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  setDropdownOpen(false);
                  logout();
                  navigate("/login");
                }}
                className="w-full px-4 py-2 text-left text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-white flex items-center space-x-2.5"
              >
                <LogOut size={15} className="text-slate-400" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
