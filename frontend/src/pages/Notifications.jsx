
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  CheckCheck,
  CheckCircle2,
  Clock,
  MessageSquare,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

const initialNotifications = [
  {
    id: "1",
    type: "application",
    title: "Application under review",
    message:
      "Your application for MERN Stack Developer at TechNova Solutions is now under review.",
    time: "10 minutes ago",
    date: "Today",
    read: false,
    icon: BriefcaseBusiness,
    color: "bg-blue-50 text-blue-600",
  },
  {
    id: "2",
    type: "interview",
    title: "Interview scheduled",
    message:
      "Your technical interview for Frontend React Developer has been scheduled for December 12, 2026.",
    time: "2 hours ago",
    date: "Today",
    read: false,
    icon: CalendarDays,
    color: "bg-purple-50 text-purple-600",
  },
  {
    id: "3",
    type: "message",
    title: "New recruiter message",
    message:
      "The hiring team at PixelCraft Technologies has sent you a message.",
    time: "Yesterday",
    date: "Yesterday",
    read: false,
    icon: MessageSquare,
    color: "bg-green-50 text-green-600",
  },
  {
    id: "4",
    type: "application",
    title: "Application shortlisted",
    message:
      "Congratulations! Your profile has been shortlisted for Frontend React Developer.",
    time: "Yesterday",
    date: "Yesterday",
    read: true,
    icon: CheckCircle2,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    id: "5",
    type: "recommendation",
    title: "New jobs match your profile",
    message:
      "We found new React.js and MERN Stack opportunities matching your skills.",
    time: "2 days ago",
    date: "Earlier",
    read: true,
    icon: Sparkles,
    color: "bg-amber-50 text-amber-600",
  },
  {
    id: "6",
    type: "connection",
    title: "New connection request",
    message:
      "A recruiter has sent you a connection request.",
    time: "3 days ago",
    date: "Earlier",
    read: true,
    icon: UserRound,
    color: "bg-pink-50 text-pink-600",
  },
];

export default function Notifications() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [activeFilter, setActiveFilter] = useState("All");

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const filters = ["All", "Unread", "Applications", "Interviews", "Messages"];

  const filteredNotifications = notifications.filter((notification) => {
    if (activeFilter === "Unread") return !notification.read;
    if (activeFilter === "Applications")
      return notification.type === "application";
    if (activeFilter === "Interviews")
      return notification.type === "interview";
    if (activeFilter === "Messages")
      return notification.type === "message";

    return true;
  });

  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((previous) =>
      previous.filter((notification) => notification.id !== id)
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Back navigation */}
        <Link
          to="/dashboard"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-blue-600">
              <Bell size={19} />
              <span className="text-sm font-semibold">
                Your Updates
              </span>
            </div>

            <h1 className="text-3xl font-bold text-slate-900">
              Notifications
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Stay updated with your applications, interviews, and messages.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCheck size={17} />
              Mark all read
            </button>

            <button
              onClick={clearAllNotifications}
              disabled={notifications.length === 0}
              className="flex items-center gap-2 rounded-xl border border-red-100 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 size={17} />
              Clear all
            </button>
          </div>
        </div>

        {/* Notification summary */}
        <div className="mb-7 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Total Notifications
                </p>
                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {notifications.length}
                </h2>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Bell size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Unread Notifications
                </p>
                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {unreadCount}
                </h2>
              </div>

              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Clock size={23} />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-5 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                activeFilter === filter
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {filter}
              {filter === "Unread" && unreadCount > 0 && (
                <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Notifications list */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

          <div className="border-b border-slate-100 px-6 py-5">
            <h2 className="font-bold text-slate-900">
              Recent Notifications
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {filteredNotifications.length} notifications found
            </p>
          </div>

          {filteredNotifications.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {filteredNotifications.map((notification) => {
                const Icon = notification.icon;

                return (
                  <div
                    key={notification.id}
                    className={`flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-start ${
                      !notification.read ? "bg-blue-50/30" : "bg-white"
                    }`}
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${notification.color}`}
                    >
                      <Icon size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-900">
                          {notification.title}
                        </h3>

                        {!notification.read && (
                          <span className="h-2 w-2 rounded-full bg-blue-600" />
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {notification.message}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span>{notification.time}</span>
                        <span>•</span>
                        <span>{notification.date}</span>
                        <span>•</span>
                        <span className="capitalize">
                          {notification.type}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {!notification.read && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                          title="Mark as read"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-green-50 hover:text-green-600"
                        >
                          <CheckCheck size={18} />
                        </button>
                      )}

                      <button
                        onClick={() =>
                          deleteNotification(notification.id)
                        }
                        title="Delete notification"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <X size={19} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Bell size={30} />
              </div>

              <h3 className="font-bold text-slate-800">
                No notifications found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                You're all caught up. Check back later for new updates.
              </p>

              {notifications.length === 0 && (
                <button
                  onClick={() => setNotifications(initialNotifications)}
                  className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Restore Demo Notifications
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-7 rounded-2xl border border-blue-100 bg-blue-50 p-6">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-1 shrink-0 text-blue-600" size={20} />

            <div>
              <h3 className="font-bold text-blue-900">
                Stay ahead in your career
              </h3>

              <p className="mt-1 text-sm leading-6 text-blue-700">
                Keep checking your notifications so you never miss an
                interview invitation or important application update.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
