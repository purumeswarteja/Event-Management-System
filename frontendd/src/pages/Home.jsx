import React from "react";
import { Link, Navigate } from "react-router-dom";
import {
  Calendar,
  QrCode,
  ShieldCheck,
  BarChart3,
  Search,
  CheckCircle2,
  ArrowRight,
  Compass,
} from "lucide-react";
import SEO from "../components/SEO";
import LandingHero from "../components/LandingHero";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  // If user is logged in, immediately redirect to their User Dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <SEO
        title="EventHub – MERN Event Management & Moderation System"
        description="Discover, register, and organize events with secure cryptographic QR code ticketing and live attendance tracking."
        url="/"
      />

      {/* Hero Section */}
      <LandingHero />

      {/* How It Works Section */}
      <section className="py-20 bg-slate-900/50 border-t border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-300 bg-purple-950/80 px-3 py-1 rounded-full border border-purple-500/30">
              Simple 3-Step Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              How EventHub Works
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              From finding amazing events to effortless check-in with your unique QR ticket.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="relative p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl hover:border-purple-500/50 transition-all text-center space-y-4 group">
              <div className="w-14 h-14 rounded-2xl bg-purple-950 border border-purple-500/40 text-purple-300 flex items-center justify-center font-bold text-xl mx-auto group-hover:scale-110 transition-transform">
                1
              </div>
              <h3 className="text-lg font-bold text-white">Discover or Create</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Explore a rich catalog of tech workshops, cultural fests, and hackathons—or publish your own event in minutes with customizable capacities.
              </p>
            </div>

            <div className="relative p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl hover:border-indigo-500/50 transition-all text-center space-y-4 group">
              <div className="w-14 h-14 rounded-2xl bg-indigo-950 border border-indigo-500/40 text-indigo-300 flex items-center justify-center font-bold text-xl mx-auto group-hover:scale-110 transition-transform">
                2
              </div>
              <h3 className="text-lg font-bold text-white">Instant QR Registration</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Register with a single click. EventHub generates a cryptographically secured unique QR ticket token with sha256 protection.
              </p>
            </div>

            <div className="relative p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl hover:border-emerald-500/50 transition-all text-center space-y-4 group">
              <div className="w-14 h-14 rounded-2xl bg-emerald-950 border border-emerald-500/40 text-emerald-300 flex items-center justify-center font-bold text-xl mx-auto group-hover:scale-110 transition-transform">
                3
              </div>
              <h3 className="text-lg font-bold text-white">Scan &amp; Check-In</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Organizers scan tickets using any smartphone or webcam. Real-time verification prevents duplicate entries and computes live attendance analytics.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Built for Organizers &amp; Participants
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Every registered user has full power to host events, manage tickets, and track attendance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 hover:border-purple-500/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-purple-950 border border-purple-500/30 text-purple-400 flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-white">Curated Discovery</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Search and filter through approved campus events by date, category, and venue.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 hover:border-indigo-500/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-white">QR Code Tickets</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Download high-res PNG tickets with embedded QR verification tokens anytime.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 hover:border-emerald-500/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-white">Fraud Prevention</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Admin moderation approval workflow protects community members from fake listings.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 hover:border-pink-500/40 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-pink-950 border border-pink-500/30 text-pink-400 flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-white">Live Attendance</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                In-app camera scanner verifies tickets instantly with duplicate entry protection.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
