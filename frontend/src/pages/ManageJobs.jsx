
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Plus,
  Search,
  MapPin,
  Pencil,
  Trash2,
  Eye,
  Users,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  Building2,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";
import api from "../api/axios";

const getJobsFromResponse = (data) => {
  if (Array.isArray(data?.jobs)) return data.jobs;
  if (Array.isArray(data?.data?.jobs)) return data.data.jobs;
  return [];
};

const formatDate = (date) => {
  if (!date) return "Recently posted";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Recently posted";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const statusStyles = {
  active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  closed: "bg-red-50 text-red-700 ring-red-600/20",
  draft: "bg-amber-50 text-amber-700 ring-amber-600/20",
};

export default function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState("");

  const fetchJobs = useCallback(async (showRefresh = false) => {
    try {
      setError("");
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      const response = await api.get("/jobs/my-jobs");
      setJobs(getJobsFromResponse(response.data));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your jobs. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return jobs.filter((job) => {
      const matchesSearch =
        !query ||
        [job.title, job.company, job.location, job.employmentType]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "all" ||
        String(job.status || "active").toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [jobs, search, statusFilter]);

  const stats = useMemo(
    () => ({
      total: jobs.length,
      active: jobs.filter(
        (job) => String(job.status).toLowerCase() === "active"
      ).length,
      closed: jobs.filter(
        (job) => String(job.status).toLowerCase() === "closed"
      ).length,
      applicants: jobs.reduce(
        (total, job) => total + Number(job.applicantCount || 0),
        0
      ),
    }),
    [jobs]
  );

  const updateJobStatus = async (job) => {
    const currentStatus = String(job.status || "active").toLowerCase();
    const nextStatus = currentStatus === "active" ? "closed" : "active";

    if (
      !window.confirm(
        `Are you sure you want to ${
          nextStatus === "active" ? "reopen" : "close"
        } "${job.title}"?`
      )
    ) {
      return;
    }

    try {
      setActionId(job._id);
      setError("");

      const response = await api.put(`/jobs/${job._id}`, {
        status: nextStatus,
      });

      const updatedJob = response.data?.job || response.data?.data?.job;

      setJobs((previous) =>
        previous.map((item) =>
          item._id === job._id
            ? { ...item, ...(updatedJob || {}), status: nextStatus }
            : item
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update this job. Please try again."
      );
    } finally {
      setActionId("");
    }
  };

  const deleteJob = async (job) => {
    if (
      !window.confirm(
        `Delete "${job.title}" permanently? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setActionId(job._id);
      setError("");
      await api.delete(`/jobs/${job._id}`);
      setJobs((previous) => previous.filter((item) => item._id !== job._id));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this job. Please try again."
      );
    } finally {
      setActionId("");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <LoaderCircle className="h-6 w-6 animate-spin text-indigo-600" />
          <span>Loading your jobs...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-indigo-600">
              RECRUITER WORKSPACE
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Manage Jobs
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Create, monitor, edit, and manage your job listings.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => fetchJobs(true)}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>

            <Link
              to="/recruiter/jobs/create"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Post a New Job
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Jobs",
              value: stats.total,
              icon: BriefcaseBusiness,
              color: "text-indigo-600 bg-indigo-50",
            },
            {
              label: "Active Jobs",
              value: stats.active,
              icon: CheckCircle2,
              color: "text-emerald-600 bg-emerald-50",
            },
            {
              label: "Closed Jobs",
              value: stats.closed,
              icon: XCircle,
              color: "text-red-600 bg-red-50",
            },
            {
              label: "Total Applicants",
              value: stats.applicants,
              icon: Users,
              color: "text-violet-600 bg-violet-50",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                    <p className="mt-2 text-2xl font-bold text-gray-900">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by job title, company, or location..."
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">Your Job Listings</h2>
            <span className="text-sm text-gray-500">
              {filteredJobs.length} result{filteredJobs.length !== 1 ? "s" : ""}
            </span>
          </div>

          {filteredJobs.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <BriefcaseBusiness className="h-7 w-7" />
              </div>
              <h3 className="mt-4 font-semibold text-gray-900">
                {jobs.length === 0 ? "No jobs posted yet" : "No matching jobs"}
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                {jobs.length === 0
                  ? "Create your first job listing to start receiving applications."
                  : "Try changing your search or status filter."}
              </p>
              {jobs.length === 0 && (
                <Link
                  to="/recruiter/jobs/create"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" />
                  Create Job
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredJobs.map((job) => {
                const status = String(job.status || "active").toLowerCase();
                const isBusy = actionId === job._id;

                return (
                  <div
                    key={job._id}
                    className="flex flex-col gap-5 p-5 transition hover:bg-gray-50/70 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="flex min-w-0 gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                        {job.companyLogo ? (
                          <img
                            src={job.companyLogo}
                            alt={`${job.company || "Company"} logo`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Building2 className="h-6 w-6 text-gray-400" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate font-semibold text-gray-900">
                            {job.title}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
                              statusStyles[status] ||
                              "bg-gray-100 text-gray-700 ring-gray-300"
                            }`}
                          >
                            {status}
                          </span>
                        </div>

                        <p className="mt-1 text-sm text-gray-600">
                          {job.company || "Company not specified"}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-gray-500">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {job.location || "Location not specified"}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock3 className="h-3.5 w-3.5" />
                            {job.employmentType || "Employment type not specified"}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" />
                            {Number(job.applicantCount || 0)} applicants
                          </span>
                          <span>Posted {formatDate(job.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <Link
                        to={`/jobs/${job._id}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </Link>

                      <Link
                        to={`/recruiter/jobs/${job._id}/applications`}
                        className="inline-flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
                      >
                        <Users className="h-4 w-4" />
                        Applicants
                      </Link>

                      <Link
                        to={`/recruiter/jobs/${job._id}/edit`}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Link>

                      {status !== "draft" && (
                        <button
                          type="button"
                          onClick={() => updateJobStatus(job)}
                          disabled={isBusy}
                          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                          {isBusy
                            ? "Saving..."
                            : status === "active"
                              ? "Close"
                              : "Reopen"}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => deleteJob(job)}
                        disabled={isBusy}
                        aria-label={`Delete ${job.title}`}
                        className="inline-flex items-center justify-center rounded-lg border border-red-100 bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
                      >
                        {isBusy ? (
                          <LoaderCircle className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
