import React, { useRef, useState, useEffect } from "react";
import {
  X,
  Download,
  Calendar,
  MapPin,
  Clock,
  User,
  CheckCircle2,
  QrCode,
} from "lucide-react";
import html2canvas from "html2canvas";
import toast from "react-hot-toast";

export default function TicketModal({ ticket, isOpen, onClose }) {
  const ticketRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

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

  if (!isOpen || !ticket) return null;

  const event = ticket.event || ticket.eventId || {};
  const participant = ticket.participant || {};
  const isCheckedIn = ticket.status === "checked_in";

  const handleDownload = async () => {
    if (!ticketRef.current) return;
    try {
      setDownloading(true);
      const canvas = await html2canvas(ticketRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
      });
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `EventHub-Ticket-${event.title ? event.title.replace(/\s+/g, "-") : "Event"}.png`;
      link.href = dataUrl;
      link.click();
      toast.success("Ticket downloaded successfully!");
    } catch (err) {
      console.error("Failed to download ticket", err);
      toast.error("Failed to generate ticket image.");
    } finally {
      setDownloading(false);
    }
  };

  const qrSrc =
    ticket.qrCodeDataUrl ||
    `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(
      JSON.stringify({
        token: ticket.ticketToken || "TICKET-TOKEN",
        ticketId: ticket.ticketId || ticket._id,
        eventId: event._id,
      })
    )}`;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
    >
      {/* Modal Dialog (Compact & No scroll needed) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm bg-slate-900 rounded-3xl shadow-2xl border border-slate-800 text-slate-100 overflow-hidden flex flex-col"
      >
        {/* Ticket Card Container (for downloading and viewing) */}
        <div ref={ticketRef} className="p-5 bg-slate-900">
          {/* Header Row: Logo & Close Button */}
          <div className="flex items-center justify-between pb-3 border-b border-dashed border-purple-900/60">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-700 to-indigo-600 flex items-center justify-center text-white shadow-sm">
                <Calendar className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-bold tracking-tight text-purple-900">
                EventHub
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800/40 text-[10px] font-bold">
                {event.category || "Pass"}
              </span>
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Event Title & Venue */}
          <div className="text-center pt-3 pb-1">
            <h3 className="text-lg font-black text-white tracking-tight leading-snug line-clamp-1">
              {event.title || "Featured Event"}
            </h3>
            <p className="text-xs text-slate-400 font-medium truncate mt-0.5">
              {event.venue || "Campus Venue"}
            </p>
          </div>

          {/* High Resolution QR Code */}
          <div className="my-3 mx-auto w-36 h-36 bg-white p-2 rounded-2xl border-2 border-purple-500/40 shadow-sm flex items-center justify-center">
            <img
              src={qrSrc}
              alt="Ticket QR Code"
              className="w-full h-full object-contain"
              crossOrigin="anonymous"
            />
          </div>

          {/* Participant & Event Details in 2x2 grid */}
          <div className="bg-slate-900 rounded-xl p-3 border border-slate-800 text-xs shadow-inner grid grid-cols-2 gap-2 text-left">
            <div>
              <p className="text-[10px] text-slate-400 font-medium">Participant</p>
              <p className="font-bold text-white truncate">
                {participant.name || "Attendee"}
              </p>
            </div>

            <div>
              <p className="text-[10px] text-slate-400 font-medium">Date</p>
              <p className="font-semibold text-slate-200">
                {event.date
                  ? new Date(event.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                  : "Upcoming"}
              </p>
            </div>

            <div>
              <p className="text-[10px] text-slate-400 font-medium">Time</p>
              <p className="font-semibold text-slate-200 truncate">
                {event.startTime || "10:00 AM"}
              </p>
            </div>

            <div>
              <p className="text-[10px] text-slate-400 font-medium">Location</p>
              <p className="font-semibold text-slate-200 truncate">
                {event.venue || "Campus"}
              </p>
            </div>
          </div>

          {/* Valid Ticket Status Pill */}
          <div className="pt-3">
            {isCheckedIn ? (
              <div className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 rounded-full bg-blue-50 text-blue-700 font-bold text-xs border border-blue-200 shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                <span>Already Checked In</span>
              </div>
            ) : (
              <div className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-xs border border-emerald-200/80 shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Valid Ticket</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer with Download & Close buttons (Print button completely removed) */}
        <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-gray-300 text-slate-200 hover:bg-gray-100 text-xs font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>

          <button
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold shadow-md shadow-purple-600/20 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{downloading ? "Preparing..." : "Download Ticket"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
