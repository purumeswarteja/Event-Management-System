import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Calendar } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function FooterStandard() {
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  const { user } = useAuth();

  // Only visible on the public landing page, NEVER in the dashboard or when logged in
  if (user || location.pathname !== "/") {
    return null;
  }

  return (
    <footer className="w-full bg-gray-900 text-white border-t border-gray-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">EventHub</span>
            </Link>
            <p className="text-gray-400 text-xs sm:text-sm leading-relaxed max-w-sm">
              The modern MERN-stack event management system. Empowering everyone to discover, create, and manage event registrations with cryptographically secured QR code entry tickets.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-200 uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-xs text-gray-400">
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
                  Create Event
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-200 uppercase tracking-wider">Platform</h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>
                <Link to="/about-us" className="hover:text-purple-400 transition-colors">
                  About EventHub
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-purple-400 transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-purple-400 transition-colors">
                  Sign Up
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
        <div className="mt-12 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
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
