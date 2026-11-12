import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Camera,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  Search,
  Users,
  ShieldCheck,
} from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";
import { API_BASE_URL } from "../config";
import toast from "react-hot-toast";

// Audio synthesized beeps using Web Audio API
function playBeep(type = "success") {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === "success") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.15); // A6
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    } else {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, ctx.currentTime); // low buzz
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.35);
    }
  } catch (e) {
    // Audio context not allowed or blocked
  }
}

export default function QRScannerModal({ event, isOpen, onClose, onCheckInSuccess }) {
  const [activeTab, setActiveTab] = useState("camera"); // 'camera' | 'manual'
  const [manualToken, setManualToken] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [scanResult, setScanResult] = useState(null); // { status, message, attendee, checkedInAt }
  const [sessionScans, setSessionScans] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const scannerRef = useRef(null);
  const isProcessingRef = useRef(false);

  useEffect(() => {
    if (isOpen && activeTab === "camera") {
      startScanner();
    } else {
      stopScanner();
    }

    return () => {
      stopScanner();
    };
  }, [isOpen, activeTab]);

  const startScanner = async () => {
    try {
      if (scannerRef.current) {
        await stopScanner();
      }

      const html5QrCode = new Html5Qrcode("qr-reader-target");
      scannerRef.current = html5QrCode;

      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      };

      await html5QrCode.start(
        { facingMode: "environment" },
        config,
        (decodedText) => {
          handleTokenScanned(decodedText);
        },
        () => {
          // ignore scan error frames
        }
      );
      setIsScanning(true);
    } catch (err) {
      console.warn("Unable to start camera scanner:", err);
      setIsScanning(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        await scannerRef.current.clear();
      } catch (e) {
        // ignore
      }
      scannerRef.current = null;
      setIsScanning(false);
    }
  };

  const handleTokenScanned = async (tokenData) => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;
    await verifyToken(tokenData);
    setTimeout(() => {
      isProcessingRef.current = false;
    }, 2500); // 2.5s cooldown to prevent repeated scans
  };

  const verifyToken = async (tokenData) => {
    if (!tokenData || !event) return;

    try {
      setVerifying(true);
      const token = localStorage.getItem("token");

      const res = await fetch(`${API_BASE_URL}/api/registrations/verify/${event._id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ tokenData }),
      });

      const data = await res.json();

      if (res.ok && data.verified) {
        if (soundEnabled) playBeep("success");
        const result = {
          type: "valid",
          title: "Entry Approved!",
          message: data.message || "Valid Ticket: Entry approved.",
          attendee: data.attendee,
          checkedInAt: data.checkedInAt || new Date(),
        };
        setScanResult(result);
        setSessionScans((prev) => [result, ...prev]);
        if (onCheckInSuccess) onCheckInSuccess(data.attendee);
      } else {
        if (soundEnabled) playBeep("error");
        let resultType = data.resultType || "invalid";
        let title = "Entry Rejected";
        if (resultType === "already_scanned") {
          title = "Duplicate Entry Warning!";
        } else if (resultType === "wrong_event") {
          title = "Wrong Event!";
        } else if (resultType === "cancelled") {
          title = "Registration Cancelled!";
        }

        const result = {
          type: resultType,
          title,
          message: data.message || "Entry rejected",
          attendee: data.attendee,
          checkedInAt: data.checkedInAt,
        };
        setScanResult(result);
        setSessionScans((prev) => [result, ...prev]);
      }
    } catch (err) {
      console.error("Verification error:", err);
      const result = {
        type: "error",
        title: "Scan Error",
        message: err.message || "Failed to contact verification server.",
      };
      setScanResult(result);
    } finally {
      setVerifying(false);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualToken.trim()) {
      verifyToken(manualToken.trim());
      setManualToken("");
    }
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

  if (!isOpen || !event) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-800 text-slate-100 flex flex-col my-auto max-h-[92vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-800 flex items-center justify-center text-purple-200">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base tracking-tight">QR Ticket Scanner</h3>
              <p className="text-xs text-purple-200 truncate max-w-xs">{event.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2 rounded-full hover:bg-purple-800 text-purple-200 transition-colors"
              title={soundEnabled ? "Mute audio" : "Unmute audio"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-purple-800 text-purple-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab switchers */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 text-xs font-semibold">
          <button
            onClick={() => setActiveTab("camera")}
            className={`flex-1 py-3 text-center border-b-2 transition-all ${
              activeTab === "camera"
                ? "border-purple-500 text-purple-300 bg-slate-900"
                : "border-transparent text-slate-400 hover:text-slate-300"
            }`}
          >
            Camera Scanner
          </button>
          <button
            onClick={() => setActiveTab("manual")}
            className={`flex-1 py-3 text-center border-b-2 transition-all ${
              activeTab === "manual"
                ? "border-purple-500 text-purple-300 bg-slate-900"
                : "border-transparent text-slate-400 hover:text-slate-300"
            }`}
          >
            Manual Token Entry
          </button>
        </div>

        {/* Scanner View Area */}
        <div className="p-6 overflow-y-auto space-y-5">
          {activeTab === "camera" ? (
            <div className="space-y-4">
              {/* HTML5 QR Code Mount */}
              <div className="relative mx-auto w-full max-w-xs aspect-square rounded-2xl overflow-hidden bg-gray-950 border-2 border-purple-300 shadow-inner flex items-center justify-center">
                <div id="qr-reader-target" className="w-full h-full" />

                {/* Laser animation line */}
                <div className="absolute inset-x-8 top-1/2 h-0.5 bg-gradient-to-r from-transparent via-purple-500 to-transparent animate-pulse pointer-events-none" />
              </div>

              {!isScanning && (
                <div className="text-center">
                  <button
                    onClick={startScanner}
                    className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700"
                  >
                    Start / Restart Camera
                  </button>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Allow camera access or switch to Manual Token Entry tab.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Ticket Token or Scanned JSON:
                </label>
                <textarea
                  rows={3}
                  value={manualToken}
                  onChange={(e) => setManualToken(e.target.value)}
                  placeholder="Paste raw ticket token or JSON payload here..."
                  className="w-full p-3 rounded-xl border border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono"
                />
              </div>
              <button
                type="submit"
                disabled={verifying || !manualToken.trim()}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm disabled:opacity-50 transition-all"
              >
                {verifying ? "Verifying..." : "Verify Ticket"}
              </button>
            </form>
          )}

          {/* Verification Result Display */}
          {scanResult && (
            <div
              className={`p-4 rounded-2xl border animate-in zoom-in-95 duration-200 ${
                scanResult.type === "valid"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : scanResult.type === "already_scanned"
                  ? "bg-amber-50 border-amber-200 text-amber-900"
                  : "bg-rose-50 border-rose-200 text-rose-900"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  {scanResult.type === "valid" ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  ) : scanResult.type === "already_scanned" ? (
                    <AlertTriangle className="w-6 h-6 text-amber-600" />
                  ) : (
                    <XCircle className="w-6 h-6 text-rose-600" />
                  )}
                </div>

                <div className="space-y-1 flex-1">
                  <h4 className="font-extrabold text-base tracking-tight">
                    {scanResult.title}
                  </h4>
                  <p className="text-xs font-medium leading-relaxed">
                    {scanResult.message}
                  </p>

                  {/* Attendee details */}
                  {scanResult.attendee && (
                    <div className="pt-2 mt-2 border-t border-current/10 flex items-center gap-3 text-xs">
                      <div className="w-8 h-8 rounded-full bg-white/80 font-bold flex items-center justify-center shadow-sm">
                        {scanResult.attendee.name?.slice(0, 1)}
                      </div>
                      <div>
                        <p className="font-bold">{scanResult.attendee.name}</p>
                        <p className="opacity-80 text-[11px]">{scanResult.attendee.email}</p>
                      </div>
                      {scanResult.checkedInAt && (
                        <span className="ml-auto opacity-75 text-[10px]">
                          {new Date(scanResult.checkedInAt).toLocaleTimeString()}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Session Scan Log */}
          {sessionScans.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>Recent Scans ({sessionScans.length})</span>
                <span className="text-emerald-600 font-bold">
                  {sessionScans.filter((s) => s.type === "valid").length} Approved
                </span>
              </div>

              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {sessionScans.map((scan, sIdx) => (
                  <div
                    key={sIdx}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 text-xs border border-slate-800"
                  >
                    <span className="font-semibold text-slate-200 truncate max-w-[200px]">
                      {scan.attendee?.name || "Unrecognized Ticket"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        scan.type === "valid"
                          ? "bg-emerald-100 text-emerald-800"
                          : scan.type === "already_scanned"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {scan.type === "valid"
                        ? "Checked In"
                        : scan.type === "already_scanned"
                        ? "Duplicate"
                        : "Rejected"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/60 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-slate-300 text-xs font-semibold transition-colors"
          >
            Done Scanning
          </button>
        </div>
      </div>
    </div>
  );
}
