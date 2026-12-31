import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Calendar,
  QrCode,
  Users,
  Sparkles,
  ArrowRight,
  Plus,
} from "lucide-react";
import SEO from "../components/SEO";
import { useAuth } from "../context/AuthContext";

export default function About() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCreateClick = (e) => {
    e.preventDefault();
    if (user) {
      navigate("/dashboard?tab=create");
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <SEO
        title="About Us – EventHub"
        description="Learn about EventHub: the modern platform to discover, attend, and host events with secure digital QR tickets."
        url="/about-us"
      />

      {/* Clean Hero */}
      <section className="pt-32 pb-16 text-center max-w-4xl mx-auto px-4 sm:px-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-950/80 text-purple-300 text-xs font-semibold border border-purple-500/30 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          About EventHub
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-tight">
          Connecting People Through{" "}
          <span className="text-purple-400">Events</span>
        </h1>
        <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          EventHub is an all-in-one platform built to make discovering, attending, and organizing events simple, fast, and accessible for everyone.
        </p>
      </section>

      {/* 3 Simple & Clean Cards */}
      <section className="pb-20 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 hover:border-purple-500/40 transition-all text-center space-y-3 shadow-xl">
            <div className="w-12 h-12 rounded-xl bg-purple-950 border border-purple-500/30 text-purple-400 flex items-center justify-center mx-auto">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Discover Events</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Find workshops, seminars, and campus fests. Search by name, category, date, or venue with instant results.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 hover:border-indigo-500/40 transition-all text-center space-y-3 shadow-xl">
            <div className="w-12 h-12 rounded-xl bg-indigo-950 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mx-auto">
              <QrCode className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Instant QR Tickets</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Register in seconds and get a verified digital QR ticket stored directly in your account for quick entry.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition-all text-center space-y-3 shadow-xl">
            <div className="w-12 h-12 rounded-xl bg-emerald-950 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Host with Ease</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Any registered user can create events, manage capacity, and scan participant QR codes right from their phone.
            </p>
          </div>
        </div>

        {/* Short & Clean Mission Banner */}
        <div className="mt-12 p-8 rounded-3xl bg-purple-950/40 border border-purple-900/60 text-center space-y-2">
          <h2 className="text-base font-bold text-purple-300">Our Mission</h2>
          <p className="text-sm text-purple-200/80 max-w-xl mx-auto leading-relaxed">
            Every user is both an attendee and a creator. We remove the complexity so communities can focus on what matters most: coming together.
          </p>
        </div>

        {/* Clean CTA */}
        <div className="mt-16 text-center space-y-4">
          <h2 className="text-2xl font-bold text-white">Ready to get started?</h2>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              to={user ? "/dashboard?tab=explore" : "/signup"}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-sm transition-all shadow-md shadow-purple-900/40"
            >
              <span>{user ? "Explore Events" : "Get Started"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              onClick={handleCreateClick}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full border border-slate-700 bg-slate-900 text-slate-300 hover:text-white hover:border-purple-500/50 font-semibold text-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-purple-400" />
              <span>Create Event</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
