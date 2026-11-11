import React, { useState, useEffect } from "react";
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  Share2,
  AlertCircle,
  Tag,
  Star,
  Flag,
  BadgeCheck,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config";
import toast from "react-hot-toast";

export default function EventDetailsModal({
  event,
  isOpen,
  onClose,
  isRegistered,
  onRegistrationSuccess,
  onViewTicket,
}) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  // Reporting State
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("Fake event");
  const [reportDescription, setReportDescription] = useState("");
  const [submittingReport, setSubmittingReport] = useState(false);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen && !showReportModal) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, showReportModal, onClose]);

  if (!isOpen || !event) return null;

  const isOrganizer =
    user &&
    event.organizerId &&
    (event.organizerId._id === user.id || event.organizerId === user.id);

  const isClosed =
    event.isRegistrationClosed ||
    new Date() > new Date(event.registrationDeadline) ||
    event.registeredCount >= event.capacity;

  const handleRegister = async () => {
    if (!user) {
      toast("Please sign in to register for this event.", { icon: "🔒" });
      return;
    }

    if (isOrganizer) {
      toast.error("Organizers cannot register for their own events.");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/registrations/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ eventId: event._id }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Successfully registered! Your QR Ticket is ready.");
        if (onRegistrationSuccess) onRegistrationSuccess(data.registration);
      } else {
        toast.error(data.message || "Registration failed.");
      }
    } catch (err) {
      toast.error("Network error during registration.");
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: event.title,
        text: `Check out ${event.title} on EventHub!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Event link copied to clipboard!");
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!user) {
      toast("Please log in to report suspicious events.", { icon: "🔒" });
      return;
    }

    try {
      setSubmittingReport(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          eventId: event._id,
          reason: reportReason,
          description: reportDescription.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Report submitted. Our moderation team will investigate.");
        setShowReportModal(false);
        setReportDescription("");
      } else {
        toast.error(data.message || "Failed to submit report.");
      }
    } catch (err) {
      toast.error("Error submitting report.");
    } finally {
      setSubmittingReport(false);
    }
  };

  const isVerifiedOrganizer =
    event.organizerId?.organizerVerificationStatus === "verified";

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl bg-slate-900 rounded-3xl shadow-2xl border border-slate-800 text-slate-100 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        >
          {/* Banner Image */}
          <div className="relative h-48 sm:h-56 w-full bg-gray-900 overflow-hidden flex-shrink-0">
            <img
              src={
                event.banner ||
                "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80"
              }
              alt={event.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/40 to-transparent" />

            {/* Close & Share & Report Buttons */}
            <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
              <button
                onClick={() => setShowReportModal(true)}
                className="p-2 rounded-full bg-black/40 hover:bg-rose-950/80 hover:text-rose-300 text-white backdrop-blur-md transition-colors cursor-pointer"
                title="Report Suspicious Event"
              >
                <Flag className="w-4 h-4" />
              </button>
              <button
                onClick={handleShare}
                className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition-colors cursor-pointer"
                title="Share Event"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition-colors cursor-pointer"
                title="Close (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Category & Title */}
            <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between">
              <div className="space-y-1">
                <span className="inline-block px-3 py-0.5 rounded-full bg-purple-600/90 text-white text-xs font-semibold backdrop-blur-md shadow-sm">
                  {event.category || "General"}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  {event.title}
                </h2>
              </div>
            </div>
          </div>

          {/* Modal Body */}
          <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
            {/* Key Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-sm">
              <div className="flex items-center gap-3 text-slate-300">
                <div className="w-8 h-8 rounded-xl bg-purple-100 flex items-center justify-center text-purple-700 flex-shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-medium uppercase">Date</p>
                  <p className="font-semibold text-white text-xs">
                    {new Date(event.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-slate-300">
                <div className="w-8 h-8 rounded-xl bg-purple-100 flex items-center justify-center text-purple-700 flex-shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-medium uppercase">Time</p>
                  <p className="font-semibold text-white text-xs">
                    {event.startTime || "10:00 AM"} - {event.endTime || "04:00 PM"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-slate-300">
                <div className="w-8 h-8 rounded-xl bg-purple-100 flex items-center justify-center text-purple-700 flex-shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-medium uppercase">Venue</p>
                  <p className="font-semibold text-white text-xs truncate max-w-[130px]">
                    {event.venue}
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1.5">
                About This Event
              </h4>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                {event.description}
              </p>
            </div>

            {/* Organizer Card with Verification Badge */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center gap-3">
                <img
                  src={
                    event.organizerId?.profileImage ||
                    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                      event.organizerId?.name || "Organizer"
                    )}`
                  }
                  alt="Organizer"
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-200"
                />
                <div>
                  <p className="text-[10px] text-slate-400 font-medium">Organized by</p>
                  <div className="flex items-center gap-1.5">
                    <p className="font-bold text-white text-xs">
                      {event.organizerId?.name || "EventHub Organizer"}
                    </p>
                    {isVerifiedOrganizer ? (
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                        <BadgeCheck className="w-3 h-3 text-emerald-600" />
                        <span>Verified</span>
                      </span>
                    ) : (
                      <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-medium bg-gray-200 text-slate-300">
                        Organizer
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500">{event.organizerId?.email}</p>
                </div>
              </div>

              <div className="text-right">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                  <Users className="w-3.5 h-3.5 text-purple-600" />
                  <span>
                    {event.registeredCount || 0} / {event.capacity}
                  </span>
                </div>
                <div className="w-24 h-1.5 bg-gray-200 rounded-full mt-1 overflow-hidden">
                  <div
                    className="h-full bg-purple-600 rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          ((event.registeredCount || 0) / (event.capacity || 1)) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Registration Deadline Alert */}
            {event.registrationDeadline && (
              <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 p-3 rounded-xl border border-amber-200">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>
                  Registration closes on{" "}
                  <strong>
                    {new Date(event.registrationDeadline).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </strong>
                </span>
              </div>
            )}
          </div>

          {/* Modal Footer / Actions */}
          <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-gray-300 text-slate-300 hover:bg-gray-100 text-xs font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => setShowReportModal(true)}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Report Event</span>
              </button>
            </div>

            {isRegistered ? (
              <button
                onClick={() => {
                  onClose();
                  if (onViewTicket) onViewTicket(event);
                }}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-md transition-all hover:scale-105 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>View Your QR Ticket</span>
              </button>
            ) : isOrganizer ? (
              <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-3 py-1.5 rounded-xl border border-purple-200">
                You organized this event
              </span>
            ) : isClosed ? (
              <button
                disabled
                className="px-5 py-2 rounded-xl bg-gray-200 text-slate-400 font-semibold text-xs cursor-not-allowed"
              >
                Registration Closed
              </button>
            ) : (
              <button
                onClick={handleRegister}
                disabled={loading}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-600 hover:from-purple-800 hover:to-indigo-700 text-white font-semibold text-xs shadow-md shadow-purple-600/30 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Registering..." : "Register for Event"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ================= SUB-MODAL: REPORT EVENT ================= */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 p-6 space-y-4 shadow-2xl border border-slate-800 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-rose-600">
                <ShieldAlert className="w-5 h-5" />
                <h3 className="font-bold text-sm text-white">Report This Event</h3>
              </div>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-slate-500 hover:text-slate-300 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitReport} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Why are you reporting this event?
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-800 text-xs text-white bg-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                >
                  <option value="Fake event">Fake event</option>
                  <option value="Fraud or scam">Fraud or scam</option>
                  <option value="Misleading information">Misleading information</option>
                  <option value="Suspicious organizer">Suspicious organizer</option>
                  <option value="Inappropriate content">Inappropriate content</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Additional Details / Evidence
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe why you believe this event is suspicious or violates community guidelines..."
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-800 text-xs text-white bg-slate-950 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-slate-300 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReport}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  {submittingReport ? "Submitting..." : "Submit Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
