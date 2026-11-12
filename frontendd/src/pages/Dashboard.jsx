import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  ClipboardList,
  Ticket,
  PlusCircle,
  CalendarDays,
  User,
  LogOut,
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  BadgeCheck,
  QrCode,
  Edit,
  Trash2,
  Share2,
  Download,
  Filter,
  Eye,
  Check,
  ChevronRight,
  TrendingUp,
  Radio,
  FileSpreadsheet,
  Lock,
  Globe,
  Zap,
  Star,
  Camera,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config";
import toast from "react-hot-toast";

// Modals
import EventDetailsModal from "../components/EventDetailsModal";
import TicketModal from "../components/TicketModal";
import QRScannerModal from "../components/QRScannerModal";
import AttendanceReportModal from "../components/AttendanceReportModal";

export default function Dashboard() {
  const { user, logout, setUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Active tab: 'overview', 'explore', 'registrations', 'tickets', 'create', 'my-events', 'profile'
  const activeTab = searchParams.get("tab") || "overview";

  const setTab = (tab) => {
    setSearchParams({ tab });
  };

  // -------------------------------------------------------------
  // Data States
  // -------------------------------------------------------------
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Explore Events state
  const [exploreEvents, setExploreEvents] = useState([]);
  const [exploreLoading, setExploreLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("");
  const [registeringId, setRegisteringId] = useState(null);

  // My Registrations & Tickets state
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [myTickets, setMyTickets] = useState([]);
  const [registrationsLoading, setRegistrationsLoading] = useState(false);

  // My Events state
  const [myEvents, setMyEvents] = useState([]);
  const [myEventsLoading, setMyEventsLoading] = useState(false);

  // Selected items for modals
  const [selectedEventDetails, setSelectedEventDetails] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [scannerEvent, setScannerEvent] = useState(null);
  const [attendanceEventId, setAttendanceEventId] = useState(null);

  // Edit Event state
  const [editingEvent, setEditingEvent] = useState(null);

  // Form State for Create / Edit Event (clean without default pre-filled values)
  const [eventForm, setEventForm] = useState({
    title: "",
    description: "",
    category: "",
    banner: "",
    date: "",
    startTime: "",
    endTime: "",
    venue: "",
    capacity: "",
    registrationDeadline: "",
    visibility: "public",
    status: "published",
    tags: "",
  });
  const [creatingLoading, setCreatingLoading] = useState(false);

  // Profile Form state
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profileImage, setProfileImage] = useState(user?.profileImage || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);

  // -------------------------------------------------------------
  // Initial Effects
  // -------------------------------------------------------------
  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfileImage(user.profileImage);
    }
  }, [user]);

  useEffect(() => {
    fetchDashboardStats();
    fetchMyRegistrationsAndTickets();
    if (activeTab === "explore") fetchExploreEvents();
    if (activeTab === "my-events") fetchMyEvents();
  }, [activeTab]);

  // -------------------------------------------------------------
  // Fetch Functions
  // -------------------------------------------------------------
  const fetchDashboardStats = async () => {
    try {
      setStatsLoading(true);
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await fetch(`${API_BASE_URL}/api/users/dashboard-stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Dashboard stats error:", err);
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchExploreEvents = async (overrideParams = {}) => {
    try {
      setExploreLoading(true);
      const sQuery = overrideParams.search !== undefined ? overrideParams.search : searchQuery;
      const cat = overrideParams.category !== undefined ? overrideParams.category : categoryFilter;
      const dt = overrideParams.dateFilter !== undefined ? overrideParams.dateFilter : dateFilter;
      const loc = overrideParams.location !== undefined ? overrideParams.location : locationFilter;

      const queryParams = new URLSearchParams();
      if (sQuery) queryParams.append("search", sQuery);
      if (cat && cat !== "All") queryParams.append("category", cat);
      if (dt && dt !== "all") queryParams.append("dateFilter", dt);
      if (loc) queryParams.append("location", loc);

      const res = await fetch(`${API_BASE_URL}/api/events?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setExploreEvents(data.events || []);
      }
    } catch (err) {
      console.error("Explore events error:", err);
    } finally {
      setExploreLoading(false);
    }
  };

  const fetchMyRegistrationsAndTickets = async () => {
    try {
      setRegistrationsLoading(true);
      const token = localStorage.getItem("token");
      if (!token) return;
      const [regRes, ticketRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/registrations/me`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_BASE_URL}/api/registrations/tickets`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (regRes.ok) {
        const regData = await regRes.json();
        setMyRegistrations(regData.registrations || []);
      }

      if (ticketRes.ok) {
        const ticketData = await ticketRes.json();
        setMyTickets(ticketData.tickets || []);
      }
    } catch (err) {
      console.error("Failed to load user registrations:", err);
    } finally {
      setRegistrationsLoading(false);
    }
  };

  const handleDirectRegister = async (ev, e) => {
    if (e) e.stopPropagation();

    // Check if user is organizer
    const isOrganizer = ev.organizerId && (ev.organizerId._id === user?.id || ev.organizerId === user?.id);
    if (isOrganizer) {
      toast.error("You cannot register for your own event.");
      return;
    }

    try {
      setRegisteringId(ev._id);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/registrations/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ eventId: ev._id }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Successfully registered! Your QR Ticket is ready.");
        // Refresh local registrations & tickets
        await fetchMyRegistrationsAndTickets();
        fetchDashboardStats();
        fetchExploreEvents();

        // Open ticket modal directly
        if (data.ticket) {
          setSelectedTicket(data.ticket);
        }
      } else {
        toast.error(data.message || "Registration failed.");
      }
    } catch (err) {
      toast.error("Error connecting to server.");
    } finally {
      setRegisteringId(null);
    }
  };

  const fetchMyEvents = async () => {
    try {
      setMyEventsLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/events/my-events`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMyEvents(data.events || []);
      }
    } catch (err) {
      console.error("Error fetching my events:", err);
    } finally {
      setMyEventsLoading(false);
    }
  };

  // -------------------------------------------------------------
  // Event Actions (Register, Cancel Reg, Create, Delete, Publish)
  // -------------------------------------------------------------
  const handleCancelRegistration = async (regId) => {
    if (!window.confirm("Are you sure you want to cancel this registration?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/registrations/${regId}/cancel`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        toast.success("Registration cancelled successfully.");
        fetchMyRegistrationsAndTickets();
        fetchDashboardStats();
      } else {
        const err = await res.json();
        toast.error(err.message || "Failed to cancel registration.");
      }
    } catch (e) {
      toast.error("Error cancelling registration.");
    }
  };

  const handleCreateOrUpdateEvent = async () => {
    if (!eventForm.title || !eventForm.description || !eventForm.date || !eventForm.venue || !eventForm.capacity || !eventForm.registrationDeadline) {
      toast.error("Please fill in all required fields.");
      return;
    }

    try {
      setCreatingLoading(true);
      const token = localStorage.getItem("token");

      const payload = {
        ...eventForm,
        visibility: "public",
        status: "published",
        capacity: Number(eventForm.capacity),
      };

      const url = editingEvent
        ? `${API_BASE_URL}/api/events/${editingEvent._id}`
        : `${API_BASE_URL}/api/events`;
      const method = editingEvent ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || (editingEvent ? "Event updated!" : "Event published!"));
        setEditingEvent(null);
        resetEventForm();
        setTab("my-events");
        fetchMyEvents();
        fetchDashboardStats();
      } else {
        toast.error(data.message || "Action failed.");
      }
    } catch (err) {
      toast.error("Network error saving event.");
    } finally {
      setCreatingLoading(false);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event? This will also remove all associated registrations.")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/events/${eventId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        toast.success("Event deleted successfully.");
        fetchMyEvents();
        fetchDashboardStats();
      } else {
        const err = await res.json();
        toast.error(err.message || "Failed to delete event.");
      }
    } catch (err) {
      toast.error("Error deleting event.");
    }
  };

  const handlePublishDraft = async (eventId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/events/${eventId}/publish`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Event published! It is now live in Explore Events.");
        fetchMyEvents();
      } else {
        toast.error(data.message || "Failed to publish event.");
      }
    } catch (e) {
      toast.error("Error publishing event.");
    }
  };

  const handleCancelEvent = async (eventId) => {
    if (!window.confirm("Are you sure you want to cancel this event? New registrations will be stopped.")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/events/${eventId}/cancel`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Event marked as cancelled.");
        fetchMyEvents();
      } else {
        toast.error(data.message || "Failed to cancel event.");
      }
    } catch (e) {
      toast.error("Error cancelling event.");
    }
  };

  const startEditEvent = (ev) => {
    setEditingEvent(ev);
    setEventForm({
      title: ev.title || "",
      description: ev.description || "",
      category: ev.category || "",
      banner: ev.banner || "",
      date: ev.date ? new Date(ev.date).toISOString().split("T")[0] : "",
      startTime: ev.startTime || "",
      endTime: ev.endTime || "",
      venue: ev.venue || "",
      capacity: ev.capacity || "",
      registrationDeadline: ev.registrationDeadline
        ? new Date(ev.registrationDeadline).toISOString().split("T")[0]
        : "",
      visibility: "public",
      status: "published",
      tags: Array.isArray(ev.tags) ? ev.tags.join(", ") : "",
    });
    setTab("create");
  };

  const resetEventForm = () => {
    setEventForm({
      title: "",
      description: "",
      category: "",
      banner: "",
      date: "",
      startTime: "",
      endTime: "",
      venue: "",
      capacity: "",
      registrationDeadline: "",
      visibility: "public",
      status: "published",
      tags: "",
    });
    setEditingEvent(null);
  };

  // -------------------------------------------------------------
  // Profile Updates
  // -------------------------------------------------------------
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setProfileLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: profileName, profileImage }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Profile updated successfully!");
        setUser(data.user);
      } else {
        toast.error(data.message || "Failed to update profile.");
      }
    } catch (e) {
      toast.error("Error updating profile.");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    try {
      setProfileLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Password changed successfully!");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(data.message || "Failed to change password.");
      }
    } catch (e) {
      toast.error("Error changing password.");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleRequestVerification = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/users/request-verification`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || "Verification request submitted.");
        if (setUser) {
          setUser((prev) => ({ ...prev, organizerVerificationStatus: "pending" }));
        }
      } else {
        toast.error(data.message || "Failed to submit request.");
      }
    } catch (e) {
      toast.error("Error submitting verification request.");
    }
  };

  // Navigation Items
  const navTabs = [
    { id: "overview", label: "Dashboard", icon: LayoutDashboard },
    { id: "explore", label: "Explore Events", icon: Search },
    { id: "registrations", label: "My Registrations", icon: ClipboardList },
    { id: "tickets", label: "My Tickets", icon: Ticket },
    { id: "create", label: editingEvent ? "Edit Event" : "Create Event", icon: PlusCircle },
    { id: "my-events", label: "My Events", icon: CalendarDays },
    { id: "profile", label: "Profile", icon: User },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Dashboard Navigation Tabs */}
        <div className="bg-slate-900 rounded-3xl p-2 shadow-xl border border-slate-800 mb-8 overflow-x-auto flex items-center gap-1.5 scrollbar-none">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-purple-700 text-white shadow-sm shadow-purple-600/20"
                    : "text-slate-400 hover:text-purple-300 hover:bg-slate-800/80"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-500"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* SECTION A: DASHBOARD OVERVIEW */}
        {/* ========================================================================= */}
        {activeTab === "overview" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Welcome Greeting Banner */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-800 via-indigo-700 to-purple-900 p-8 text-white shadow-lg">
              <div className="relative z-10 space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold backdrop-blur-sm">
                  Welcome to EventHub
                </span>
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
                  Welcome back, {user?.name || "Organizer"}! 👋
                </h1>
                <p className="text-purple-100 text-sm max-w-xl font-medium">
                  Discover public events, manage your created events, and access your verified QR tickets all from your personal hub.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-3">
                  <button
                    onClick={() => setTab("explore")}
                    className="px-5 py-2.5 rounded-xl bg-white text-purple-900 font-bold text-xs hover:bg-purple-50 transition-all hover:scale-105 shadow-sm"
                  >
                    Explore Events
                  </button>
                  <button
                    onClick={() => {
                      resetEventForm();
                      setTab("create");
                    }}
                    className="px-5 py-2.5 rounded-xl bg-purple-600/80 hover:bg-purple-600 text-white font-bold text-xs border border-white/20 transition-all hover:scale-105"
                  >
                    + Create New Event
                  </button>
                  <button
                    onClick={() => setTab("tickets")}
                    className="px-5 py-2.5 rounded-xl bg-purple-600/80 hover:bg-purple-600 text-white font-bold text-xs border border-white/20 transition-all hover:scale-105"
                  >
                    My QR Tickets
                  </button>
                </div>
              </div>
            </div>

            {/* 4 Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Events Created</p>
                  <p className="text-3xl font-black text-white mt-1">
                    {stats?.stats?.eventsCreated || 0}
                  </p>
                  <p className="text-[11px] text-purple-600 font-semibold mt-0.5">By you as Organizer</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-purple-950/80 text-purple-300 border border-purple-800/40 flex items-center justify-center">
                  <CalendarDays className="w-6 h-6" />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Events Registered</p>
                  <p className="text-3xl font-black text-white mt-1">
                    {stats?.stats?.eventsRegistered || 0}
                  </p>
                  <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Active Registrations</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 text-emerald-300 border border-emerald-800/40 flex items-center justify-center">
                  <ClipboardList className="w-6 h-6" />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Upcoming Events</p>
                  <p className="text-3xl font-black text-white mt-1">
                    {stats?.stats?.upcomingRegistrationsCount || 0}
                  </p>
                  <p className="text-[11px] text-indigo-600 font-semibold mt-0.5">Scheduled to Attend</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-indigo-950/80 text-indigo-300 border border-indigo-800/40 flex items-center justify-center">
                  <Calendar className="w-6 h-6" />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">QR Tickets Ready</p>
                  <p className="text-3xl font-black text-white mt-1">
                    {stats?.stats?.eventsRegistered || 0}
                  </p>
                  <p className="text-[11px] text-amber-600 font-semibold mt-0.5">Verified &amp; Scannable</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-amber-950/80 text-amber-300 border border-amber-800/40 flex items-center justify-center">
                  <Ticket className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Upcoming Registrations & Recent Activity Grids */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left: Upcoming Registrations */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-purple-600" />
                    Upcoming Registrations
                  </h3>
                  <button
                    onClick={() => setTab("registrations")}
                    className="text-xs font-semibold text-purple-700 hover:text-purple-800"
                  >
                    View All
                  </button>
                </div>

                {stats?.upcomingRegistrations?.length === 0 ? (
                  <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 text-center text-slate-500 text-xs">
                    No upcoming registrations found.{" "}
                    <button
                      onClick={() => setTab("explore")}
                      className="text-purple-700 font-bold underline"
                    >
                      Explore events to register!
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(stats?.upcomingRegistrations || []).map((r) => (
                      <div
                        key={r._id}
                        className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex items-center justify-between hover:border-purple-500/40 transition-colors shadow-sm"
                      >
                        <div className="space-y-1">
                          <h4 className="font-bold text-sm text-white truncate max-w-xs">
                            {r.eventId?.title}
                          </h4>
                          <div className="flex items-center gap-3 text-xs text-slate-400 font-medium">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-purple-600" />
                              {new Date(r.eventId?.date).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-purple-600" />
                              {r.eventId?.venue}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedTicket({
                              ticketId: r._id,
                              qrCodeDataUrl: r.qrCodeDataUrl,
                              event: r.eventId,
                              participant: { name: user.name, email: user.email },
                              status: r.status,
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg bg-purple-950/80 text-purple-300 border border-purple-800/40 text-xs font-bold hover:bg-purple-100 flex items-center gap-1.5"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>QR Ticket</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Recent Activities */}
              <div className="lg:col-span-5 space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-purple-600" />
                  Recent Activities
                </h3>

                <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 shadow-sm space-y-3">
                  {stats?.activities?.length === 0 ? (
                    <p className="text-slate-500 text-xs text-center py-6">
                      No recent activities recorded yet.
                    </p>
                  ) : (
                    (stats?.activities || []).map((act, i) => (
                      <div key={i} className="flex items-start gap-3 pb-3 border-b border-slate-800/80 last:border-0 last:pb-0">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs flex-shrink-0 mt-0.5 ${
                            act.type === "registration"
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-purple-50 text-purple-600"
                          }`}
                        >
                          {act.type === "registration" ? "🎟️" : "📅"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-200 truncate">{act.text}</p>
                          <p className="text-[10px] text-slate-500">
                            {new Date(act.date).toLocaleDateString()} at{" "}
                            {new Date(act.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION B: EXPLORE EVENTS */}
        {/* ========================================================================= */}
        {activeTab === "explore" && (
          <div className="space-y-6 animate-in fade-in duration-200">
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

            {/* Search & Filter Header Bar */}
            <div className="bg-slate-900 p-4 sm:p-5 rounded-3xl border border-slate-800 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 items-center">
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search events by title, description, or keywords..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && fetchExploreEvents()}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  {/* Date Filter Dropdown */}
                  <select
                    value={dateFilter}
                    onChange={(e) => {
                      const newDate = e.target.value;
                      setDateFilter(newDate);
                      fetchExploreEvents({ dateFilter: newDate });
                    }}
                    className="px-3 py-2.5 rounded-xl border border-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 bg-slate-950 text-white cursor-pointer"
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
                    onKeyDown={(e) => e.key === "Enter" && fetchExploreEvents()}
                    className="px-3 py-2.5 rounded-xl border border-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 w-full sm:w-40"
                  />

                  <button
                    onClick={() => fetchExploreEvents()}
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
                        fetchExploreEvents({ category: cat });
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                        categoryFilter === cat
                          ? "bg-purple-100 text-purple-800 border border-purple-300"
                          : "bg-slate-800 text-slate-400 hover:bg-gray-200/80"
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
              <Calendar className="w-5 h-5 text-purple-600" />
              <h3 className="text-xl font-bold tracking-tight">Featured Events</h3>
            </div>

            {/* Event Cards List matching Reference Image 2 */}
            {exploreLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-44 rounded-2xl bg-slate-900 border border-slate-800 animate-pulse p-6" />
                ))}
              </div>
            ) : exploreEvents.length === 0 ? (
              <div className="bg-slate-900 p-12 rounded-3xl border border-slate-800 text-center space-y-3">
                <Calendar className="w-12 h-12 text-slate-600 mx-auto" />
                <h4 className="text-base font-bold text-slate-200">No events matched your search.</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Try adjusting your search keywords, clear the category filters, or create your own event!
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setCategoryFilter("All");
                    setDateFilter("all");
                    setLocationFilter("");
                    fetchExploreEvents({ search: "", category: "All", dateFilter: "all", location: "" });
                  }}
                  className="px-4 py-2 rounded-xl bg-purple-950/80 text-purple-300 border border-purple-800/40 font-semibold text-xs hover:bg-purple-900/60 cursor-pointer"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {exploreEvents.map((ev, idx) => {
                  const isRegistered = myRegistrations.some(
                    (r) =>
                      r.status !== "cancelled" &&
                      (r.eventId?._id === ev._id || r.eventId === ev._id)
                  );
                  const isOrganizer =
                    ev.organizerId &&
                    (ev.organizerId._id === user?.id || ev.organizerId === user?.id);

                  // Initials
                  const words = (ev.title || "Event").trim().split(" ");
                  const initials =
                    words.length === 1
                      ? words[0].slice(0, 2).toUpperCase()
                      : (words[0][0] + words[1][0]).toUpperCase();

                  const gradients = [
                    "from-blue-600 to-indigo-600",
                    "from-purple-600 to-indigo-700",
                    "from-emerald-600 to-teal-700",
                    "from-pink-600 to-rose-700",
                    "from-amber-500 to-orange-600",
                  ];
                  const gradient = gradients[idx % gradients.length];
                  const dateStr = ev.date
                    ? new Date(ev.date).toLocaleDateString("en-CA")
                    : "2026-11-20";

                  // Countdown
                  const diff = new Date(ev.date) - new Date();
                  let countdownText = "Started";
                  if (diff > 0) {
                    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
                    const minutes = Math.floor((diff / (1000 * 60)) % 60);
                    countdownText = days > 0 ? `${days}d ${hours}h ${minutes}m` : `${hours}h ${minutes}m`;
                  }

                  return (
                    <div
                      key={ev._id}
                      onClick={() => setSelectedEventDetails(ev)}
                      className="group bg-slate-900 border border-slate-800 hover:border-purple-300 rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-all cursor-pointer"
                    >
                      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                        {/* Left: Avatar + Details */}
                        <div className="flex items-start gap-4 flex-1">
                          <div
                            className={`w-12 h-12 rounded-full bg-gradient-to-tr ${gradient} flex items-center justify-center text-white font-bold text-sm shadow-sm flex-shrink-0 mt-0.5`}
                          >
                            {initials}
                          </div>

                          <div className="space-y-2 flex-1">
                            <div>
                              <h4 className="text-lg font-bold text-white group-hover:text-purple-700 transition-colors">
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
                              <span className="px-2.5 py-0.5 rounded-md bg-blue-950/80 text-blue-300 border border-blue-800/40 text-[11px] font-semibold border border-blue-100">
                                {ev.category || "Technology"}
                              </span>

                              <span className="px-2.5 py-0.5 rounded-md bg-amber-950/80 text-amber-300 border border-amber-800/40 text-[11px] font-semibold border border-amber-100">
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

                        {/* Right: Capacity, Countdown, Organizer, Action Button */}
                        <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between w-full lg:w-auto gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800/80 flex-shrink-0">
                          <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                            <span className="flex items-center gap-1">
                              <Users className="w-3.5 h-3.5 text-slate-500" />
                              {ev.registeredCount || 0}/{ev.capacity || 100}
                            </span>

                            <span className="flex items-center gap-1 text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full font-mono text-[11px]">
                              <Clock className="w-3 h-3 text-purple-600" />
                              {countdownText}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-xs text-slate-500 hidden sm:inline">
                              by{" "}
                              <span className="font-medium text-slate-400">
                                {ev.organizerId?.name || "Dr. Sarah Johnson"}
                              </span>
                            </span>

                            {isRegistered ? (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const t = myTickets.find(
                                    (tk) =>
                                      tk.event?._id === ev._id ||
                                      tk.event === ev._id ||
                                      tk.eventId?._id === ev._id ||
                                      tk.eventId === ev._id
                                  );
                                  if (t) {
                                    setSelectedTicket(t);
                                  } else {
                                    const r = myRegistrations.find(
                                      (reg) =>
                                        reg.eventId?._id === ev._id ||
                                        reg.eventId === ev._id
                                    );
                                    if (r) {
                                      setSelectedTicket({
                                        ticketId: r._id,
                                        qrCodeDataUrl: r.qrCodeDataUrl,
                                        event: r.eventId,
                                        participant: {
                                          name: user.name,
                                          email: user.email,
                                        },
                                        status: r.status,
                                      });
                                    } else {
                                      setTab("tickets");
                                    }
                                  }
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold border border-emerald-200 transition-colors shadow-sm cursor-pointer"
                                title="Click to view QR Ticket"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>✔ Registered</span>
                              </button>
                            ) : isOrganizer ? (
                              <span className="px-3.5 py-1.5 rounded-lg bg-purple-950/80 text-purple-300 border border-purple-800/40 text-xs font-semibold">
                                Your Event
                              </span>
                            ) : (
                              <button
                                onClick={(e) => handleDirectRegister(ev, e)}
                                disabled={registeringId === ev._id || ev.isSoldOut}
                                className="px-5 py-2 rounded-lg bg-gradient-to-r from-purple-700 to-indigo-600 hover:from-purple-800 hover:to-indigo-700 text-white text-xs font-semibold shadow-sm hover:shadow-purple-500/25 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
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
        )}

        {/* ========================================================================= */}
        {/* SECTION C: MY REGISTRATIONS */}
        {/* ========================================================================= */}
        {activeTab === "registrations" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">My Registrations</h3>
                <p className="text-xs text-slate-400">
                  Track events you have signed up for, check ticket status, or cancel when permitted.
                </p>
              </div>

              <button
                onClick={() => setTab("tickets")}
                className="px-4 py-2 rounded-xl bg-purple-700 text-white font-semibold text-xs shadow-sm hover:bg-purple-800 transition-all flex items-center gap-1.5"
              >
                <Ticket className="w-4 h-4" />
                <span>Go to My Tickets</span>
              </button>
            </div>

            {registrationsLoading ? (
              <div className="py-12 text-center">
                <div className="w-8 h-8 rounded-full border-2 border-purple-600 border-t-transparent animate-spin mx-auto mb-2" />
                <p className="text-xs text-slate-400">Loading your registrations...</p>
              </div>
            ) : myRegistrations.length === 0 ? (
              <div className="bg-slate-900 p-12 rounded-3xl border border-slate-800 text-center space-y-3">
                <ClipboardList className="w-12 h-12 text-slate-600 mx-auto" />
                <h4 className="text-base font-bold text-slate-200">No Registrations Yet</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Browse public events on EventHub and register to get your QR tickets.
                </p>
                <button
                  onClick={() => setTab("explore")}
                  className="px-4 py-2 rounded-xl bg-purple-700 text-white text-xs font-semibold hover:bg-purple-800"
                >
                  Explore Events
                </button>
              </div>
            ) : (
              <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/60 text-slate-400 font-semibold border-b border-slate-800">
                      <tr>
                        <th className="px-5 py-3.5">Event</th>
                        <th className="px-5 py-3.5">Date &amp; Venue</th>
                        <th className="px-5 py-3.5">Registration Status</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {myRegistrations.map((reg) => {
                        const ev = reg.eventId || {};
                        const isCancelled = reg.status === "cancelled";
                        const isCheckedIn = reg.status === "checked_in";

                        return (
                          <tr key={reg._id} className="hover:bg-slate-950/60">
                            <td className="px-5 py-4">
                              <p className="font-bold text-sm text-white">{ev.title || "Event"}</p>
                              <p className="text-[11px] text-slate-500">{ev.category || "General"}</p>
                            </td>

                            <td className="px-5 py-4 text-slate-400">
                              <p className="font-medium">
                                {ev.date ? new Date(ev.date).toLocaleDateString() : "TBD"}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate max-w-xs">{ev.venue}</p>
                            </td>

                            <td className="px-5 py-4">
                              {isCheckedIn ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-800/40 font-bold border border-emerald-200">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Checked In
                                </span>
                              ) : isCancelled ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-800/40 font-bold border border-rose-200">
                                  Cancelled
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-950/80 text-purple-300 border border-purple-800/40 font-bold border border-purple-200">
                                  Registered
                                </span>
                              )}
                            </td>

                            <td className="px-5 py-4 text-right space-x-2">
                              {!isCancelled && (
                                <button
                                  onClick={() => {
                                    setSelectedTicket({
                                      ticketId: reg._id,
                                      qrCodeDataUrl: reg.qrCodeDataUrl,
                                      event: ev,
                                      participant: { name: user.name, email: user.email },
                                      status: reg.status,
                                    });
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-purple-950/80 text-purple-300 border border-purple-800/40 hover:bg-purple-100 font-bold transition-colors inline-flex items-center gap-1"
                                >
                                  <QrCode className="w-3.5 h-3.5" />
                                  <span>View Ticket</span>
                                </button>
                              )}

                              {!isCancelled && !isCheckedIn && (
                                <button
                                  onClick={() => handleCancelRegistration(reg._id)}
                                  className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold transition-colors"
                                >
                                  Cancel
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION D: MY TICKETS */}
        {/* ========================================================================= */}
        {activeTab === "tickets" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h3 className="text-xl font-bold text-white">My QR Tickets</h3>
              <p className="text-xs text-slate-400">
                Your cryptographically verified event tickets. Download or present the QR code at entry.
              </p>
            </div>

            {registrationsLoading ? (
              <div className="py-12 text-center">
                <div className="w-8 h-8 rounded-full border-2 border-purple-600 border-t-transparent animate-spin mx-auto mb-2" />
                <p className="text-xs text-slate-400">Loading your tickets...</p>
              </div>
            ) : myTickets.length === 0 ? (
              <div className="bg-slate-900 p-12 rounded-3xl border border-slate-800 text-center space-y-3">
                <Ticket className="w-12 h-12 text-slate-600 mx-auto" />
                <h4 className="text-base font-bold text-slate-200">No Tickets Found</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  When you register for an event, your unique QR ticket pass will automatically appear here.
                </p>
                <button
                  onClick={() => setTab("explore")}
                  className="px-4 py-2 rounded-xl bg-purple-700 text-white text-xs font-semibold hover:bg-purple-800"
                >
                  Find Events
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myTickets.map((t) => {
                  const ev = t.event || {};
                  const isChecked = t.status === "checked_in";

                  return (
                    <div
                      key={t.ticketId}
                      className="bg-slate-900 rounded-3xl border border-slate-800 hover:border-purple-500/40 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5"
                    >
                      <div className="space-y-4 text-center">
                        <div className="flex items-center justify-between pb-3 border-b border-dashed border-slate-800">
                          <span className="font-bold text-xs text-purple-300">EventHub Pass</span>
                          {isChecked ? (
                            <span className="px-2 py-0.5 rounded-full bg-blue-950/80 text-blue-300 border border-blue-800/40 text-[10px] font-bold border border-blue-200">
                              Checked In
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-800/40 text-[10px] font-bold border border-emerald-200">
                              Valid Ticket
                            </span>
                          )}
                        </div>

                        <div>
                          <h4 className="font-extrabold text-base text-white line-clamp-1">
                            {ev.title}
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5 truncate">{ev.venue}</p>
                        </div>

                        {/* QR Code Container */}
                        <div className="mx-auto w-40 h-40 bg-white p-2.5 rounded-2xl border border-slate-800 shadow-sm flex items-center justify-center">
                          <img
                            src={
                              t.qrCodeDataUrl ||
                              `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=TICKET-${t.ticketId}`
                            }
                            alt="Ticket QR Code"
                            className="w-full h-full object-contain"
                          />
                        </div>

                        <div className="bg-slate-950/60 p-2.5 rounded-xl text-left text-xs space-y-1 text-slate-400">
                          <p>
                            <strong>Date:</strong> {ev.date ? new Date(ev.date).toLocaleDateString() : "TBD"}
                          </p>
                          <p>
                            <strong>Time:</strong> {ev.startTime || "10:00 AM"}
                          </p>
                          <p className="truncate">
                            <strong>Attendee:</strong> {t.participant?.name}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedTicket(t)}
                        className="w-full py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View Full Pass / Download</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION E: CREATE OR EDIT EVENT */}
        {/* ========================================================================= */}
        {activeTab === "create" && (
          <div className="max-w-3xl mx-auto bg-slate-900 rounded-3xl border border-slate-800 shadow-sm p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <div>
                <h3 className="text-xl font-bold text-white">
                  {editingEvent ? "Edit Event" : "Create New Event"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Publish public events and manage registrations. Every registered user can organize events!
                </p>
              </div>

              {editingEvent && (
                <button
                  onClick={resetEventForm}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 text-slate-400 text-xs font-semibold hover:bg-slate-950/60"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleCreateOrUpdateEvent();
              }}
              className="space-y-5 text-xs sm:text-sm"
            >
              {/* Title */}
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Event Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AI & Cloud Computing Summit 2026"
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block font-bold text-slate-300 mb-1">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Detailed description of the event agenda, topics, and speakers..."
                  value={eventForm.description}
                  onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Category & Banner */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={eventForm.category}
                    onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-slate-950 text-white border-slate-800"
                  >
                    <option value="" disabled>Select a Category</option>
                    <option value="Technology">Technology</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Academic">Academic</option>
                    <option value="Sports">Sports</option>
                    <option value="Music">Music</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Business">Business</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Banner Image URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={eventForm.banner}
                    onChange={(e) => setEventForm({ ...eventForm, banner: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Date & Times */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Event Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={eventForm.date}
                    onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Start Time</label>
                  <input
                    type="text"
                    placeholder="10:00 AM"
                    value={eventForm.startTime}
                    onChange={(e) => setEventForm({ ...eventForm, startTime: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">End Time</label>
                  <input
                    type="text"
                    placeholder="05:00 PM"
                    value={eventForm.endTime}
                    onChange={(e) => setEventForm({ ...eventForm, endTime: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Venue & Capacity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Venue / Location <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. RGUKT RK Valley, Tech Lab A"
                    value={eventForm.venue}
                    onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Maximum Participant Capacity <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="e.g. 50"
                    value={eventForm.capacity}
                    onChange={(e) => setEventForm({ ...eventForm, capacity: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Registration Deadline & Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">
                    Registration Deadline <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={eventForm.registrationDeadline}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, registrationDeadline: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Tags (Comma-separated)</label>
                  <input
                    type="text"
                    placeholder="AI, Robotics, Web3, Hackathon"
                    value={eventForm.tags}
                    onChange={(e) => setEventForm({ ...eventForm, tags: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Submit Button - All events are published publicly for everyone */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800/80">
                <button
                  type="submit"
                  disabled={creatingLoading}
                  className="px-7 py-3 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shadow-md shadow-purple-600/30 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {creatingLoading
                    ? "Publishing..."
                    : editingEvent
                    ? "Update Event"
                    : "Create & Publish Event"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION F: MY EVENTS (ORGANIZER HUB) */}
        {/* ========================================================================= */}
        {activeTab === "my-events" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-white">Events You Organize</h3>
                <p className="text-xs text-slate-400">
                  Manage your events, scan attendee QR tickets, monitor attendance, and export reports.
                </p>
              </div>

              <button
                onClick={() => {
                  resetEventForm();
                  setTab("create");
                }}
                className="px-4 py-2 rounded-xl bg-purple-700 text-white font-semibold text-xs shadow-sm hover:bg-purple-800 transition-all flex items-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4" />
                <span>+ Create Event</span>
              </button>
            </div>

            {myEventsLoading ? (
              <div className="py-12 text-center">
                <div className="w-8 h-8 rounded-full border-2 border-purple-600 border-t-transparent animate-spin mx-auto mb-2" />
                <p className="text-xs text-slate-400">Loading your events...</p>
              </div>
            ) : myEvents.length === 0 ? (
              <div className="bg-slate-900 p-12 rounded-3xl border border-slate-800 text-center space-y-3">
                <CalendarDays className="w-12 h-12 text-slate-600 mx-auto" />
                <h4 className="text-base font-bold text-slate-200">No Events Created Yet</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  You haven't created any events yet. Publish an event to start accepting registrations and scanning QR tickets!
                </p>
                <button
                  onClick={() => {
                    resetEventForm();
                    setTab("create");
                  }}
                  className="px-4 py-2 rounded-xl bg-purple-700 text-white text-xs font-semibold hover:bg-purple-800"
                >
                  Create Your First Event
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {myEvents.map((ev) => (
                  <div
                    key={ev._id}
                    className="bg-slate-900 rounded-3xl border border-slate-800 hover:border-purple-300 p-5 sm:p-6 shadow-sm transition-all"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      {/* Left: Event Details */}
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              ev.status === "published"
                                ? "bg-emerald-950/80 text-emerald-300 border border-emerald-800/40 border border-emerald-200"
                                : ev.status === "draft"
                                ? "bg-amber-950/80 text-amber-300 border border-amber-800/40 border border-amber-200"
                                : "bg-rose-950/80 text-rose-300 border border-rose-800/40 border border-rose-200"
                            }`}
                          >
                            {ev.status?.toUpperCase()}
                          </span>

                          {/* Approval Status Badge */}
                          {ev.approvalStatus === "approved" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Approved</span>
                            </span>
                          ) : ev.approvalStatus === "pending" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span>Pending Admin Approval</span>
                            </span>
                          ) : ev.approvalStatus === "rejected" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                              <XCircle className="w-3 h-3 text-rose-600" />
                              <span>Rejected</span>
                            </span>
                          ) : ev.approvalStatus === "changes_requested" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-800 border border-orange-300">
                              <AlertTriangle className="w-3 h-3 text-orange-600" />
                              <span>Changes Requested</span>
                            </span>
                          ) : null}

                          <span className="px-2.5 py-0.5 rounded-full bg-purple-950/80 text-purple-300 border border-purple-800/40 text-[10px] font-bold">
                            {ev.visibility === "public" ? "Public" : "Private"}
                          </span>

                          <span className="text-xs text-slate-500 font-medium">
                            {ev.category}
                          </span>
                        </div>

                        {/* Rejection Alert Box */}
                        {ev.approvalStatus === "rejected" && (
                          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1">
                            <p className="font-bold flex items-center gap-1 text-rose-900">
                              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                              Administrator Rejection Reason:
                            </p>
                            <p>{ev.rejectionReason || "This event submission did not meet EventHub moderation standards."}</p>
                          </div>
                        )}

                        {/* Changes Requested Box */}
                        {ev.approvalStatus === "changes_requested" && (
                          <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-800/40 text-xs text-amber-200 space-y-2">
                            <p className="font-bold flex items-center gap-1 text-amber-300">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                              Admin Requested Modifications:
                            </p>
                            <p className="italic bg-slate-950/60 p-2.5 rounded-lg border border-amber-800/30 text-amber-100">
                              "{ev.requestedChanges}"
                            </p>
                            <button
                              onClick={() => startEditEvent(ev)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-sm transition-all"
                            >
                              <Edit className="w-3.5 h-3.5" />
                              <span>Edit &amp; Resubmit Event</span>
                            </button>
                          </div>
                        )}

                        <h4 className="text-lg font-bold text-white">{ev.title}</h4>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 font-medium">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-purple-600" />
                            {new Date(ev.date).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-purple-600" />
                            {ev.startTime} - {ev.endTime}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-purple-600" />
                            {ev.venue}
                          </span>
                        </div>

                        {/* Registration & Attendance Progress Meter */}
                        <div className="pt-2 flex items-center gap-6 text-xs text-slate-400">
                          <div>
                            <span className="font-bold text-white">
                              {ev.registeredCount || 0}
                            </span>
                            <span className="text-slate-500"> / {ev.capacity} Registered</span>
                          </div>

                          <div>
                            <span className="font-bold text-emerald-600">
                              {ev.checkedInCount || 0}
                            </span>
                            <span className="text-slate-500"> Checked In</span>
                          </div>

                          <div>
                            <span className="font-bold text-purple-700">
                              {ev.attendanceRate || 0}%
                            </span>
                            <span className="text-slate-500"> Attendance Rate</span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Management & Scanning Actions */}
                      <div className="flex flex-wrap items-center lg:flex-col lg:items-end gap-2 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-800/80">
                        {/* Scan QR Button */}
                        <button
                          onClick={() => setScannerEvent(ev)}
                          className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shadow-md shadow-purple-600/20 transition-all flex items-center gap-1.5 hover:scale-105"
                        >
                          <Camera className="w-4 h-4" />
                          <span>Scan QR Tickets</span>
                        </button>

                        {/* Attendance Report Button */}
                        <button
                          onClick={() => setAttendanceEventId(ev._id)}
                          className="px-3.5 py-1.5 rounded-xl border border-purple-200 text-purple-700 hover:bg-purple-50 text-xs font-semibold transition-colors flex items-center gap-1.5"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                          <span>Attendance Report</span>
                        </button>

                        {/* Secondary Actions Row */}
                        <div className="flex items-center gap-1 pt-1">
                          {ev.status === "draft" && (
                            <button
                              onClick={() => handlePublishDraft(ev._id)}
                              className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 text-xs font-semibold"
                              title="Publish Draft"
                            >
                              Publish
                            </button>
                          )}

                          {ev.status === "published" && (
                            <button
                              onClick={() => handleCancelEvent(ev._id)}
                              className="p-2 rounded-lg text-amber-600 hover:bg-amber-50 text-xs font-semibold"
                              title="Cancel Event"
                            >
                              Cancel Event
                            </button>
                          )}

                          <button
                            onClick={() => startEditEvent(ev)}
                            className="p-2 rounded-lg text-slate-400 hover:text-purple-600 hover:bg-purple-50"
                            title="Edit Event"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDeleteEvent(ev._id)}
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Delete Event"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION G: PROFILE MANAGEMENT */}
        {/* ========================================================================= */}
        {activeTab === "profile" && (
          <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
            {/* Personal Information */}
            <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-sm p-6 sm:p-8 space-y-6">
              <h3 className="text-xl font-bold text-white border-b border-slate-800/80 pb-4">
                Personal Information
              </h3>

              <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs sm:text-sm">
                <div className="flex items-center gap-4 pb-2">
                  <img
                    src={
                      profileImage ||
                      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                        user?.name || "User"
                      )}`
                    }
                    alt="Profile"
                    className="w-16 h-16 rounded-full object-cover ring-4 ring-purple-100 shadow-sm"
                  />
                  <div>
                    <p className="font-bold text-white text-sm">{user?.name}</p>
                    <p className="text-xs text-slate-500">{user?.email}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      {user?.organizerVerificationStatus === "verified" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-800/40 text-[10px] font-bold border border-emerald-200">
                          <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Verified Organizer</span>
                        </span>
                      ) : user?.organizerVerificationStatus === "pending" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-800/40 text-[10px] font-bold border border-amber-200">
                          <Clock className="w-3 h-3 text-amber-600" />
                          <span>Verification Under Review</span>
                        </span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="inline-block px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-medium">
                            Unverified Organizer
                          </span>
                          <button
                            type="button"
                            onClick={handleRequestVerification}
                            className="text-[10px] text-purple-700 hover:text-purple-900 font-bold underline cursor-pointer"
                          >
                            Request Verification
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ""}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 bg-slate-950/60 text-slate-400 cursor-not-allowed"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Email address is tied to your account identity.
                  </p>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Profile Picture URL</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={profileImage}
                    onChange={(e) => setProfileImage(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={profileLoading}
                    className="px-6 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shadow-md transition-all"
                  >
                    {profileLoading ? "Updating..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>

            {/* Change Password Card */}
            <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-sm p-6 sm:p-8 space-y-6">
              <h3 className="text-xl font-bold text-white border-b border-slate-800/80 pb-4">
                Update Password
              </h3>

              <form onSubmit={handleChangePassword} className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Current Password</label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={profileLoading}
                    className="px-6 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shadow-md transition-all"
                  >
                    {profileLoading ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* Global Modals Mounted on Dashboard */}
      {/* ------------------------------------------------------------- */}
      <EventDetailsModal
        event={selectedEventDetails}
        isOpen={!!selectedEventDetails}
        onClose={() => setSelectedEventDetails(null)}
        isRegistered={
          selectedEventDetails &&
          myRegistrations.some(
            (r) =>
              r.status !== "cancelled" &&
              (r.eventId?._id === selectedEventDetails._id ||
                r.eventId === selectedEventDetails._id)
          )
        }
        onRegistrationSuccess={() => {
          fetchMyRegistrationsAndTickets();
          fetchDashboardStats();
          if (activeTab === "explore") fetchExploreEvents();
        }}
        onViewTicket={(ev) => {
          const t = myTickets.find(
            (item) => item.event?._id === ev._id || item.event === ev._id
          );
          if (t) setSelectedTicket(t);
        }}
      />

      <TicketModal
        ticket={selectedTicket}
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
      />

      <QRScannerModal
        event={scannerEvent}
        isOpen={!!scannerEvent}
        onClose={() => setScannerEvent(null)}
        onCheckInSuccess={() => {
          fetchMyEvents();
          fetchDashboardStats();
        }}
      />

      <AttendanceReportModal
        eventId={attendanceEventId}
        isOpen={!!attendanceEventId}
        onClose={() => setAttendanceEventId(null)}
      />
    </div>
  );
}
