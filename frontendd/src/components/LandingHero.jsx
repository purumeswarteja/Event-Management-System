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
    <div className="relative w-full overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-24 bg-gradient-to-b from-purple-50/50 via-white to-gray-50/30">
      {/* Background Concert Crowd & Atmospheric Glow */}
      <div className="absolute right-0 top-0 bottom-0 w-full lg:w-1/2 pointer-events-none opacity-20 lg:opacity-30 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1600&auto=format&fit=crop&q=80"
          alt="Concert stage crowd"
          className="w-full h-full object-cover object-center filter saturate-150 contrast-125"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white via-purple-900/40 to-indigo-950/70 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-white/40" />
      </div>

      {/* Decorative ambient radial glows */}
      <div className="absolute top-1/4 left-10 -z-10 w-96 h-96 rounded-full bg-purple-300/30 blur-3xl" />
      <div className="absolute top-1/3 right-1/4 -z-10 w-96 h-96 rounded-full bg-indigo-400/20 blur-3xl" />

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
              <h1 className="text-5xl sm:text-6xl xl:text-7xl font-extrabold text-gray-900 tracking-tight leading-[1.1]">
                Discover. Register.{" "}
                <span className="relative inline-block text-purple-700">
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

              <p className="text-lg sm:text-xl text-gray-600 font-normal leading-relaxed max-w-2xl pt-2">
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
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-purple-700 via-indigo-600 to-purple-600 hover:from-purple-800 hover:to-indigo-700 text-white font-semibold shadow-lg shadow-purple-600/30 transition-all hover:scale-105 active:scale-95 text-base"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </Link>

              <button
                onClick={handleCreateEventClick}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border-2 border-purple-600/80 text-purple-700 hover:bg-purple-50/70 font-semibold transition-all hover:scale-105 active:scale-95 text-base bg-white/80 backdrop-blur-sm cursor-pointer"
              >
                <Plus className="w-5 h-5 text-purple-600" />
                <span>Create Event</span>
              </button>
            </motion.div>

            {/* 4 Feature Badges matching Screenshot 1 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2"
            >
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/90 border border-gray-100 shadow-sm backdrop-blur-sm">
                <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 flex-shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div className="leading-tight">
                  <span className="text-xs font-semibold text-gray-800 block">Instant</span>
                  <span className="text-[11px] text-gray-500 block">Registration</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/90 border border-gray-100 shadow-sm backdrop-blur-sm">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 flex-shrink-0">
                  <QrCode className="w-5 h-5" />
                </div>
                <div className="leading-tight">
                  <span className="text-xs font-semibold text-gray-800 block">QR Code</span>
                  <span className="text-[11px] text-gray-500 block">Tickets</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/90 border border-gray-100 shadow-sm backdrop-blur-sm">
                <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 flex-shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="leading-tight">
                  <span className="text-xs font-semibold text-gray-800 block">Secure &amp;</span>
                  <span className="text-[11px] text-gray-500 block">Reliable</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/90 border border-gray-100 shadow-sm backdrop-blur-sm">
                <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 flex-shrink-0">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div className="leading-tight">
                  <span className="text-xs font-semibold text-gray-800 block">Track</span>
                  <span className="text-[11px] text-gray-500 block">Attendance</span>
                </div>
              </div>
            </motion.div>

            {/* Bottom Category Badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex items-center gap-4 text-xs font-medium text-gray-500 pt-2"
            >
              <span className="text-gray-700 font-semibold">Event Enthusiasts:</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 hover:text-purple-600 transition-colors">
                  <Code className="w-3.5 h-3.5 text-purple-600" /> Tech
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 hover:text-purple-600 transition-colors">
                  <Music className="w-3.5 h-3.5 text-pink-600" /> Music
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 hover:text-purple-600 transition-colors">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" /> Sports
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 hover:text-purple-600 transition-colors">
                  <Users className="w-3.5 h-3.5 text-indigo-600" /> Community
                </span>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Smartphone Mockup from Screenshot 1 */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="relative w-[300px] sm:w-[340px]"
            >
              <div className="relative rounded-[45px] p-3.5 bg-gradient-to-b from-gray-900 via-gray-800 to-black shadow-[0_25px_60px_-15px_rgba(79,70,229,0.4)] border-4 border-gray-700">
                <div className="absolute top-7 left-1/2 -translate-x-1/2 w-28 h-4 bg-gray-950 rounded-full z-30 flex items-center justify-center">
                  <div className="w-10 h-1.5 bg-gray-800 rounded-full" />
                  <div className="w-2.5 h-2.5 rounded-full bg-indigo-950/80 ml-2" />
                </div>

                <div className="relative rounded-[36px] overflow-hidden bg-white text-gray-900 pb-6 pt-12 px-5 border border-gray-100">
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-700 to-indigo-600 flex items-center justify-center text-white shadow-sm">
                      <Calendar className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-lg font-bold tracking-tight text-purple-900">
                      EventHub
                    </span>
                  </div>

                  <div className="bg-gradient-to-b from-purple-50/40 via-white to-purple-50/20 border border-purple-100 rounded-2xl p-5 shadow-sm text-center space-y-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 tracking-tight">
                        Tech Fest 2026
                      </h3>
                      <p className="text-xs text-gray-500 font-medium mt-0.5">
                        Innovation Meets Inspiration
                      </p>
                    </div>

                    <div className="relative mx-auto w-44 h-44 bg-white p-3 rounded-2xl border border-gray-100 shadow-md flex items-center justify-center group">
                      <img
                        src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=EVENTHUB-TICKET-TECHFEST2026-RGUKT-VALID"
                        alt="Event Ticket QR Code"
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="space-y-1.5 text-xs text-gray-600 font-medium text-left bg-gray-50/70 p-3 rounded-xl border border-gray-100">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-purple-600" />
                        <span>Dec 20, 2026</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-purple-600" />
                        <span>RGUKT RK Valley</span>
                      </div>
                    </div>

                    <div className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-xs border border-emerald-200/80 shadow-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Valid Ticket</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -inset-4 -z-10 rounded-full bg-gradient-to-tr from-purple-600/30 to-indigo-600/30 blur-2xl" />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
