import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Calendar,
  Search,
  PlusCircle,
  LayoutDashboard,
  Ticket,
  ClipboardList,
  CalendarDays,
  User,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // If on Admin routes, AdminDashboard / AdminLogin have their own dedicated aligned navbar
  if (location.pathname.startsWith("/admin")) {
    return null;
  }

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      if (user) {
        navigate(`/dashboard?tab=explore&search=${encodeURIComponent(searchQuery.trim())}`);
      } else {
        navigate(`/explore?search=${encodeURIComponent(searchQuery.trim())}`);
      }
      setSearchQuery("");
      setIsMobileMenuOpen(false);
    }
  };

  const handleCreateEventClick = (e) => {
    e.preventDefault();
    if (user) {
      navigate("/dashboard?tab=create");
    } else {
      toast("Please log in to create an event.", { icon: "🔒" });
      navigate("/login");
    }
    setIsMobileMenuOpen(false);
  };

  const isHomeActive = user
    ? location.pathname === "/dashboard" && (!location.search || location.search.includes("overview"))
    : location.pathname === "/";

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-slate-950/95 backdrop-blur-md shadow-lg shadow-black/40 border-b border-slate-800/80 py-3"
          : "bg-slate-950/80 backdrop-blur-sm py-4 border-b border-slate-800/50"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-purple-500 flex items-center justify-center text-white shadow-lg shadow-purple-900/40 group-hover:scale-105 transition-transform border border-purple-400/20">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
              EventHub
            </span>
          </Link>

          {/* Desktop Navigation Links - Shown for guests */}
          {!user && (
            <div className="hidden md:flex items-center space-x-7 text-sm font-medium">
              <Link
                to="/"
                className={`transition-colors hover:text-purple-400 ${
                  isHomeActive
                    ? "text-purple-400 font-semibold border-b-2 border-purple-500 pb-1"
                    : "text-slate-300"
                }`}
              >
                Home
              </Link>

              <button
                onClick={handleCreateEventClick}
                className="transition-colors hover:text-purple-400 font-medium cursor-pointer text-slate-300"
              >
                Create Event
              </button>

              <Link
                to="/about-us"
                className={`transition-colors hover:text-purple-400 ${
                  location.pathname === "/about-us"
                    ? "text-purple-400 font-semibold border-b-2 border-purple-500 pb-1"
                    : "text-slate-300"
                }`}
              >
                About
              </Link>

              <Link
                to="/admin/login"
                className={`transition-colors hover:text-purple-300 flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-purple-500/30 text-xs font-semibold ${
                  location.pathname === "/admin/login"
                    ? "text-purple-300 border-purple-500"
                    : "text-slate-400"
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
                <span>Admin</span>
              </Link>
            </div>
          )}

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2.5">
                {user.role === 'admin' && (
                  <Link
                    to="/admin/dashboard"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 text-purple-300 border border-purple-500/40 text-xs font-bold hover:bg-slate-800 transition-all shadow-md shadow-purple-950/50"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
                    <span>Admin Console</span>
                  </Link>
                )}

                {/* User Menu Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 pl-2.5 pr-3 rounded-full border border-slate-800 hover:border-purple-500/50 bg-slate-900/90 transition-all shadow-md cursor-pointer hover:bg-slate-800"
                  >
                    <img
                      src={
                        user.profileImage ||
                        `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}&backgroundColor=6366f1`
                      }
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover ring-1 ring-purple-500/40"
                    />
                    <span className="text-xs font-bold text-slate-200 max-w-[120px] truncate">
                      {user.name}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {isDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-56 rounded-2xl bg-slate-900 shadow-2xl border border-slate-800 py-2 z-50 text-sm animate-in fade-in zoom-in-95 duration-150"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-950/60">
                        <p className="font-bold text-slate-100 truncate text-xs">{user.name}</p>
                        <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                      </div>

                      <Link
                        to="/dashboard?tab=profile"
                        className="flex items-center gap-2.5 px-4 py-2 text-slate-300 hover:bg-slate-800 hover:text-purple-300 text-xs font-medium"
                      >
                        <User className="w-4 h-4 text-purple-400" />
                        <span>Profile &amp; Settings</span>
                      </Link>

                      {user.role === 'admin' && (
                        <Link
                          to="/admin/dashboard"
                          className="flex items-center gap-2.5 px-4 py-2 text-purple-300 hover:bg-slate-800 text-xs font-bold"
                        >
                          <ShieldAlert className="w-4 h-4 text-purple-400" />
                          <span>Admin Dashboard</span>
                        </Link>
                      )}

                      <Link
                        to="/about-us"
                        className="flex items-center gap-2.5 px-4 py-2 text-slate-300 hover:bg-slate-800 hover:text-purple-300 text-xs font-medium"
                      >
                        <span>About EventHub</span>
                      </Link>

                      <div className="border-t border-slate-800 my-1"></div>

                      <button
                        onClick={() => logout(navigate)}
                        className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-rose-400 hover:bg-rose-950/30 text-xs font-semibold cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-rose-400" />
                        <span>Log out</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="px-4 py-1.5 rounded-xl border border-slate-700 text-slate-200 hover:text-white hover:border-purple-500/60 hover:bg-slate-900 font-medium text-xs sm:text-sm transition-all"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-medium text-xs sm:text-sm shadow-md shadow-purple-900/40 hover:from-purple-500 hover:to-indigo-500 transition-all hover:scale-105 active:scale-95"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 focus:outline-none"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top duration-200">
          {!user ? (
            <>
              <form onSubmit={handleSearchSubmit} className="relative w-full mb-3">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search events..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </form>

              <Link
                to="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                Home
              </Link>
              <button
                onClick={handleCreateEventClick}
                className="w-full text-left px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                Create Event
              </button>
              <Link
                to="/about-us"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                About
              </Link>
              <Link
                to="/admin/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-base font-medium text-purple-300 hover:bg-slate-800"
              >
                <ShieldAlert className="w-4 h-4 text-purple-400" />
                <span>Admin Portal</span>
              </Link>
              <div className="pt-2 flex items-center gap-3">
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 rounded-xl border border-slate-700 text-slate-200 text-sm font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 rounded-xl bg-purple-600 text-white text-sm font-semibold"
                >
                  Sign Up
                </Link>
              </div>
            </>
          ) : (
            <div className="space-y-1">
              <Link
                to="/dashboard?tab=overview"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                Dashboard Overview
              </Link>
              <Link
                to="/dashboard?tab=explore"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                Explore Events
              </Link>
              <Link
                to="/dashboard?tab=tickets"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                My QR Tickets
              </Link>
              <Link
                to="/dashboard?tab=my-events"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                My Created Events
              </Link>
              {user.role === 'admin' && (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold text-purple-300 hover:bg-slate-800"
                >
                  <ShieldAlert className="w-4 h-4 text-purple-400" />
                  <span>Admin Dashboard</span>
                </Link>
              )}
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  logout(navigate);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-rose-400 hover:bg-rose-950/30"
              >
                Log Out
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
