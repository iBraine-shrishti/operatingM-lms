import React, { useState } from "react";
import {
  DollarSign,
  TrendingUp,
  Calendar,
  FileText,
  CheckCircle2,
  Award,
  Clock,
  Check,
  Download,
  ShieldCheck,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { formatAdmissionNo } from "../utils/admissionUtils";
import { FeeReceiptModal } from "../components/crm/FeeReceiptModal";
import { AttendanceComparisonChart } from "../components/crm/AttendanceComparisonChart";

export const AttendanceFeesPage = () => {
  const { currentUser, crmProfile, crmAttendance } = useAuth();
  const [crmActiveTab, setCrmActiveTab] = useState("overview"); // 'overview' | 'academic' | 'financial'
  const [attendanceView, setAttendanceView] = useState("graph"); // 'graph' | 'logs'
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  const totalFees = crmProfile?.totalFees || 0;
  const totalPaid = crmProfile?.totalPaid || 0;
  const balanceDue =
    crmProfile?.balanceDue !== undefined
      ? crmProfile.balanceDue
      : Math.max(0, totalFees - totalPaid);
  const paidPct =
    totalFees > 0 ? Math.min(100, Math.round((totalPaid / totalFees) * 100)) : 0;
  const installments = Array.isArray(crmProfile?.installments)
    ? crmProfile.installments
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center space-x-2 mb-1.5">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 border border-emerald-200/80 dark:border-emerald-800/80 rounded-lg">
              FINANCIAL & ATTENDANCE MANAGEMENT
            </span>
            <span className="inline-flex items-center space-x-1.5 text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/80">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>CRM Verified</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Attendance Records & Tuition Fees
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm font-medium mt-1">
            Monitor real-time lecture attendance benchmarks, installment payment
            roadmap, and official fee receipts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsReceiptModalOpen(true)}
          className="bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-xs flex items-center space-x-2 cursor-pointer self-start sm:self-auto"
        >
          <FileText size={14} />
          <span>Official Fee Receipt</span>
        </button>
      </div>

      {/* The 3-Toggle Navigation Bar (matching LATEST UI) */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setCrmActiveTab("overview")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            crmActiveTab === "overview"
              ? "bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 shadow-2xs"
              : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          Student CRM Overview
        </button>
        <button
          type="button"
          onClick={() => setCrmActiveTab("academic")}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
            crmActiveTab === "academic"
              ? "bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 shadow-2xs font-bold"
              : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          Official Operating Media & Academic
        </button>
        <button
          type="button"
          onClick={() => setCrmActiveTab("financial")}
          className={`px-4 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
            crmActiveTab === "financial"
              ? "bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 shadow-2xs font-bold"
              : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          Financial Management
        </button>
      </div>

      {/* 1. Classroom Attendance Card */}
      {(crmActiveTab === "overview" || crmActiveTab === "academic") && (
      <div className="bg-white dark:bg-[#0b1329] border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Classroom Attendance, Fees, Batches & Qualifications
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Lecture attendance compliance tracked automatically via Operating
              Media CRM
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setAttendanceView("graph")}
              className={`text-xs font-bold px-3.5 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer ${
                attendanceView === "graph"
                  ? "bg-[#2563eb] text-white shadow-xs"
                  : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
              }`}
            >
              <TrendingUp size={13} />
              <span>Trend Graph</span>
            </button>
            <button
              type="button"
              onClick={() => setAttendanceView("logs")}
              className={`text-xs font-bold px-3.5 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer ${
                attendanceView === "logs"
                  ? "bg-[#2563eb] text-white shadow-xs"
                  : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
              }`}
            >
              <Calendar size={13} />
              <span>Class Logs ({crmAttendance?.logs?.length || 0})</span>
            </button>
          </div>
        </div>

        {attendanceView === "graph" ? (
          <div className="pt-2">
            <AttendanceComparisonChart
              enrolledCourseTitle={crmProfile?.course || "Diploma in Digital Marketing"}
              crmAttendance={crmAttendance}
              studentData={crmProfile}
            />
          </div>
        ) : (
          /* Class Logs List */
          <div className="space-y-2 pt-1 max-h-[360px] overflow-y-auto pr-1.5 custom-scrollbar">
            {crmAttendance?.logs && crmAttendance.logs.length > 0 ? (
              crmAttendance.logs.map((log, lIdx) => (
                <div
                  key={lIdx}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs transition-colors hover:bg-slate-100/60 dark:hover:bg-slate-800/60"
                >
                  <div className="flex items-center space-x-3">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        log.status === "PRESENT"
                          ? "bg-emerald-500"
                          : log.status === "LEAVE"
                          ? "bg-amber-500"
                          : "bg-rose-500"
                      }`}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white text-xs">
                          {log.topic || "General Lecture"}
                        </span>
                        {log.sub_topic && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                            {log.sub_topic}
                          </span>
                        )}
                      </div>
                      <span className="text-slate-400 dark:text-slate-500 text-[11px] mt-0.5 block">
                        {log.date} • {log.batch_name || crmProfile?.batch || "Classroom"} • Faculty:{" "}
                        {log.trainer_name || crmProfile?.facultyLead || "Faculty Trainer"}
                      </span>
                      {log.assignment && (
                        <span className="text-blue-600 dark:text-blue-400 text-[10px] font-semibold mt-0.5 block">
                          Assignment: {log.assignment}
                        </span>
                      )}
                    </div>
                  </div>
                  <span
                    className={`font-bold px-2.5 py-1 rounded text-xs shrink-0 ${
                      log.status === "PRESENT"
                        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                        : log.status === "LEAVE"
                        ? "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300"
                        : "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300"
                    }`}
                  >
                    {log.status}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-slate-400 dark:text-slate-500 text-xs font-semibold">
                No attendance logs recorded yet for this student in the CRM Attendance Chart.
              </div>
            )}
          </div>
        )}
      </div>
      )}

      {/* 2. Accounts & Enrollment Billing Card */}
      {(crmActiveTab === "overview" || crmActiveTab === "financial") && (
      <div className="bg-white dark:bg-[#0b1329] border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Accounts & Enrollment Billing
              </h3>
              <span
                className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                  balanceDue <= 0
                    ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-800/80"
                    : "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border-amber-200/80 dark:border-amber-800/80"
                }`}
              >
                {balanceDue <= 0 ? "Fully Cleared" : "Balance Due"}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-normal mt-0.5">
              Course Fee Management & Installments
            </p>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Student:{" "}
            <strong className="text-slate-900 dark:text-white">
              {currentUser?.name || crmProfile?.name || "Student"}
            </strong>{" "}
            {crmProfile?.admissionNo ? `(${formatAdmissionNo(crmProfile.admissionNo)})` : ""}
          </div>
        </div>

        {/* 3 Summary Metric Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-1.5 relative">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                TOTAL COURSE FEE
              </span>
              <Award size={16} className="text-blue-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              ₹{totalFees.toLocaleString()}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {crmProfile?.admissionNo
                ? `Ref ID: ${formatAdmissionNo(crmProfile.admissionNo)} • `
                : ""}
              {crmProfile?.course || "Course Fee"}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/40 dark:bg-emerald-950/30 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                AMOUNT CLEARED
              </span>
              <CheckCircle2 size={16} className="text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              ₹{totalPaid.toLocaleString()}
            </div>
            <div className="w-full h-2 bg-emerald-100 dark:bg-emerald-950/60 rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${paidPct}%` }}
              />
            </div>
            <div className="text-xs text-right font-black text-emerald-700 dark:text-emerald-400">
              {paidPct}% Realized
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                OUTSTANDING BALANCE
              </span>
              <Clock size={16} className="text-amber-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
              ₹{balanceDue.toLocaleString()}
            </div>
            <div className="text-xs font-bold flex items-center space-x-1">
              {balanceDue <= 0 ? (
                <span className="text-emerald-600 dark:text-emerald-400">
                  All Dues Cleared ✓
                </span>
              ) : (
                <span className="text-amber-600 dark:text-amber-400">
                  Payment Pending
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Installment Payment Roadmap */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              INSTALLMENT PAYMENT ROADMAP
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
              Automated CRM Receipt Sync
            </span>
          </div>

          {installments.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {installments.map((inst, idx) => {
                const isPaid =
                  inst.status === "PAID" || inst.status === "Paid";
                return (
                  <div
                    key={inst.id || idx}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between text-xs"
                  >
                    <div className="space-y-0.5">
                      <span className="text-slate-500 dark:text-slate-400 font-medium block">
                        {inst.title || `Installment ${idx + 1}`}
                      </span>
                      <span className="font-black text-slate-900 dark:text-white text-sm">
                        ₹{(inst.amount || 0).toLocaleString()}
                      </span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 block">
                        Mode: {inst.mode || "Online"}
                      </span>
                    </div>
                    <div className="text-right space-y-1">
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded block ${
                          isPaid
                            ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                            : "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300"
                        }`}
                      >
                        {isPaid ? "PAID" : "DUE"}
                      </span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">
                        {inst.date || inst.dueDate || ""}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">
              No installment schedule on record.
            </p>
          )}
        </div>
      </div>
      )}

      {/* Official Fee Receipt Modal */}
      <FeeReceiptModal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        profile={crmProfile}
      />
    </div>
  );
};

export default AttendanceFeesPage;
