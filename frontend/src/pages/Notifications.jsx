import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft, Bell, BriefcaseBusiness, CalendarDays, CheckCheck,
  CheckCircle2, Clock, MessageSquare, Sparkles, Trash2, UserRound,
  X, LoaderCircle, AlertCircle, RefreshCw,
} from "lucide-react";
import api from "../api/axios";

const notificationTypes = {
  application: { icon: BriefcaseBusiness, color: "bg-blue-50 text-blue-600", label: "Application" },
  interview: { icon: CalendarDays, color: "bg-purple-50 text-purple-600", label: "Interview" },
  message: { icon: MessageSquare, color: "bg-green-50 text-green-600", label: "Message" },
  feedback: { icon: MessageSquare, color: "bg-indigo-50 text-indigo-600", label: "Feedback" },
  recommendation: { icon: Sparkles, color: "bg-amber-50 text-amber-600", label: "Recommendation" },
  connection: { icon: UserRound, color: "bg-pink-50 text-pink-600", label: "Connection" },
  system: { icon: Bell, color: "bg-slate-100 text-slate-600", label: "System" },
};

const filters = ["All", "Unread", "Applications", "Interviews", "Messages"];

const formatRelativeTime = (dateValue) => {
  if (!dateValue) return "Date unavailable";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 172800) return "Yesterday";
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const formatDateGroup = (dateValue) => {
  if (!dateValue) return "Earlier";
  const date = new Date(dateValue);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return "Earlier";
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/notifications");
      setNotifications(response.data.notifications || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load notifications. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications]
  );

  const filteredNotifications = useMemo(
    () => notifications.filter((notification) => {
      if (activeFilter === "Unread") return !notification.read;
      if (activeFilter === "Applications") return notification.type === "application";
      if (activeFilter === "Interviews") return notification.type === "interview";
      if (activeFilter === "Messages") return ["message", "feedback"].includes(notification.type);
      return true;
    }),
    [notifications, activeFilter]
  );

  const markAsRead = async (id) => {
    try {
      setBusyId(id);
      setError("");
      const response = await api.patch(`/notifications/${id}/read`);
      const updated = response.data.notification;
      setNotifications((previous) =>
        previous.map((item) => item._id === id ? { ...item, ...(updated || {}), read: true } : item)
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to mark notification as read.");
    } finally {
      setBusyId("");
    }
  };

  const markAllAsRead = async () => {
    try {
      setBusyId("all");
      setError("");
      await api.patch("/notifications/read-all");
      setNotifications((previous) => previous.map((item) => ({ ...item, read: true })));
      setSuccessMessage("All notifications marked as read.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update notifications.");
    } finally {
      setBusyId("");
    }
  };

  const deleteNotification = async (id) => {
    try {
      setBusyId(id);
      setError("");
      await api.delete(`/notifications/${id}`);
      setNotifications((previous) => previous.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete notification.");
    } finally {
      setBusyId("");
    }
  };

  const clearAllNotifications = async () => {
    if (!window.confirm("Are you sure you want to clear all notifications?")) return;
    try {
      setBusyId("all");
      setError("");
      await api.delete("/notifications/clear-all");
      setNotifications([]);
      setSuccessMessage("All notifications have been cleared.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to clear notifications.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link to="/dashboard" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-600">
          <ArrowLeft size={18} /> Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-blue-600">
              <Bell size={19} /><span className="text-sm font-semibold">Your Updates</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900">Notifications</h1>
            <p className="mt-2 text-sm text-slate-500">Stay updated with your applications, interviews, and messages.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={markAllAsRead} disabled={unreadCount === 0 || busyId !== ""} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
              {busyId === "all" ? <LoaderCircle size={17} className="animate-spin" /> : <CheckCheck size={17} />}
              Mark all read
            </button>
            <button onClick={clearAllNotifications} disabled={notifications.length === 0 || busyId !== ""} className="flex items-center gap-2 rounded-xl border border-red-100 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50">
              <Trash2 size={17} /> Clear all
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
            <button onClick={() => setError("")} className="ml-auto text-red-500 hover:text-red-700" aria-label="Dismiss error"><X size={17} /></button>
          </div>
        )}

        {successMessage && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={18} /><span>{successMessage}</span>
            <button onClick={() => setSuccessMessage("")} className="ml-auto" aria-label="Dismiss message"><X size={17} /></button>
          </div>
        )}

        <div className="mb-7 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div><p className="text-sm text-slate-500">Total Notifications</p><h2 className="mt-2 text-3xl font-bold text-slate-900">{notifications.length}</h2></div>
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600"><Bell size={23} /></div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div><p className="text-sm text-slate-500">Unread Notifications</p><h2 className="mt-2 text-3xl font-bold text-slate-900">{unreadCount}</h2></div>
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600"><Clock size={23} /></div>
            </div>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button key={filter} onClick={() => setActiveFilter(filter)} className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${activeFilter === filter ? "bg-blue-600 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"}`}>
              {filter}
              {filter === "Unread" && unreadCount > 0 && <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs">{unreadCount}</span>}
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
            <div><h2 className="font-bold text-slate-900">Recent Notifications</h2><p className="mt-1 text-sm text-slate-500">{filteredNotifications.length} notifications found</p></div>
            <button onClick={fetchNotifications} disabled={loading} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-blue-600 disabled:opacity-50" title="Refresh notifications">
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <LoaderCircle size={34} className="animate-spin text-blue-600" />
              <p className="mt-4 text-sm text-slate-500">Loading your notifications...</p>
            </div>
          ) : filteredNotifications.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {filteredNotifications.map((notification) => {
                const config = notificationTypes[notification.type] || notificationTypes.system;
                const Icon = config.icon;
                const createdAt = notification.createdAt || notification.updatedAt;
                return (
                  <div key={notification._id} className={`flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-start ${!notification.read ? "bg-blue-50/30" : "bg-white"}`}>
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${config.color}`}><Icon size={22} /></div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-900">{notification.title}</h3>
                        {!notification.read && <span className="h-2 w-2 rounded-full bg-blue-600" />}
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{notification.message}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span>{formatRelativeTime(createdAt)}</span><span>•</span><span>{formatDateGroup(createdAt)}</span><span>•</span>
                        <span className="capitalize">{config.label}</span>
                        {notification.link && (
                          <><span>•</span><Link to={notification.link} onClick={() => { if (!notification.read) markAsRead(notification._id); }} className="font-semibold text-blue-600 hover:text-blue-700">View details</Link></>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {!notification.read && (
                        <button onClick={() => markAsRead(notification._id)} disabled={busyId === notification._id} title="Mark as read" className="rounded-lg p-2 text-slate-400 transition hover:bg-green-50 hover:text-green-600 disabled:opacity-50">
                          {busyId === notification._id ? <LoaderCircle size={18} className="animate-spin" /> : <CheckCheck size={18} />}
                        </button>
                      )}
                      <button onClick={() => deleteNotification(notification._id)} disabled={busyId === notification._id} title="Delete notification" className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"><X size={19} /></button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><Bell size={30} /></div>
              <h3 className="font-bold text-slate-800">{notifications.length === 0 ? "You're all caught up" : "No notifications found"}</h3>
              <p className="mt-2 text-sm text-slate-500">{notifications.length === 0 ? "New application updates and feedback will appear here." : "Try selecting another filter to see your notifications."}</p>
            </div>
          )}
        </div>

        <div className="mt-7 rounded-2xl border border-blue-100 bg-blue-50 p-6">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-1 shrink-0 text-blue-600" size={20} />
            <div><h3 className="font-bold text-blue-900">Stay ahead in your career</h3><p className="mt-1 text-sm leading-6 text-blue-700">Check your notifications regularly so you never miss an important application update or recruiter feedback.</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}