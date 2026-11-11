import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Calendar } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  const { user } = useAuth();

  // Hide on admin routes or when user is in the interactive dashboard
  if (location.pathname.startsWith("/admin") || (user && location.pathname.startsWith("/dashboard"))) {
    return null;
  }

  return (
    <footer className="w-full bg-slate-950 text-slate-400 border-t border-slate-800/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md border border-purple-400/20">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">EventHub</span>
            </Link>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-sm">
              The modern MERN-stack event management and moderation system. Empowering organizers and participants with cryptographically verified QR code entry tickets and fraud protection.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/" className="hover:text-purple-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-purple-400 transition-colors">
                  Get Started
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-purple-400 transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Platform</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/about-us" className="hover:text-purple-400 transition-colors">
                  About EventHub
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-purple-400 transition-colors flex items-center gap-1">
                  <span>Admin Portal</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {currentYear} EventHub Platform. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/about-us" className="hover:text-purple-400 transition-colors">
              About
            </Link>
            <span>Secured with QR SHA-256</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
