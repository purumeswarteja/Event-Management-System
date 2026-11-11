import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Calendar,
  ArrowRight,
  Plus,
  Zap,
  QrCode,
  ShieldCheck,
  BarChart3,
  MapPin,
  CheckCircle2,
  Code,
  Music,
  Trophy,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function LandingHero() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCreateEventClick = (e) => {
    e.preventDefault();
    if (user) {
      navigate("/create-event");
    } else {
      toast("Please log in to create an event.", { icon: "🔒" });
      navigate("/login");
    }
  };

  return (
    <div className="relative w-full overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-24 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Background Concert Crowd & Atmospheric Glow */}
      <div className="absolute right-0 top-0 bottom-0 w-full lg:w-1/2 pointer-events-none opacity-20 lg:opacity-30 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1600&auto=format&fit=crop&q=80"
          alt="Concert stage crowd"
          className="w-full h-full object-cover object-center filter saturate-150 contrast-125"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-purple-950/60 to-indigo-950/80 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/70" />
      </div>

      {/* Decorative ambient radial glows */}
      <div className="absolute top-1/4 left-10 -z-10 w-96 h-96 rounded-full bg-purple-700/20 blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 -z-10 w-96 h-96 rounded-full bg-indigo-600/15 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Headline & Action */}
          <div className="lg:col-span-7 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <h1 className="text-5xl sm:text-6xl xl:text-7xl font-extrabold text-white tracking-tight leading-[1.1]">
                Discover. Register.{" "}
                <span className="relative inline-block text-purple-400">
                  Attend.
                  <svg
                    className="absolute -bottom-2.5 left-0 w-full h-4 text-purple-500 fill-none stroke-current"
                    viewBox="0 0 250 20"
                    strokeWidth="4"
                    strokeLinecap="round"
                  >
                    <path d="M 5 14 Q 120 2 245 12" />
                  </svg>
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-slate-300 font-normal leading-relaxed max-w-2xl pt-2">
                Your all-in-one platform for discovering events, creating your own, and managing registrations with secure QR code access.
              </p>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-wrap items-center gap-4"
            >
              <Link
                to="/signup"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold shadow-lg shadow-purple-900/40 transition-all hover:scale-105 active:scale-95 text-base"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </Link>

              <button
                onClick={handleCreateEventClick}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border-2 border-purple-500/50 text-purple-300 hover:bg-purple-950/50 font-semibold transition-all hover:scale-105 active:scale-95 text-base bg-slate-900/80 backdrop-blur-sm cursor-pointer"
              >
                <Plus className="w-4 h-4 text-purple-400" />
                <span>Create Event</span>
              </button>
            </motion.div>

            {/* 4 Feature Badges */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4"
            >
              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm">
                <div className="w-8 h-8 rounded-xl bg-purple-950 border border-purple-800/50 flex items-center justify-center text-purple-400 flex-shrink-0">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">Instant</span>
                  <span className="text-[11px] text-slate-400 block">Registration</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm">
                <div className="w-8 h-8 rounded-xl bg-indigo-950 border border-indigo-800/50 flex items-center justify-center text-indigo-400 flex-shrink-0">
                  <QrCode className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">QR Code</span>
                  <span className="text-[11px] text-slate-400 block">Tickets</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm">
                <div className="w-8 h-8 rounded-xl bg-emerald-950 border border-emerald-800/50 flex items-center justify-center text-emerald-400 flex-shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">Secure &amp;</span>
                  <span className="text-[11px] text-slate-400 block">Reliable</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm">
                <div className="w-8 h-8 rounded-xl bg-pink-950 border border-pink-800/50 flex items-center justify-center text-pink-400 flex-shrink-0">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">Track</span>
                  <span className="text-[11px] text-slate-400 block">Attendance</span>
                </div>
              </div>
            </motion.div>

            {/* Bottom Category Badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex items-center gap-4 text-xs font-medium text-slate-400 pt-2"
            >
              <span className="text-slate-200 font-semibold">Event Enthusiasts:</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 hover:text-purple-400 transition-colors">
                  <Code className="w-3.5 h-3.5 text-purple-400" /> Tech
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 hover:text-pink-400 transition-colors">
                  <Music className="w-3.5 h-3.5 text-pink-400" /> Music
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 hover:text-amber-400 transition-colors">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" /> Sports
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 hover:text-indigo-400 transition-colors">
                  <Users className="w-3.5 h-3.5 text-indigo-400" /> Community
                </span>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Smartphone Mockup in Dark Aesthetics */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="relative w-[300px] sm:w-[340px]"
            >
              <div className="relative rounded-[45px] p-3.5 bg-gradient-to-b from-slate-800 via-slate-900 to-black shadow-[0_25px_60px_-15px_rgba(124,58,237,0.35)] border-4 border-slate-700">
                <div className="absolute top-7 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-950 rounded-full z-30 flex items-center justify-center border border-slate-800">
                  <div className="w-10 h-1.5 bg-slate-800 rounded-full" />
                  <div className="w-2.5 h-2.5 rounded-full bg-purple-900/80 ml-2" />
                </div>

                <div className="relative rounded-[36px] overflow-hidden bg-slate-950 text-white pb-6 pt-12 px-5 border border-slate-800">
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
                      <Calendar className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-lg font-bold tracking-tight text-white">
                      EventHub
                    </span>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-inner text-center space-y-4">
                    <div>
                      <h3 className="text-xl font-bold text-white tracking-tight">
                        Tech Fest 2026
                      </h3>
                      <p className="text-xs text-purple-300 font-medium mt-0.5">
                        Innovation Meets Inspiration
                      </p>
                    </div>

                    <div className="relative mx-auto w-44 h-44 bg-white p-3 rounded-2xl border-2 border-purple-500/40 shadow-xl flex items-center justify-center group">
                      <img
                        src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=EVENTHUB-TICKET-TECHFEST2026-RGUKT-VALID"
                        alt="Event Ticket QR Code"
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-300 font-medium text-left bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-purple-400" />
                        <span>Dec 20, 2026</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-purple-400" />
                        <span>RGUKT RK Valley</span>
                      </div>
                    </div>

                    <div className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-full bg-emerald-950/60 text-emerald-300 font-bold text-xs border border-emerald-500/40 shadow-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Valid Ticket</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -inset-4 -z-10 rounded-full bg-gradient-to-tr from-purple-600/25 to-indigo-600/25 blur-2xl pointer-events-none" />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
