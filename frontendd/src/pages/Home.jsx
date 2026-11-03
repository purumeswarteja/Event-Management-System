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
    <div className="min-h-screen bg-white">
      <SEO
        title="EventHub – MERN Event Management System with QR Code Registration"
        description="Discover, register, and organize events with secure cryptographic QR code ticketing and live attendance tracking."
        url="/"
      />

      {/* Hero Section matching Screenshot 1 */}
      <LandingHero />

      {/* How It Works Section */}
      <section className="py-20 bg-gradient-to-b from-gray-50/50 via-white to-gray-50/50 border-t border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-600 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
              Simple 3-Step Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              How EventHub Works
            </h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              From finding amazing events to effortless check-in with your unique QR ticket.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="relative p-8 rounded-3xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all text-center space-y-4 group">
              <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xl mx-auto group-hover:scale-110 transition-transform">
                1
              </div>
              <h3 className="text-lg font-bold text-gray-900">Discover or Create</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Explore a rich catalog of tech workshops, cultural fests, and hackathons—or publish your own event in minutes with customizable capacities.
              </p>
            </div>

            <div className="relative p-8 rounded-3xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all text-center space-y-4 group">
              <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xl mx-auto group-hover:scale-110 transition-transform">
                2
              </div>
              <h3 className="text-lg font-bold text-gray-900">Instant QR Registration</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Register with a single click. EventHub generates a cryptographically secured unique QR ticket token with sha256 protection.
              </p>
            </div>

            <div className="relative p-8 rounded-3xl bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all text-center space-y-4 group">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xl mx-auto group-hover:scale-110 transition-transform">
                3
              </div>
              <h3 className="text-lg font-bold text-gray-900">Scan &amp; Check-In</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Organizers scan tickets using any smartphone or webcam. Real-time verification prevents duplicate entries and computes live attendance analytics.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              Built for Organizers &amp; Participants
            </h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              Every registered user has full power to host events, manage tickets, and track attendance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-gray-50/80 border border-gray-100 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-gray-900">Smart Discovery</h4>
              <p className="text-xs text-gray-500">
                Filter by category, upcoming dates, and location to find exactly what interests you.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gray-50/80 border border-gray-100 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-gray-900">Cryptographic Tickets</h4>
              <p className="text-xs text-gray-500">
                Tamper-proof 32-byte tokens hashed with SHA-256 in MongoDB for maximum security.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gray-50/80 border border-gray-100 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-gray-900">Race-Condition Safe</h4>
              <p className="text-xs text-gray-500">
                Atomic MongoDB check-ins eliminate double entries, even with parallel door scanners.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gray-50/80 border border-gray-100 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-sm text-gray-900">Live Attendance Reports</h4>
              <p className="text-xs text-gray-500">
                Monitor turn-out percentages, checked-in timestamps, and download one-click CSV reports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call To Action Banner */}
      <section className="py-16 bg-gradient-to-r from-purple-800 via-indigo-700 to-purple-900 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to experience seamless event management?
          </h2>
          <p className="text-purple-100 text-sm max-w-xl mx-auto">
            Join EventHub today to register for exciting campus events or organize your own community workshop.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              to="/signup"
              className="px-8 py-3.5 rounded-full bg-white text-purple-900 font-bold text-sm hover:bg-purple-50 transition-all hover:scale-105 shadow-lg"
            >
              Get Started Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
