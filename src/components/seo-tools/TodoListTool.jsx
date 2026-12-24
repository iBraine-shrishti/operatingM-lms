import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  CheckSquare,
  Plus,
  Trash2,
  Calendar,
  Flag,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { lmsService } from "../../services/lmsService";

const BASE_STORAGE_KEY = "om_lms_todo_tasks_v1";

const PRIORITIES = {
  high: { label: "High", badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20" },
  medium: { label: "Medium", badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20" },
  low: { label: "Low", badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20" },
};

export const TodoListTool = () => {
  const { currentUser, crmProfile } = useAuth();
  const studentId = String(
    crmProfile?.id || currentUser?.crmAdmissionId || currentUser?.id || ""
  ).trim();
  const storageKey = studentId ? `${BASE_STORAGE_KEY}_${studentId}` : BASE_STORAGE_KEY;
  const today = new Date().toISOString().split("T")[0];
  const dbIdRef = useRef(null);

  const [tasks, setTasks] = useState(() => {
    try {
      const saved =
        localStorage.getItem(storageKey) || localStorage.getItem(BASE_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Study");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState(today);
  const [error, setError] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);

  const saveLocal = useCallback(
    (next) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch (e) {
        console.warn("Could not save tasks:", e);
      }
    },
    [storageKey]
  );

  const syncFromServer = useCallback(async () => {
    if (!studentId) return;
    setIsSyncing(true);
    try {
      const remote = await lmsService.fetchStudentTodos(studentId);
      if (remote) {
        if (remote.dbId) dbIdRef.current = remote.dbId;
        if (Array.isArray(remote.tasks)) {
          setTasks(remote.tasks);
          saveLocal(remote.tasks);
        } else {
          // Push existing local tasks once if server doesn't have any yet
          const localRaw = localStorage.getItem(storageKey);
          const localParsed = localRaw ? JSON.parse(localRaw) : [];
          if (Array.isArray(localParsed) && localParsed.length > 0) {
            const newId = await lmsService.saveStudentTodos(studentId, localParsed, null);
            if (newId && newId !== true) dbIdRef.current = newId;
          }
        }
      }
    } catch {
      // keep local copy offline
    } finally {
      setIsSyncing(false);
    }
  }, [studentId, storageKey, saveLocal]);

  useEffect(() => {
    syncFromServer();
  }, [syncFromServer]);

  const persistAndSync = (next) => {
    setTasks(next);
    saveLocal(next);
    if (studentId) {
      lmsService.saveStudentTodos(studentId, next, dbIdRef.current).then((resId) => {
        if (resId && resId !== true) dbIdRef.current = resId;
      });
    }
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Please enter a task title.");
      return;
    }
    if (!dueDate) {
      setError("Please select a due date for the task.");
      return;
    }

    setError("");
    const next = [
      {
        id: Date.now().toString(),
        title: trimmed,
        category,
        priority,
        dueDate,
        completed: false,
        createdAt: new Date().toISOString(),
      },
      ...tasks,
    ];
    persistAndSync(next);
    setTitle("");
  };

  const toggleTask = (id) => {
    const next = tasks.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    persistAndSync(next);
  };

  const deleteTask = (id) => {
    const next = tasks.filter((t) => t.id !== id);
    persistAndSync(next);
  };

  const clearCompleted = () => {
    const next = tasks.filter((t) => !t.completed);
    persistAndSync(next);
  };

  const pendingTasks = tasks
    .filter((t) => !t.completed)
    .sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || ""));

  const completedTasks = tasks.filter((t) => t.completed);

  const renderTaskCard = (task) => {
    const pStyle = PRIORITIES[task.priority] || PRIORITIES.medium;
    const isOverdue = !task.completed && task.dueDate && task.dueDate < today;

    return (
      <div
        key={task.id}
        className={`flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl border transition-all ${
          task.completed
            ? "bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-200/70 dark:border-emerald-900/40"
            : isOverdue
            ? "bg-rose-50/40 dark:bg-rose-950/15 border-rose-200 dark:border-rose-900/50 shadow-2xs"
            : "bg-white dark:bg-[#0b1329] border-slate-200/90 dark:border-slate-800 shadow-2xs"
        }`}
      >
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => toggleTask(task.id)}
            className={`mt-0.5 cursor-pointer shrink-0 ${
              task.completed
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-amber-500 dark:text-amber-400 hover:text-blue-600"
            }`}
            aria-label="Toggle task"
          >
            {task.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
          </button>
          <div className="min-w-0 flex-1">
            <p
              className={`text-sm font-semibold break-words ${
                task.completed
                  ? "line-through text-slate-400 dark:text-slate-500"
                  : "text-slate-800 dark:text-slate-100"
              }`}
            >
              {task.title}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {task.category}
              </span>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${pStyle.badge}`}>
                {pStyle.label}
              </span>
              {task.dueDate && (
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                    isOverdue
                      ? "text-rose-600 dark:text-rose-400 font-bold"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  <Calendar size={11} />
                  {task.dueDate}
                  {isOverdue && " (Overdue)"}
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => deleteTask(task.id)}
          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer shrink-0"
          title="Delete task"
        >
          <Trash2 size={16} />
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Add Task Form */}
      <form
        onSubmit={handleAddTask}
        className="bg-white dark:bg-[#0b1329] p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError("");
            }}
            placeholder="Add a daily task (e.g., Complete SEO audit assignment)..."
            className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#003873] hover:bg-[#002855] text-white font-bold text-sm transition-all cursor-pointer shrink-0"
          >
            <Plus size={16} />
            <span>Add Task</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 dark:text-slate-400 font-semibold">Category:</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-slate-200 font-semibold"
            >
              <option value="Study">Study</option>
              <option value="Assignment">Assignment</option>
              <option value="SEO Practice">SEO Practice</option>
              <option value="Personal">Personal</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <Flag size={13} className="text-slate-400" />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-slate-200 font-semibold"
            >
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <Calendar size={13} className="text-slate-400" />
            <span className="text-slate-500 dark:text-slate-400 font-semibold">Due Date *:</span>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                if (error) setError("");
              }}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-slate-700 dark:text-slate-200 font-semibold"
            />
          </div>

          <button
            type="button"
            onClick={syncFromServer}
            disabled={isSyncing}
            className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 font-semibold cursor-pointer disabled:opacity-60"
            title="Sync tasks with Mobile & Web account"
          >
            <RefreshCw size={12} className={isSyncing ? "animate-spin" : ""} />
            <span>{isSyncing ? "Syncing..." : "Sync"}</span>
          </button>
        </div>

        {error && (
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400">
            <AlertCircle size={14} />
            <span>{error}</span>
          </p>
        )}
      </form>

      {/* Two-Section Layout: Not Completed vs Completed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Not Completed Section */}
        <div className="bg-amber-50/40 dark:bg-amber-950/10 p-4 rounded-2xl border border-amber-200/70 dark:border-amber-900/40 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-amber-800 dark:text-amber-300 inline-flex items-center gap-2">
              <Clock size={16} />
              <span>Not Completed ({pendingTasks.length})</span>
            </h3>
          </div>

          {pendingTasks.length === 0 ? (
            <div className="bg-white/70 dark:bg-[#0b1329]/70 p-6 rounded-xl border border-dashed border-amber-200 dark:border-amber-900/40 text-center">
              <CheckSquare size={26} className="mx-auto text-amber-400 mb-1.5" />
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                No pending tasks. Add one above!
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">{pendingTasks.map(renderTaskCard)}</div>
          )}
        </div>

        {/* Completed Section */}
        <div className="bg-emerald-50/40 dark:bg-emerald-950/10 p-4 rounded-2xl border border-emerald-200/70 dark:border-emerald-900/40 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>Completed ({completedTasks.length})</span>
            </h3>
            {completedTasks.length > 0 && (
              <button
                type="button"
                onClick={clearCompleted}
                className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
              >
                Clear Completed
              </button>
            )}
          </div>

          {completedTasks.length === 0 ? (
            <div className="bg-white/70 dark:bg-[#0b1329]/70 p-6 rounded-xl border border-dashed border-emerald-200 dark:border-emerald-900/40 text-center">
              <CheckCircle2 size={26} className="mx-auto text-emerald-400 mb-1.5" />
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Completed tasks will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">{completedTasks.map(renderTaskCard)}</div>
          )}
        </div>
      </div>
    </div>
  );
};
