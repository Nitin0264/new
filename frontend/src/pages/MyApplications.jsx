
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  FileText,
  Hourglass,
  LoaderCircle,
  RefreshCw,
  RotateCcw,
} from "lucide-react";

import api from "../api/axios";

const statusStyles = {
  Pending: "bg-blue-50 text-blue-700",
  Reviewed: "bg-amber-50 text-amber-700",
  Shortlisted: "bg-green-50 text-green-700",
  Rejected: "bg-red-50 text-red-700",
  Accepted: "bg-emerald-50 text-emerald-700",
  Withdrawn: "bg-slate-100 text-slate-600",
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [withdrawingId, setWithdrawingId] = useState(null);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/applications/my-applications");

      if (!data.success) {
        throw new Error(data.message || "Unable to fetch applications.");
      }

      setApplications(data.applications || []);
    } catch (err) {
      console.error("Fetch applications error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load your applications. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleWithdraw = async (applicationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application?"
    );

    if (!confirmed) return;

    try {
      setWithdrawingId(applicationId);
      setError("");
      setSuccessMessage("");

      const { data } = await api.patch(
        `/applications/${applicationId}/withdraw`
      );

      if (!data.success) {
        throw new Error(data.message || "Unable to withdraw application.");
      }

      setApplications((previous) =>
        previous.map((application) =>
          application._id === applicationId
            ? { ...application, status: "Withdrawn" }
            : application
        )
      );

      setSuccessMessage("Your application has been withdrawn successfully.");
    } catch (err) {
      console.error("Withdraw application error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to withdraw this application."
      );
    } finally {
      setWithdrawingId(null);
    }
  };

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const job = application.job || {};

      const title = job.title || "";
      const company = job.company || "";

      const matchesSearch =
        title.toLowerCase().includes(search.toLowerCase()) ||
        company.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || application.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [applications, search, filter]);

  const stats = [
    {
      title: "Total Applications",
      value: applications.length,
      icon: <BriefcaseBusiness size={22} />,
      color: "text-blue-600 bg-blue-50",
    },
    {
      title: "Under Review",
      value: applications.filter((a) => a.status === "Reviewed").length,
      icon: <Hourglass size={22} />,
      color: "text-amber-600 bg-amber-50",
    },
    {
      title: "Shortlisted",
      value: applications.filter((a) => a.status === "Shortlisted").length,
      icon: <CheckCircle2 size={22} />,
      color: "text-green-600 bg-green-50",
    },
    {
      title: "Rejected",
      value: applications.filter((a) => a.status === "Rejected").length,
      icon: <XCircle size={22} />,
      color: "text-red-600 bg-red-50",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 md:px-10">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-blue-600">
              Job Seeker Workspace
            </p>

            <h1 className="text-3xl font-bold text-slate-900">
              My Applications
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Track your job applications and stay updated on your progress.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchApplications}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div
                className={`mb-5 flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
              >
                {stat.icon}
              </div>

              <p className="text-sm text-slate-500">{stat.title}</p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {loading ? "..." : stat.value}
              </h2>
            </div>
          ))}
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {successMessage}
          </div>
        )}

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-md">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs or companies..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
          >
            <option value="All">All Applications</option>
            <option value="Pending">Pending</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Accepted">Accepted</option>
            <option value="Rejected">Rejected</option>
            <option value="Withdrawn">Withdrawn</option>
          </select>
        </div>

        {/* Applications List */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-900">
              Application History
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {loading
                ? "Loading applications..."
                : `${filteredApplications.length} applications found`}
            </p>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <LoaderCircle size={34} className="animate-spin text-blue-600" />
              <p className="mt-4 text-sm text-slate-500">
                Loading your applications...
              </p>
            </div>
          ) : filteredApplications.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {filteredApplications.map((application) => {
                const job = application.job || {};

                const canWithdraw = [
                  "Pending",
                  "Reviewed",
                  "Shortlisted",
                ].includes(application.status);

                return (
                  <div
                    key={application._id}
                    className="flex flex-col gap-5 p-5 transition hover:bg-slate-50 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="flex min-w-0 gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-blue-50 text-blue-600">
                        {job.companyLogo ? (
                          <img
                            src={job.companyLogo}
                            alt={job.company || "Company"}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <BriefcaseBusiness size={26} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-900">
                          {job.title || "Job no longer available"}
                        </h3>

                        <p className="mt-1 text-sm font-medium text-slate-600">
                          {job.company || "Company unavailable"}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {job.location || "Location not specified"}
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock size={14} />
                            {job.employmentType || "Type not specified"}
                          </span>

                          <span className="flex items-center gap-1">
                            <CalendarDays size={14} />
                            {formatDate(
                              application.appliedAt || application.createdAt
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-2 text-xs font-semibold ${
                          statusStyles[application.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {application.status || "Pending"}
                      </span>

                      <Link
                        to={`/applications/${application._id}`}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                      >
                        <FileText size={16} />
                        View Details
                      </Link>

                      {job._id && (
                        <Link
                          to={`/jobs/${job._id}`}
                          className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye size={16} />
                          View Job
                        </Link>
                      )}

                      {canWithdraw && (
                        <button
                          type="button"
                          onClick={() => handleWithdraw(application._id)}
                          disabled={withdrawingId === application._id}
                          className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {withdrawingId === application._id ? (
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <RotateCcw size={16} />
                          )}
                          Withdraw
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-5 py-16 text-center">
              <FileText
                size={42}
                className="mx-auto mb-4 text-slate-300"
              />

              <h3 className="font-bold text-slate-800">
                {applications.length === 0
                  ? "You haven't applied to any jobs yet"
                  : "No applications found"}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {applications.length === 0
                  ? "Explore opportunities and submit your first application."
                  : "Try changing your search or status filter."}
              </p>

              <Link
                to="/jobs"
                className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Explore Jobs
              </Link>
            </div>
          )}
        </div>

        {/* Bottom CTA */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50 p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-blue-900">
              Looking for more opportunities?
            </h3>

            <p className="mt-1 text-sm text-blue-700">
              Discover new jobs that match your skills and career goals.
            </p>
          </div>

          <Link
            to="/jobs"
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Find Jobs
          </Link>
        </div>
      </div>
    </div>
  );
}
