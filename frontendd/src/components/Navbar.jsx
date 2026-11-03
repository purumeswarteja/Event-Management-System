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
          ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100 py-3"
          : "bg-white/80 backdrop-blur-sm py-4 border-b border-gray-100/50"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-700 via-indigo-600 to-purple-500 flex items-center justify-center text-white shadow-md shadow-purple-500/20 group-hover:scale-105 transition-transform">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-800 via-indigo-700 to-purple-600 bg-clip-text text-transparent">
              EventHub
            </span>
          </Link>

          {/* Desktop Navigation Links - ONLY shown for guests (before login) */}
          {!user && (
            <div className="hidden md:flex items-center space-x-7 text-sm font-medium">
              <Link
                to="/"
                className={`transition-colors hover:text-purple-600 ${
                  isHomeActive
                    ? "text-purple-600 font-semibold border-b-2 border-purple-600 pb-1"
                    : "text-gray-600"
                }`}
              >
                Home
              </Link>

              <button
                onClick={handleCreateEventClick}
                className="transition-colors hover:text-purple-600 font-medium cursor-pointer text-gray-600"
              >
                Create Event
              </button>

              <Link
                to="/about-us"
                className={`transition-colors hover:text-purple-600 ${
                  location.pathname === "/about-us"
                    ? "text-purple-600 font-semibold border-b-2 border-purple-600 pb-1"
                    : "text-gray-600"
                }`}
              >
                About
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 text-purple-300 border border-purple-500/30 text-xs font-bold hover:bg-slate-800 transition-all shadow-sm"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
                    <span>Admin Console</span>
                  </Link>
                )}

                {/* User Menu Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 pl-2.5 pr-3 rounded-full border border-gray-200 hover:border-purple-300 bg-white transition-all shadow-sm cursor-pointer hover:bg-purple-50/40"
                  >
                    <img
                      src={
                        user.profileImage ||
                        `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}&backgroundColor=6366f1`
                      }
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover ring-1 ring-purple-200"
                    />
                    <span className="text-xs font-bold text-gray-800 max-w-[120px] truncate">
                      {user.name}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                  </button>

                  {isDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-56 rounded-2xl bg-white shadow-xl border border-gray-100 py-2 z-50 text-sm animate-in fade-in zoom-in-95 duration-150"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      <div className="px-4 py-2.5 border-b border-gray-100 bg-purple-50/30">
                        <p className="font-bold text-gray-900 truncate text-xs">{user.name}</p>
                        <p className="text-[11px] text-gray-500 truncate">{user.email}</p>
                      </div>

                      <Link
                        to="/dashboard?tab=profile"
                        className="flex items-center gap-2.5 px-4 py-2 text-gray-700 hover:bg-purple-50 hover:text-purple-700 text-xs font-medium"
                      >
                        <User className="w-4 h-4 text-purple-600" />
                        <span>Profile &amp; Settings</span>
                      </Link>

                      {user.role === 'admin' && (
                        <Link
                          to="/admin/dashboard"
                          className="flex items-center gap-2.5 px-4 py-2 text-purple-700 hover:bg-purple-50 text-xs font-bold"
                        >
                          <ShieldAlert className="w-4 h-4 text-purple-600" />
                          <span>Admin Dashboard</span>
                        </Link>
                      )}

                      <Link
                        to="/about-us"
                        className="flex items-center gap-2.5 px-4 py-2 text-gray-700 hover:bg-purple-50 hover:text-purple-700 text-xs font-medium"
                      >
                        <span>About EventHub</span>
                      </Link>

                      <div className="border-t border-gray-100 my-1"></div>

                      <button
                        onClick={() => logout(navigate)}
                        className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-red-500" />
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
                  className="px-4 py-1.5 rounded-lg border border-purple-200 text-purple-700 hover:bg-purple-50 font-medium text-sm transition-all"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-purple-700 to-indigo-600 text-white font-medium text-sm shadow-sm hover:shadow-purple-500/25 hover:from-purple-800 hover:to-indigo-700 transition-all hover:scale-105 active:scale-95"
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
              className="p-2 rounded-lg text-gray-600 hover:text-purple-600 hover:bg-purple-50 focus:outline-none"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top duration-200">
          {!user ? (
            <>
              <form onSubmit={handleSearchSubmit} className="relative w-full mb-3">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search events..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                />
              </form>

              <Link
                to="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700"
              >
                Home
              </Link>
              <button
                onClick={handleCreateEventClick}
                className="w-full text-left px-3 py-2 rounded-lg text-base font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700"
              >
                Create Event
              </button>
              <Link
                to="/about-us"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700"
              >
                About
              </Link>

              <div className="pt-3 border-t border-gray-100 grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-center py-2 rounded-lg border border-purple-200 text-purple-700 font-medium text-sm hover:bg-purple-50"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-center py-2 rounded-lg bg-purple-600 text-white font-medium text-sm hover:bg-purple-700"
                >
                  Sign Up
                </Link>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="px-3 py-2.5 bg-purple-50/60 rounded-xl flex items-center gap-3">
                <img
                  src={
                    user.profileImage ||
                    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}&backgroundColor=6366f1`
                  }
                  alt={user.name}
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-purple-200"
                />
                <div className="min-w-0">
                  <p className="font-bold text-sm text-gray-900 truncate">{user.name}</p>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                </div>
              </div>

              <div className="space-y-1">
                <Link
                  to="/dashboard?tab=overview"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700"
                >
                  Dashboard
                </Link>
                <Link
                  to="/dashboard?tab=profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700"
                >
                  Profile &amp; Settings
                </Link>
                <Link
                  to="/about-us"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-purple-50 hover:text-purple-700"
                >
                  About
                </Link>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    logout(navigate);
                  }}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-red-200 text-red-600 font-semibold text-xs hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
