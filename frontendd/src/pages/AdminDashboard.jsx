import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Users,
  Calendar,
  Search,
  RefreshCw,
  LogOut,
  Eye,
  FileEdit,
  UserX,
  UserCheck,
  Flag,
  ChevronRight,
  ExternalLink,
  MapPin,
  Sparkles,
  BarChart3,
  BadgeCheck,
  MessageSquareWarning,
  SlidersHorizontal,
} from 'lucide-react';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import SEO from '../components/SEO';
import EventDetailsModal from '../components/EventDetailsModal';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview'); // overview, pending, approved, rejected, users, reports
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  // Lists
  const [pendingEvents, setPendingEvents] = useState([]);
  const [approvedEvents, setApprovedEvents] = useState([]);
  const [rejectedEvents, setRejectedEvents] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [reportsList, setReportsList] = useState([]);

  // Modals & Action States
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [actionEvent, setActionEvent] = useState(null);
  const [actionType, setActionType] = useState(null); // 'reject' or 'request_changes'
  const [actionInputText, setActionInputText] = useState('');
  const [actionSubmitting, setActionSubmitting] = useState(false);

  // Search filters
  const [userSearch, setUserSearch] = useState('');
  const [eventSearch, setEventSearch] = useState('');

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      toast.error('Unauthorized: Administrator privileges required.');
      navigate('/admin/login');
      return;
    }
    loadAllData();
  }, [user]);

  const loadAllData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchOverview(),
        fetchPendingEvents(),
        fetchApprovedEvents(),
        fetchRejectedEvents(),
        fetchUsers(),
        fetchReports(),
      ]);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchOverview = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/overview`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
      }
    } catch (e) {
      console.error('Overview error:', e);
    }
  };

  const fetchPendingEvents = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/events/pending`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setPendingEvents(data.events || []);
      }
    } catch (e) {
      console.error('Pending events error:', e);
    }
  };

  const fetchApprovedEvents = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/events/approved`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setApprovedEvents(data.events || []);
      }
    } catch (e) {
      console.error('Approved events error:', e);
    }
  };

  const fetchRejectedEvents = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/events/rejected`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setRejectedEvents(data.events || []);
      }
    } catch (e) {
      console.error('Rejected events error:', e);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUsersList(data.users || []);
      }
    } catch (e) {
      console.error('Users fetch error:', e);
    }
  };

  const fetchReports = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/reports`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setReportsList(data.reports || []);
      }
    } catch (e) {
      console.error('Reports fetch error:', e);
    }
  };

  // ================= Event Moderation Actions =================
  const handleApproveEvent = async (event) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/events/${event._id}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Event "${event.title}" has been approved!`);
        loadAllData();
      } else {
        toast.error(data.message || 'Failed to approve event.');
      }
    } catch (e) {
      toast.error('Network error during approval.');
    }
  };

  const openActionModal = (event, type) => {
    setActionEvent(event);
    setActionType(type); // 'reject' or 'request_changes'
    setActionInputText('');
  };

  const submitActionModal = async () => {
    if (!actionInputText.trim()) {
      toast.error(actionType === 'reject' ? 'Rejection reason is required.' : 'Change instructions are required.');
      return;
    }

    try {
      setActionSubmitting(true);
      const endpoint = actionType === 'reject'
        ? `${API_BASE_URL}/api/admin/events/${actionEvent._id}/reject`
        : `${API_BASE_URL}/api/admin/events/${actionEvent._id}/request-changes`;

      const body = actionType === 'reject'
        ? { reason: actionInputText.trim() }
        : { instructions: actionInputText.trim() };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || 'Action processed successfully.');
        setActionEvent(null);
        setActionType(null);
        setActionInputText('');
        loadAllData();
      } else {
        toast.error(data.message || 'Action failed.');
      }
    } catch (e) {
      toast.error('Error submitting moderation action.');
    } finally {
      setActionSubmitting(false);
    }
  };

  // ================= User Actions =================
  const handleToggleSuspendUser = async (u) => {
    const isSuspended = u.accountStatus === 'suspended';
    const action = isSuspended ? 'reactivate' : 'suspend';
    const confirmPrompt = isSuspended
      ? `Reactivate account for ${u.name}?`
      : `Suspend account for ${u.name}? Their events will be cancelled.`;

    if (!window.confirm(confirmPrompt)) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${u._id}/${action}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || 'User status updated.');
        loadAllData();
      } else {
        toast.error(data.message || 'Failed to update user.');
      }
    } catch (e) {
      toast.error('Network error updating user status.');
    }
  };

  const handleVerifyOrganizer = async (u, status) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${u._id}/verify-organizer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || 'Organizer verification updated.');
        loadAllData();
      } else {
        toast.error(data.message || 'Failed to update verification.');
      }
    } catch (e) {
      toast.error('Network error updating verification.');
    }
  };

  // ================= Report Actions =================
  const handleDismissReport = async (reportId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/reports/${reportId}/dismiss`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Report dismissed.');
        loadAllData();
      } else {
        toast.error(data.message || 'Failed to dismiss report.');
      }
    } catch (e) {
      toast.error('Error dismissing report.');
    }
  };

  const handleResolveAndRemove = async (reportId, suspendOrganizer = false) => {
    const confirmPrompt = suspendOrganizer
      ? 'Remove this event AND suspend the organizer account?'
      : 'Cancel and remove this event from EventHub?';
    if (!window.confirm(confirmPrompt)) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/reports/${reportId}/resolve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ suspendOrganizer }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || 'Event removed and report resolved.');
        loadAllData();
      } else {
        toast.error(data.message || 'Failed to resolve report.');
      }
    } catch (e) {
      toast.error('Error resolving report.');
    }
  };

  const filteredUsers = usersList.filter(
    (u) =>
      u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <SEO
        title="Admin Control Center – EventHub Moderation"
        description="Comprehensive dashboard for pending event approvals, organizer verification, fraud detection, and user account management."
        url="/admin/dashboard"
      />

      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-xl shadow-black/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-900/50 border border-purple-400/30 group-hover:scale-105 transition-transform">
                <ShieldAlert className="w-5 h-5 text-white" />
              </div>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-extrabold tracking-tight text-white block">
                  EventHub Moderation Center
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-purple-950/80 border border-purple-500/40 text-[10px] font-bold text-purple-300 uppercase tracking-wider">
                  Admin Console
                </span>
              </div>
              <span className="text-[11px] text-slate-400 block">
                Logged in as <strong className="text-slate-200">{user?.name || 'Administrator'}</strong> ({user?.email})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <button
              onClick={loadAllData}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all text-xs font-semibold flex items-center gap-1.5 cursor-pointer border border-slate-700/80"
              title="Refresh Data"
            >
              <RefreshCw className="w-3.5 h-3.5 text-purple-400" />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <Link
              to="/dashboard"
              className="text-xs px-3 py-1.5 rounded-xl border border-slate-700 hover:border-purple-500 bg-slate-800/60 text-slate-300 hover:text-white transition-all font-semibold flex items-center gap-1"
            >
              <span>User Hub</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </Link>

            <button
              onClick={() => logout(navigate)}
              className="text-xs px-3 py-1.5 rounded-xl bg-rose-950/60 border border-rose-900/60 text-rose-300 hover:bg-rose-900/80 transition-all font-semibold flex items-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-t border-slate-800/80 bg-slate-950/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto py-2.5 scrollbar-none">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              {
                id: 'pending',
                label: `Pending Approvals (${pendingEvents.length})`,
                icon: Clock,
                badge: pendingEvents.length,
              },
              { id: 'approved', label: 'Approved Events', icon: CheckCircle2 },
              { id: 'rejected', label: 'Rejected Events', icon: XCircle },
              { id: 'users', label: 'User Management', icon: Users },
              {
                id: 'reports',
                label: `Reported Events (${reportsList.filter((r) => r.status === 'pending').length})`,
                icon: Flag,
                badge: reportsList.filter((r) => r.status === 'pending').length,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-purple-600 text-white shadow-md shadow-purple-900/40'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.badge > 0 && !active && (
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* ========================================================================= */}
        {/* A. OVERVIEW TAB */}
        {/* ========================================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Total Users
                </span>
                <p className="text-2xl font-black text-white">{stats?.totalUsers ?? '...'}</p>
                <span className="text-[11px] text-slate-500">Registered platform-wide</span>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Total Events
                </span>
                <p className="text-2xl font-black text-white">{stats?.totalEvents ?? '...'}</p>
                <span className="text-[11px] text-slate-500">All submissions</span>
              </div>

              <div className="p-5 rounded-2xl bg-amber-950/30 border border-amber-900/40 space-y-1">
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                  Pending Review
                </span>
                <p className="text-2xl font-black text-amber-300">
                  {stats?.pendingEvents ?? '...'}
                </p>
                <span className="text-[11px] text-amber-400/70">Awaiting approval</span>
              </div>

              <div className="p-5 rounded-2xl bg-emerald-950/30 border border-emerald-900/40 space-y-1">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block">
                  Approved
                </span>
                <p className="text-2xl font-black text-emerald-300">
                  {stats?.approvedEvents ?? '...'}
                </p>
                <span className="text-[11px] text-emerald-400/70">Live &amp; verified</span>
              </div>

              <div className="p-5 rounded-2xl bg-rose-950/30 border border-rose-900/40 space-y-1">
                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider block">
                  Rejected
                </span>
                <p className="text-2xl font-black text-rose-300">
                  {stats?.rejectedEvents ?? '...'}
                </p>
                <span className="text-[11px] text-rose-400/70">Fraud or policy breach</span>
              </div>

              <div className="p-5 rounded-2xl bg-indigo-950/30 border border-indigo-900/40 space-y-1">
                <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider block">
                  Reports Active
                </span>
                <p className="text-2xl font-black text-indigo-300">
                  {stats?.reportedEvents ?? '...'}
                </p>
                <span className="text-[11px] text-indigo-400/70">Participant flags</span>
              </div>
            </div>

            {/* Quick Actions & Recent Pending */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Needs Immediate Review */}
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-400" />
                    <span>Pending Approval Queue</span>
                  </h3>
                  <button
                    onClick={() => setActiveTab('pending')}
                    className="text-xs text-purple-400 hover:text-purple-300 font-semibold"
                  >
                    View All →
                  </button>
                </div>

                {pendingEvents.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500">
                    No events currently awaiting review.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingEvents.slice(0, 3).map((ev) => (
                      <div
                        key={ev._id}
                        className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-white truncate">{ev.title}</p>
                          <p className="text-xs text-slate-400">
                            By {ev.organizerId?.name || 'Unknown'} • Category: {ev.category}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            onClick={() => handleApproveEvent(ev)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => openActionModal(ev, 'reject')}
                            className="px-3 py-1.5 rounded-xl bg-rose-950/60 text-rose-300 border border-rose-800 hover:bg-rose-900 text-xs font-bold cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Participant Reports */}
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-white flex items-center gap-2">
                    <Flag className="w-4 h-4 text-rose-400" />
                    <span>Recent Suspicious Activity Reports</span>
                  </h3>
                  <button
                    onClick={() => setActiveTab('reports')}
                    className="text-xs text-purple-400 hover:text-purple-300 font-semibold"
                  >
                    View All →
                  </button>
                </div>

                {reportsList.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500">
                    No participant reports submitted.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reportsList.slice(0, 3).map((rep) => (
                      <div
                        key={rep._id}
                        className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-rose-400 bg-rose-950/50 px-2 py-0.5 rounded-md border border-rose-900/60">
                            {rep.reason}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            Status: <span className="capitalize font-semibold text-slate-300">{rep.status}</span>
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 font-medium truncate">
                          Target: {rep.eventId?.title || 'Unknown Event'}
                        </p>
                        <p className="text-[11px] text-slate-400 line-clamp-1 italic">
                          "{rep.description || 'No description provided'}"
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* B. PENDING EVENTS TAB */}
        {/* ========================================================================= */}
        {activeTab === 'pending' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white">Pending Event Approvals</h2>
                <p className="text-xs text-slate-400">
                  Review submitted events carefully to prevent scam, phishing, or policy-violating listings.
                </p>
              </div>
              <span className="text-xs font-bold text-amber-400 bg-amber-950/60 border border-amber-900/60 px-3 py-1.5 rounded-full self-start">
                {pendingEvents.length} Pending Approval
              </span>
            </div>

            {pendingEvents.length === 0 ? (
              <div className="py-16 text-center bg-slate-900 rounded-3xl border border-slate-800">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-2 opacity-80" />
                <h4 className="text-base font-bold text-white">All Caught Up!</h4>
                <p className="text-xs text-slate-400 mt-1">
                  There are no pending events waiting for moderation review.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pendingEvents.map((ev) => (
                  <div
                    key={ev._id}
                    className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden flex flex-col justify-between shadow-xl"
                  >
                    <div>
                      {/* Banner image */}
                      <div className="h-44 relative overflow-hidden bg-slate-950">
                        <img
                          src={ev.banner}
                          alt={ev.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-amber-500/90 text-slate-950 text-xs font-black px-3 py-1 rounded-full shadow-md backdrop-blur-sm">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Pending Review</span>
                        </div>
                        <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-300">
                          {ev.category}
                        </div>
                      </div>

                      <div className="p-6 space-y-4">
                        <h3 className="text-lg font-bold text-white leading-snug">{ev.title}</h3>

                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                          {ev.description}
                        </p>

                        {/* Event Details Grid */}
                        <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 text-xs text-slate-300">
                          <div>
                            <span className="text-[10px] text-slate-500 block uppercase font-bold">
                              Date &amp; Time
                            </span>
                            <span className="font-medium">
                              {new Date(ev.date).toLocaleDateString()} • {ev.startTime}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block uppercase font-bold">
                              Venue
                            </span>
                            <span className="font-medium truncate block">{ev.venue}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block uppercase font-bold">
                              Capacity
                            </span>
                            <span className="font-medium">{ev.capacity} Attendees</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block uppercase font-bold">
                              Submitted
                            </span>
                            <span className="font-medium">
                              {new Date(ev.lastSubmittedAt || ev.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {/* Organizer Info Box with Verification Badge */}
                        <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={
                                ev.organizerId?.profileImage ||
                                `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                                  ev.organizerId?.name || 'User'
                                )}`
                              }
                              alt={ev.organizerId?.name}
                              className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-700"
                            />
                            <div>
                              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                                <span>{ev.organizerId?.name || 'Unknown Organizer'}</span>
                                {ev.organizerId?.organizerVerificationStatus === 'verified' && (
                                  <BadgeCheck
                                    className="w-3.5 h-3.5 text-emerald-400"
                                    title="Verified Organizer"
                                  />
                                )}
                              </p>
                              <p className="text-[11px] text-slate-400">{ev.organizerId?.email}</p>
                            </div>
                          </div>

                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                              ev.organizerId?.organizerVerificationStatus === 'verified'
                                ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-900/60'
                                : 'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}
                          >
                            {ev.organizerId?.organizerVerificationStatus || 'unverified'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="p-4 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between gap-2">
                      <button
                        onClick={() => setSelectedEvent(ev)}
                        className="px-3.5 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-xs font-bold text-slate-300 transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Details</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openActionModal(ev, 'request_changes')}
                          className="px-3 py-2 rounded-xl bg-amber-950/50 hover:bg-amber-900/70 text-amber-300 border border-amber-800/80 text-xs font-bold transition-all cursor-pointer"
                          title="Request Modifications"
                        >
                          Request Changes
                        </button>

                        <button
                          onClick={() => openActionModal(ev, 'reject')}
                          className="px-3 py-2 rounded-xl bg-rose-950/50 hover:bg-rose-900/70 text-rose-300 border border-rose-800/80 text-xs font-bold transition-all cursor-pointer"
                          title="Reject Event"
                        >
                          Reject
                        </button>

                        <button
                          onClick={() => handleApproveEvent(ev)}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-900/30 transition-all hover:scale-105 cursor-pointer"
                        >
                          Approve
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* C. APPROVED EVENTS TAB */}
        {/* ========================================================================= */}
        {activeTab === 'approved' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white">Approved Events</h2>
                <p className="text-xs text-slate-400">
                  These verified events are actively visible in the participant dashboard.
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-900/60 px-3 py-1.5 rounded-full self-start">
                {approvedEvents.length} Approved Events
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {approvedEvents.map((ev) => (
                <div
                  key={ev._id}
                  className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-md flex flex-col justify-between"
                >
                  <div>
                    <div className="h-36 relative overflow-hidden bg-slate-950">
                      <img src={ev.banner} alt={ev.title} className="w-full h-full object-cover" />
                      <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-md">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Approved</span>
                      </div>
                    </div>

                    <div className="p-5 space-y-3">
                      <h4 className="font-bold text-base text-white truncate">{ev.title}</h4>
                      <p className="text-xs text-slate-400 line-clamp-2">{ev.description}</p>
                      <div className="text-xs text-slate-400 space-y-1 pt-1">
                        <p>Organizer: <span className="text-slate-200 font-semibold">{ev.organizerId?.name}</span></p>
                        <p>Date: <span className="text-slate-200 font-semibold">{new Date(ev.date).toLocaleDateString()}</span></p>
                        <p>Venue: <span className="text-slate-200 font-semibold">{ev.venue}</span></p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
                    <button
                      onClick={() => setSelectedEvent(ev)}
                      className="text-xs font-semibold text-purple-400 hover:text-purple-300"
                    >
                      View Full Details →
                    </button>
                    <button
                      onClick={() => openActionModal(ev, 'reject')}
                      className="text-xs text-rose-400 hover:text-rose-300 font-semibold"
                    >
                      Revoke / Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* D. REJECTED EVENTS TAB */}
        {/* ========================================================================= */}
        {activeTab === 'rejected' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h2 className="text-2xl font-bold text-white">Rejected Events Log</h2>
              <p className="text-xs text-slate-400">
                Audit history of disapproved event submissions and recorded rejection rationales.
              </p>
            </div>

            {rejectedEvents.length === 0 ? (
              <div className="py-16 text-center bg-slate-900 rounded-3xl border border-slate-800 text-xs text-slate-400">
                No events currently marked as rejected.
              </div>
            ) : (
              <div className="space-y-4">
                {rejectedEvents.map((ev) => (
                  <div
                    key={ev._id}
                    className="p-5 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-rose-400 bg-rose-950/60 border border-rose-900/60 px-2.5 py-0.5 rounded-full">
                          Rejected
                        </span>
                        <h4 className="font-bold text-base text-white">{ev.title}</h4>
                      </div>
                      <p className="text-xs text-slate-400">
                        Organizer: {ev.organizerId?.name} ({ev.organizerId?.email}) • Category: {ev.category}
                      </p>
                      <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-900/40 text-xs text-rose-300">
                        <span className="font-bold block text-[11px] uppercase tracking-wider text-rose-400">
                          Rejection Reason:
                        </span>
                        {ev.rejectionReason || 'No formal reason recorded.'}
                      </div>
                    </div>

                    <button
                      onClick={() => handleApproveEvent(ev)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs self-start md:self-center cursor-pointer"
                    >
                      Reconsider &amp; Approve
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* E. USER MANAGEMENT TAB */}
        {/* ========================================================================= */}
        {activeTab === 'users' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-white">User &amp; Organizer Management</h2>
                <p className="text-xs text-slate-400">
                  Verify organizers, review created event counts, and suspend violating accounts.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search user by name or email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:border-purple-500 outline-none"
                />
              </div>
            </div>

            <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="py-3.5 px-4 font-bold">User</th>
                      <th className="py-3.5 px-4 font-bold">Role</th>
                      <th className="py-3.5 px-4 font-bold">Organizer Verification</th>
                      <th className="py-3.5 px-4 font-bold">Account Status</th>
                      <th className="py-3.5 px-4 font-bold">Events Created</th>
                      <th className="py-3.5 px-4 font-bold text-right">Moderation Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredUsers.map((u) => {
                      const isSuspended = u.accountStatus === 'suspended';
                      const isVerified = u.organizerVerificationStatus === 'verified';
                      return (
                        <tr key={u._id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={
                                  u.profileImage ||
                                  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                                    u.name
                                  )}`
                                }
                                alt={u.name}
                                className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-700"
                              />
                              <div>
                                <span className="font-bold text-white block">{u.name}</span>
                                <span className="text-[11px] text-slate-400 block">{u.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-md font-bold uppercase text-[10px] ${
                                u.role === 'admin'
                                  ? 'bg-purple-950 text-purple-300 border border-purple-800'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded-md font-bold text-[10px] capitalize ${
                                  isVerified
                                    ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
                                    : u.organizerVerificationStatus === 'pending'
                                    ? 'bg-amber-950/80 text-amber-300 border border-amber-800 animate-pulse'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {u.organizerVerificationStatus || 'unverified'}
                              </span>

                              {/* Toggle Organizer Verification */}
                              {u.role !== 'admin' && (
                                <button
                                  onClick={() =>
                                    handleVerifyOrganizer(
                                      u,
                                      isVerified ? 'unverified' : 'verified'
                                    )
                                  }
                                  className="text-[10px] font-semibold text-purple-400 hover:text-purple-300 underline cursor-pointer"
                                >
                                  {isVerified ? 'Revoke' : 'Verify'}
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase ${
                                isSuspended
                                  ? 'bg-rose-950/80 text-rose-300 border border-rose-800'
                                  : 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
                              }`}
                            >
                              {u.accountStatus || 'active'}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-200">
                            {u.eventsCreatedCount ?? 0} events
                          </td>
                          <td className="py-3 px-4 text-right">
                            {u.role !== 'admin' ? (
                              <button
                                onClick={() => handleToggleSuspendUser(u)}
                                className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all cursor-pointer ${
                                  isSuspended
                                    ? 'bg-emerald-900/60 text-emerald-300 hover:bg-emerald-800/80 border border-emerald-700'
                                    : 'bg-rose-950/70 text-rose-300 hover:bg-rose-900/80 border border-rose-800'
                                }`}
                              >
                                {isSuspended ? 'Reactivate User' : 'Suspend Account'}
                              </button>
                            ) : (
                              <span className="text-[11px] text-slate-500 italic">Protected</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* F. REPORTED EVENTS TAB */}
        {/* ========================================================================= */}
        {activeTab === 'reports' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <h2 className="text-2xl font-bold text-white">Community Violation Reports</h2>
              <p className="text-xs text-slate-400">
                Investigate participant reports regarding fraudulent events, fake dates, or misleading descriptions.
              </p>
            </div>

            {reportsList.length === 0 ? (
              <div className="py-16 text-center bg-slate-900 rounded-3xl border border-slate-800 text-xs text-slate-400">
                No participant reports submitted.
              </div>
            ) : (
              <div className="space-y-4">
                {reportsList.map((rep) => {
                  const isPending = rep.status === 'pending';
                  return (
                    <div
                      key={rep._id}
                      className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-lg"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className="px-3 py-1 rounded-full text-xs font-black bg-rose-950 text-rose-300 border border-rose-800">
                            🚩 {rep.reason}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider ${
                              isPending
                                ? 'bg-amber-950 text-amber-300 border border-amber-800 animate-pulse'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            Status: {rep.status}
                          </span>
                        </div>
                        <span className="text-xs text-slate-500">
                          Reported on {new Date(rep.createdAt).toLocaleString()}
                        </span>
                      </div>

                      {/* Event and Reporter Info */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-950 border border-slate-800/80">
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">
                            Flagged Event
                          </span>
                          <p className="font-bold text-sm text-white">
                            {rep.eventId?.title || 'Event Removed / Unavailable'}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Organizer: {rep.eventId?.organizerId?.name || 'Unknown'} (
                            {rep.eventId?.organizerId?.email || 'N/A'})
                          </p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-bold block mb-1">
                            Reported By
                          </span>
                          <p className="font-bold text-sm text-slate-200">
                            {rep.reportedBy?.name || 'Anonymous User'}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">{rep.reportedBy?.email}</p>
                        </div>
                      </div>

                      {/* Description */}
                      <div className="text-xs text-slate-300 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/60 space-y-1">
                        <span className="font-bold text-[11px] text-slate-400 block uppercase tracking-wider">
                          Reporter Explanation:
                        </span>
                        <p className="leading-relaxed">
                          {rep.description || 'No additional explanation provided.'}
                        </p>
                      </div>

                      {/* Action Bar */}
                      {isPending && (
                        <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-800/60">
                          <button
                            onClick={() => handleDismissReport(rep._id)}
                            className="px-4 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-bold transition-all cursor-pointer"
                          >
                            Dismiss Report
                          </button>

                          <button
                            onClick={() => handleResolveAndRemove(rep._id, false)}
                            className="px-4 py-2 rounded-xl bg-amber-950/80 hover:bg-amber-900 border border-amber-800 text-amber-200 text-xs font-bold transition-all cursor-pointer"
                          >
                            Cancel Event Only
                          </button>

                          <button
                            onClick={() => handleResolveAndRemove(rep._id, true)}
                            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-900/30 transition-all cursor-pointer"
                          >
                            Remove Event &amp; Suspend Organizer
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ================= MODAL: Reject or Request Changes ================= */}
      {actionEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                {actionType === 'reject' ? (
                  <>
                    <XCircle className="w-5 h-5 text-rose-500" />
                    <span>Reject Event: "{actionEvent.title}"</span>
                  </>
                ) : (
                  <>
                    <FileEdit className="w-5 h-5 text-amber-400" />
                    <span>Request Changes: "{actionEvent.title}"</span>
                  </>
                )}
              </h3>
              <button
                onClick={() => setActionEvent(null)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">
                {actionType === 'reject'
                  ? 'Rejection Reason (This will be shown to the organizer):'
                  : 'Instructions for Organizer (Specify required modifications):'}
              </label>
              <textarea
                rows={4}
                value={actionInputText}
                onChange={(e) => setActionInputText(e.target.value)}
                placeholder={
                  actionType === 'reject'
                    ? 'State specific policy breaches, fraudulent claims, or grounds for disapproval...'
                    : 'Detail the exact corrections needed before re-submitting (e.g. valid venue permit, clear schedule, etc.)...'
                }
                className="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:border-purple-500 outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setActionEvent(null)}
                className="px-4 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={submitActionModal}
                disabled={actionSubmitting}
                className={`px-5 py-2 rounded-xl text-white font-bold text-xs transition-all cursor-pointer ${
                  actionType === 'reject'
                    ? 'bg-rose-600 hover:bg-rose-500'
                    : 'bg-amber-600 hover:bg-amber-500'
                }`}
              >
                {actionSubmitting
                  ? 'Processing...'
                  : actionType === 'reject'
                  ? 'Confirm Rejection'
                  : 'Send Change Request'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: View Event Details ================= */}
      {selectedEvent && (
        <EventDetailsModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
}
