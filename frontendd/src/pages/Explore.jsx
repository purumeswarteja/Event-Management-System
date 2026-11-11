import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams, Navigate } from "react-router-dom";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Star,
  Zap,
  Search,
  Filter,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { API_BASE_URL } from "../config";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import EventDetailsModal from "../components/EventDetailsModal";

// Helper for countdown timer
function formatCountdown(targetDate) {
  const diff = new Date(targetDate) - new Date();
  if (diff <= 0) return "Event Started";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);

  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  return `${hours}h ${minutes}m`;
}

// Helper to get initials
function getInitials(title) {
  if (!title) return "EV";
  const words = title.trim().split(" ");
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

const avatarGradients = [
  "from-blue-600 to-indigo-600",
  "from-purple-600 to-indigo-700",
  "from-emerald-600 to-teal-700",
  "from-pink-600 to-rose-700",
  "from-amber-500 to-orange-600",
];

export default function Explore() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // If user is already authenticated, redirect directly to Dashboard's Explore Events tab
  if (user) {
    const s = searchParams.toString();
    return <Navigate to={`/dashboard?tab=explore${s ? `&${s}` : ""}`} replace />;
  }

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("");
  const [userRegistrations, setUserRegistrations] = useState([]);
  const [registeringId, setRegisteringId] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async (overrideParams = {}) => {
    try {
      setLoading(true);
      const sQuery = overrideParams.search !== undefined ? overrideParams.search : searchQuery;
      const cat = overrideParams.category !== undefined ? overrideParams.category : categoryFilter;
      const dt = overrideParams.dateFilter !== undefined ? overrideParams.dateFilter : dateFilter;
      const loc = overrideParams.location !== undefined ? overrideParams.location : locationFilter;

      const query = new URLSearchParams();
      if (sQuery) query.append("search", sQuery);
      if (cat && cat !== "All") query.append("category", cat);
      if (dt && dt !== "all") query.append("dateFilter", dt);
      if (loc) query.append("location", loc);

      const res = await fetch(`${API_BASE_URL}/api/events?${query.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setEvents(data.events || []);
      }
    } catch (err) {
      console.error("Failed to load events", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserRegistrations = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await fetch(`${API_BASE_URL}/api/registrations/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const activeIds = (data.registrations || [])
          .filter((r) => r.status !== "cancelled")
          .map((r) => (r.eventId?._id ? r.eventId._id.toString() : r.eventId.toString()));
        setUserRegistrations(activeIds);
      }
    } catch (err) {
      console.error("Error fetching registrations:", err);
    }
  };

  const handleRegister = async (event, e) => {
    e.stopPropagation();
    if (!user) {
      toast("Please log in to register for events.", { icon: "🔒" });
      navigate("/login");
      return;
    }

    if (userRegistrations.includes(event._id.toString())) {
      navigate("/dashboard?tab=tickets");
      return;
    }

    if (
      event.organizerId &&
      (event.organizerId._id === user.id || event.organizerId === user.id)
    ) {
      toast.error("You cannot register for your own event.");
      return;
    }

    try {
      setRegisteringId(event._id);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/registrations/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ eventId: event._id }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Registration successful! Your QR ticket is ready.");
        setUserRegistrations((prev) => [...prev, event._id.toString()]);
        setEvents((prev) =>
          prev.map((ev) =>
            ev._id === event._id
              ? { ...ev, registeredCount: (ev.registeredCount || 0) + 1 }
              : ev
          )
        );
      } else {
        toast.error(data.message || "Registration failed.");
      }
    } catch (err) {
      toast.error("An error occurred during registration.");
    } finally {
      setRegisteringId(null);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEvents();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Banner matching Reference Image 2 */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 p-6 sm:p-8 text-white shadow-xl border border-purple-500/20">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-white/10 to-transparent pointer-events-none" />
          <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-purple-500/10 blur-xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2">
                Discover Amazing Events!
                <span className="text-yellow-300">⚡</span>
              </h2>
              <p className="text-purple-200 text-sm sm:text-base max-w-xl font-medium">
                Expand your knowledge and connect with fellow students
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm text-xs font-semibold text-white transition-colors border border-white/10">
                  5 New Events This Week
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm text-xs font-semibold text-white transition-colors border border-white/10">
                  ⚡ Trending Now
                </span>
              </div>
            </div>

            <div className="hidden md:flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 shadow-inner flex-shrink-0">
              <Zap className="w-8 h-8 text-yellow-300 fill-yellow-300" />
            </div>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-800 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search events by title, description, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchEvents()}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <select
                value={dateFilter}
                onChange={(e) => {
                  const newDate = e.target.value;
                  setDateFilter(newDate);
                  fetchEvents({ dateFilter: newDate });
                }}
                className="px-3 py-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer"
              >
                <option value="all">📅 All Dates</option>
                <option value="today">Today</option>
                <option value="thisWeek">This Week</option>
                <option value="upcoming">Upcoming</option>
              </select>

              <input
                type="text"
                placeholder="Filter by location..."
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchEvents()}
                className="px-3 py-2.5 rounded-xl border border-slate-800 bg-slate-950 text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 w-full sm:w-40"
              />

              <button
                onClick={() => fetchEvents()}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs shadow-md transition-all cursor-pointer"
              >
                Filter
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {["All", "Technology", "Cultural", "Academic", "Sports", "Music", "Workshop", "General"].map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setCategoryFilter(cat);
                    fetchEvents({ category: cat });
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    categoryFilter === cat
                      ? "bg-purple-600 text-white shadow-md shadow-purple-900/40"
                      : "bg-slate-800/80 text-slate-300 hover:bg-slate-700/80 border border-slate-700/50"
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>

        {/* Featured Events Heading */}
        <div className="flex items-center gap-2 text-white pt-2">
          <Calendar className="w-5 h-5 text-purple-400" />
          <h3 className="text-xl font-bold tracking-tight">Featured Events</h3>
        </div>

        {/* Event Cards List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-44 rounded-3xl bg-slate-900 border border-slate-800 animate-pulse p-6"
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="bg-slate-900 rounded-3xl border border-slate-800 p-12 text-center space-y-3">
            <p className="text-slate-400 font-medium">No published events found.</p>
            {user && (
              <Link
                to="/create-event"
                className="inline-block px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold shadow-md"
              >
                Create an Event
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((ev, idx) => {
              const isRegistered = userRegistrations.includes(ev._id.toString());
              const gradient = avatarGradients[idx % avatarGradients.length];
              const dateStr = ev.date
                ? new Date(ev.date).toLocaleDateString("en-CA")
                : "2026-11-20";

              return (
                <div
                  key={ev._id}
                  onClick={() => setSelectedEvent(ev)}
                  className="group bg-slate-900 border border-slate-800 hover:border-purple-500/50 rounded-3xl p-5 sm:p-6 shadow-xl transition-all cursor-pointer"
                >
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                    {/* Left: Avatar + Details */}
                    <div className="flex items-start gap-4 flex-1">
                      {/* Circle Initials Avatar */}
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${gradient} flex items-center justify-center text-white font-bold text-sm shadow-md flex-shrink-0 mt-0.5`}
                      >
                        {getInitials(ev.title)}
                      </div>

                      <div className="space-y-2 flex-1">
                        <div>
                          <h4 className="text-lg font-bold text-white group-hover:text-purple-300 transition-colors">
                            {ev.title}
                          </h4>
                          <p className="text-sm text-slate-400 line-clamp-2 mt-0.5 font-normal">
                            {ev.description}
                          </p>
                        </div>

                        {/* Details Row: Date, Time, Venue */}
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400 font-medium pt-1">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-500" />
                            {dateStr}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-500" />
                            {ev.startTime || "10:00 AM"} - {ev.endTime || "04:00 PM"}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-500" />
                            {ev.venue}
                          </span>
                        </div>

                        {/* Badges Row: Category, Level, Rating, Tags */}
                        <div className="flex flex-wrap items-center gap-2 pt-1.5">
                          <span className="px-2.5 py-0.5 rounded-lg bg-blue-950/80 text-blue-300 text-[11px] font-semibold border border-blue-800/50">
                            {ev.category || "Technology"}
                          </span>

                          <span className="px-2.5 py-0.5 rounded-lg bg-amber-950/80 text-amber-300 text-[11px] font-semibold border border-amber-800/50">
                            Intermediate
                          </span>

                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold text-amber-400 bg-amber-950/40 border border-amber-900/40">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {ev.rating || 4.8}
                          </span>

                          {(ev.tags && ev.tags.length > 0
                            ? ev.tags
                            : ["Blockchain", "Cryptocurrency", "Web3"]
                          ).map((tag, tIdx) => (
                            <span
                              key={tIdx}
                              className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-medium border border-slate-700/60"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right Side: Capacity, Countdown, Organizer, Action Button */}
                    <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between w-full lg:w-auto gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800 flex-shrink-0">
                      <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-slate-500" />
                          {ev.registeredCount || 0}/{ev.capacity || 100}
                        </span>

                        <span className="flex items-center gap-1 text-purple-300 bg-purple-950/80 border border-purple-800/50 px-2.5 py-0.5 rounded-full font-mono text-[11px]">
                          <Clock className="w-3 h-3 text-purple-400" />
                          {formatCountdown(ev.date)}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 hidden sm:inline">
                          by{" "}
                          <span className="font-medium text-slate-300">
                            {ev.organizerId?.name || "Organizer"}
                          </span>
                        </span>

                        {isRegistered ? (
                          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-950/80 text-emerald-300 text-xs font-bold border border-emerald-800/60">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Registered</span>
                          </span>
                        ) : (
                          <button
                            onClick={(e) => handleRegister(ev, e)}
                            disabled={registeringId === ev._id || ev.isSoldOut}
                            className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-purple-900/40 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
                          >
                            {registeringId === ev._id
                              ? "Registering..."
                              : ev.isSoldOut
                              ? "Sold Out"
                              : "Register Now"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      <EventDetailsModal
        event={selectedEvent}
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        isRegistered={
          selectedEvent &&
          userRegistrations.includes(selectedEvent._id?.toString())
        }
        onRegistrationSuccess={() => {
          fetchEvents();
          if (user) fetchUserRegistrations();
        }}
        onViewTicket={() => {
          navigate("/dashboard?tab=tickets");
        }}
      />
    </div>
  );
}
