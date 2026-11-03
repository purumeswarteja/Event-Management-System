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
    <div className="min-h-screen bg-gray-50/50 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Banner matching Reference Image 2 */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-700 via-indigo-600 to-purple-800 p-6 sm:p-8 text-white shadow-lg">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-white/10 to-transparent pointer-events-none" />
          <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-white/10 blur-xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2">
                Discover Amazing Events!
                <span className="text-yellow-300">⚡</span>
              </h2>
              <p className="text-purple-100 text-sm sm:text-base max-w-xl font-medium">
                Expand your knowledge and connect with fellow students
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-xs font-semibold text-white transition-colors">
                  5 New Events This Week
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-xs font-semibold text-white transition-colors">
                  ⚡ Trending Now
                </span>
              </div>
            </div>

            <div className="hidden md:flex items-center justify-center w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 shadow-inner flex-shrink-0">
              <Zap className="w-8 h-8 text-yellow-300 fill-yellow-300" />
            </div>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search events by title, description, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchEvents()}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white cursor-pointer"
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
                className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 w-full sm:w-40"
              />

              <button
                onClick={() => fetchEvents()}
                className="px-5 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold text-xs shadow-sm transition-all cursor-pointer"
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
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    categoryFilter === cat
                      ? "bg-purple-100 text-purple-800 border border-purple-300"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200/80"
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>

        {/* Featured Events Heading */}
        <div className="flex items-center gap-2 text-gray-900 pt-2">
          <Calendar className="w-5 h-5 text-purple-600" />
          <h3 className="text-xl font-bold tracking-tight">Featured Events</h3>
        </div>

        {/* Event Cards List matching Image 2 */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-44 rounded-2xl bg-white border border-gray-200 animate-pulse p-6"
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3">
            <p className="text-gray-500 font-medium">No published events found.</p>
            {user && (
              <Link
                to="/create-event"
                className="inline-block px-4 py-2 rounded-xl bg-purple-700 text-white text-xs font-semibold"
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
                  className="group bg-white border border-gray-200 hover:border-purple-300 rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                    {/* Left: Avatar + Details */}
                    <div className="flex items-start gap-4 flex-1">
                      {/* Circle Initials Avatar */}
                      <div
                        className={`w-12 h-12 rounded-full bg-gradient-to-tr ${gradient} flex items-center justify-center text-white font-bold text-sm shadow-sm flex-shrink-0 mt-0.5`}
                      >
                        {getInitials(ev.title)}
                      </div>

                      <div className="space-y-2 flex-1">
                        <div>
                          <h4 className="text-lg font-bold text-gray-900 group-hover:text-purple-700 transition-colors">
                            {ev.title}
                          </h4>
                          <p className="text-sm text-gray-500 line-clamp-2 mt-0.5 font-normal">
                            {ev.description}
                          </p>
                        </div>

                        {/* Details Row: Date, Time, Venue */}
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-500 font-medium pt-1">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-gray-400" />
                            {dateStr}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                            {ev.startTime || "10:00 AM"} - {ev.endTime || "04:00 PM"}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-gray-400" />
                            {ev.venue}
                          </span>
                        </div>

                        {/* Badges Row: Category, Level, Rating, Tags */}
                        <div className="flex flex-wrap items-center gap-2 pt-1.5">
                          <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-semibold border border-blue-100">
                            {ev.category || "Technology"}
                          </span>

                          <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[11px] font-semibold border border-amber-100">
                            Intermediate
                          </span>

                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold text-amber-600 bg-amber-50/50">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {ev.rating || 4.8}
                          </span>

                          {(ev.tags && ev.tags.length > 0
                            ? ev.tags
                            : ["Blockchain", "Cryptocurrency", "Web3"]
                          ).map((tag, tIdx) => (
                            <span
                              key={tIdx}
                              className="px-2 py-0.5 rounded-md bg-orange-50 text-orange-600 text-[11px] font-medium border border-orange-100/70"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right Side: Capacity, Countdown, Organizer, Action Button */}
                    <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between w-full lg:w-auto gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-gray-100 flex-shrink-0">
                      <div className="flex items-center gap-4 text-xs font-semibold text-gray-600">
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-gray-400" />
                          {ev.registeredCount || 0}/{ev.capacity || 100}
                        </span>

                        <span className="flex items-center gap-1 text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full font-mono text-[11px]">
                          <Clock className="w-3 h-3 text-purple-600" />
                          {formatCountdown(ev.date)}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-400 hidden sm:inline">
                          by{" "}
                          <span className="font-medium text-gray-600">
                            {ev.organizerId?.name || "Dr. Sarah Johnson"}
                          </span>
                        </span>

                        {isRegistered ? (
                          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Registered</span>
                          </span>
                        ) : (
                          <button
                            onClick={(e) => handleRegister(ev, e)}
                            disabled={registeringId === ev._id || ev.isSoldOut}
                            className="px-5 py-2 rounded-lg bg-gradient-to-r from-purple-700 to-indigo-600 hover:from-purple-800 hover:to-indigo-700 text-white text-xs font-semibold shadow-sm hover:shadow-purple-500/25 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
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
