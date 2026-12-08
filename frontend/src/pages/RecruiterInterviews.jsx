
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  CalendarDays,
  Clock,
  Video,
  MapPin,
  UserRound,
  BriefcaseBusiness,
  CheckCircle2,
  XCircle,
  MessageSquare,
  CalendarClock,
  X,
} from "lucide-react";

const initialInterviews = [
  {
    id: "1",
    candidate: "Rahul Sharma",
    email: "rahul.sharma@example.com",
    jobTitle: "MERN Stack Developer",
    date: "2026-12-12",
    time: "11:00",
    type: "Technical Interview",
    mode: "Online",
    status: "Scheduled",
  },
  {
    id: "2",
    candidate: "Priya Verma",
    email: "priya.verma@example.com",
    jobTitle: "Frontend React Developer",
    date: "2026-12-13",
    time: "14:30",
    type: "HR Interview",
    mode: "Online",
    status: "Scheduled",
  },
  {
    id: "3",
    candidate: "Aman Singh",
    email: "aman.singh@example.com",
    jobTitle: "Full Stack Developer",
    date: "2026-12-09",
    time: "10:00",
    type: "Technical Interview",
    mode: "In-person",
    status: "Completed",
  },
  {
    id: "4",
    candidate: "Neha Gupta",
    email: "neha.gupta@example.com",
    jobTitle: "Backend Developer",
    date: "2026-12-15",
    time: "12:00",
    type: "Managerial Interview",
    mode: "Online",
    status: "Scheduled",
  },
];

export default function RecruiterInterviews() {
  const [interviews, setInterviews] = useState(initialInterviews);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [decision, setDecision] = useState("Pending");

  const filteredInterviews = interviews.filter((interview) => {
    const matchesSearch =
      interview.candidate.toLowerCase().includes(search.toLowerCase()) ||
      interview.jobTitle.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || interview.status === filter;

    return matchesSearch && matchesFilter;
  });

  const updateStatus = (id, status) => {
    setInterviews((previous) =>
      previous.map((interview) =>
        interview.id === id
          ? { ...interview, status }
          : interview
      )
    );
  };

  const openFeedback = (interview) => {
    setSelectedInterview(interview);
    setFeedback(interview.feedback || "");
    setDecision(interview.decision || "Pending");
  };

  const saveFeedback = (e) => {
    e.preventDefault();

    setInterviews((previous) =>
      previous.map((interview) =>
        interview.id === selectedInterview.id
          ? {
              ...interview,
              feedback,
              decision,
              status: "Completed",
            }
          : interview
      )
    );

    setSelectedInterview(null);
  };

  const stats = [
    {
      label: "Total Interviews",
      value: interviews.length,
      icon: <CalendarDays size={22} />,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Scheduled",
      value: interviews.filter((i) => i.status === "Scheduled").length,
      icon: <Clock size={22} />,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Completed",
      value: interviews.filter((i) => i.status === "Completed").length,
      icon: <CheckCircle2 size={22} />,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Cancelled",
      value: interviews.filter((i) => i.status === "Cancelled").length,
      icon: <XCircle size={22} />,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-blue-600">
              Recruiter Workspace
            </p>

            <h1 className="text-3xl font-bold text-slate-900">
              Interview Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage candidate interviews and hiring decisions.
            </p>
          </div>

          <Link
            to="/recruiter/applications"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <UserRound size={17} />
            View Applications
          </Link>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className={`mb-5 flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
                {stat.icon}
              </div>

              <p className="text-sm text-slate-500">{stat.label}</p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {stat.value}
              </h2>
            </div>
          ))}
        </div>

        {/* Search and filters */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidates or jobs..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
          >
            <option value="All">All Interviews</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Interview list */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-900">
              Candidate Interviews
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {filteredInterviews.length} interviews found
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredInterviews.length > 0 ? (
              filteredInterviews.map((interview) => (
                <div
                  key={interview.id}
                  className="flex flex-col justify-between gap-5 p-5 transition hover:bg-slate-50 lg:flex-row lg:items-center"
                >
                  <div className="flex gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <UserRound size={26} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900">
                        {interview.candidate}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {interview.email}
                      </p>

                      <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                        <BriefcaseBusiness size={15} />
                        {interview.jobTitle}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <CalendarDays size={14} />
                          {interview.date}
                        </span>

                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {interview.time}
                        </span>

                        <span className="flex items-center gap-1">
                          {interview.mode === "Online" ? (
                            <Video size={14} />
                          ) : (
                            <MapPin size={14} />
                          )}
                          {interview.mode}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-2 text-xs font-semibold ${
                        interview.status === "Scheduled"
                          ? "bg-blue-50 text-blue-700"
                          : interview.status === "Completed"
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {interview.status}
                    </span>

                    {interview.status === "Scheduled" && (
                      <button
                        onClick={() => updateStatus(interview.id, "Cancelled")}
                        className="rounded-lg border border-red-100 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                      >
                        Cancel
                      </button>
                    )}

                    <button
                      onClick={() => openFeedback(interview)}
                      className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      <MessageSquare size={16} />
                      {interview.status === "Completed"
                        ? "View Feedback"
                        : "Add Feedback"}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-5 py-16 text-center">
                <CalendarDays
                  size={42}
                  className="mx-auto mb-4 text-slate-300"
                />

                <h3 className="font-bold text-slate-800">
                  No interviews found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Try another search or filter.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Feedback modal */}
        {selectedInterview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl sm:p-8">
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Interview Feedback
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {selectedInterview.candidate}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedInterview(null)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={saveFeedback}>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Hiring Decision
                </label>

                <select
                  value={decision}
                  onChange={(e) => setDecision(e.target.value)}
                  className="mb-5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="Pending">Pending</option>
                  <option value="Shortlisted">Shortlisted</option>
                  <option value="Selected">Selected</option>
                  <option value="Rejected">Rejected</option>
                </select>

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Interview Feedback
                </label>

                <textarea
                  rows={5}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Write your interview observations and feedback..."
                  className="w-full rounded-xl border border-slate-200 p-4 outline-none focus:border-blue-500"
                  required
                />

                <div className="mt-6 flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Save Feedback
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedInterview(null)}
                    className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Close
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
