import React, { useState, useEffect } from "react";
import {
  X,
  Users,
  CheckCircle2,
  Clock,
  Download,
  AlertCircle,
  FileSpreadsheet,
  PieChart,
} from "lucide-react";
import { API_BASE_URL } from "../config";
import toast from "react-hot-toast";

export default function AttendanceReportModal({ eventId, isOpen, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // 'all' | 'checked_in' | 'registered'

  useEffect(() => {
    if (isOpen && eventId) {
      fetchReport();
    }
  }, [isOpen, eventId]);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/events/${eventId}/attendance`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const report = await res.json();
        setData(report);
      } else {
        toast.error("Failed to load attendance report.");
      }
    } catch (err) {
      toast.error("Network error fetching report.");
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    if (!data || !data.participants) return;
    const headers = ["Name", "Email", "Status", "Registered At", "Checked In At"];
    const rows = data.participants.map((p) => [
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.email.replace(/"/g, '""')}"`,
      p.status,
      p.registeredAt ? new Date(p.registeredAt).toLocaleString() : "",
      p.checkedInAt ? new Date(p.checkedInAt).toLocaleString() : "Not Checked In",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `EventHub-Attendance-${data.event?.title ? data.event.title.replace(/\s+/g, "_") : "Report"}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Attendance report downloaded as CSV!");
  };

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const summary = data?.summary || {
    totalRegistered: 0,
    totalCheckedIn: 0,
    notCheckedIn: 0,
    attendancePercentage: 0,
  };

  const filteredParticipants = (data?.participants || []).filter((p) => {
    if (filter === "checked_in") return p.status === "checked_in";
    if (filter === "registered") return p.status === "registered";
    return true;
  });

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-800 text-slate-100 flex flex-col my-auto max-h-[92vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <PieChart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Attendance Management Report</h3>
              <p className="text-xs text-slate-400 truncate max-w-md">{data?.event?.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={downloadCSV}
              disabled={loading || !data?.participants?.length}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 text-xs font-semibold border border-purple-200 transition-colors disabled:opacity-50"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-200 text-slate-400 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto space-y-6">
          {loading ? (
            <div className="py-16 text-center">
              <div className="w-8 h-8 rounded-full border-2 border-purple-600 border-t-transparent animate-spin mx-auto mb-2" />
              <p className="text-xs text-slate-400">Loading attendance data...</p>
            </div>
          ) : (
            <>
              {/* Stats Cards Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-100">
                  <p className="text-[11px] font-semibold text-purple-600 uppercase tracking-wider">
                    Total Registered
                  </p>
                  <p className="text-2xl font-black text-white mt-1">
                    {summary.totalRegistered}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Capacity: {data?.event?.capacity}</p>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                  <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider">
                    Checked In
                  </p>
                  <p className="text-2xl font-black text-white mt-1">
                    {summary.totalCheckedIn}
                  </p>
                  <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">
                    {summary.attendancePercentage}% Attendance
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-100">
                  <p className="text-[11px] font-semibold text-amber-600 uppercase tracking-wider">
                    Pending Check-in
                  </p>
                  <p className="text-2xl font-black text-white mt-1">
                    {summary.notCheckedIn}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Not yet arrived</p>
                </div>

                <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100">
                  <p className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider">
                    Attendance Rate
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-2xl font-black text-white">
                      {summary.attendancePercentage}%
                    </p>
                  </div>
                  <div className="w-full bg-gray-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-full rounded-full transition-all"
                      style={{ width: `${summary.attendancePercentage}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2 text-xs">
                  <button
                    onClick={() => setFilter("all")}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                      filter === "all"
                        ? "bg-purple-600 text-white"
                        : "text-slate-400 hover:bg-slate-800"
                    }`}
                  >
                    All ({data?.participants?.length || 0})
                  </button>
                  <button
                    onClick={() => setFilter("checked_in")}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                      filter === "checked_in"
                        ? "bg-emerald-600 text-white"
                        : "text-slate-400 hover:bg-slate-800"
                    }`}
                  >
                    Checked In ({summary.totalCheckedIn})
                  </button>
                  <button
                    onClick={() => setFilter("registered")}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                      filter === "registered"
                        ? "bg-amber-600 text-white"
                        : "text-slate-400 hover:bg-slate-800"
                    }`}
                  >
                    Pending ({summary.notCheckedIn})
                  </button>
                </div>

                <span className="text-xs text-slate-500">
                  Showing {filteredParticipants.length} attendees
                </span>
              </div>

              {/* Participants Table */}
              {filteredParticipants.length === 0 ? (
                <div className="py-12 text-center text-slate-500 text-xs">
                  No participants matching this status.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
                      <tr>
                        <th className="px-4 py-3">Participant</th>
                        <th className="px-4 py-3">Registration Date</th>
                        <th className="px-4 py-3">Check-in Status</th>
                        <th className="px-4 py-3">Check-in Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredParticipants.map((p, idx) => (
                        <tr key={idx} className="hover:bg-slate-950/60">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={
                                  p.profileImage ||
                                  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                                    p.name
                                  )}`
                                }
                                alt={p.name}
                                className="w-7 h-7 rounded-full object-cover ring-1 ring-purple-100"
                              />
                              <div>
                                <p className="font-bold text-white">{p.name}</p>
                                <p className="text-[11px] text-slate-500">{p.email}</p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3 text-slate-400">
                            {p.registeredAt
                              ? new Date(p.registeredAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "N/A"}
                          </td>

                          <td className="px-4 py-3">
                            {p.status === "checked_in" ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3" />
                                Checked In
                              </span>
                            ) : p.status === "cancelled" ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold border border-rose-200">
                                Cancelled
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold border border-amber-200">
                                <Clock className="w-3 h-3" />
                                Pending
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                            {p.checkedInAt
                              ? new Date(p.checkedInAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/60 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-slate-300 text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
