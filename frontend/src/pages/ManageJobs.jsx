
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Plus,
  Search,
  MapPin,
  Pencil,
  Trash2,
  Eye,
  Clock,
  Users,
  Building2,
  Filter,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import api from "../api/axios";

export default function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);

  // Fetch recruiter jobs from MongoDB
  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/jobs/my-jobs");

      setJobs(response.data.jobs || []);
    } catch (err) {
      console.error("Fetch recruiter jobs error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load your job postings. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Search and filter jobs
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        job.title?.toLowerCase().includes(searchText) ||
        job.company?.toLowerCase().includes(searchText) ||
        job.location?.toLowerCase().includes(searchText);

      const status = (job.status || "draft").toLowerCase();

      const matchesFilter =
        filter === "All" || status === filter.toLowerCase();

      return matchesSearch && matchesFilter;
    });
  }, [jobs, search, filter]);

  // Job statistics
  const totalJobs = jobs.length;

  const activeJobs = jobs.filter(
    (job) => job.status === "active"
  ).length;

  const totalApplicants = jobs.reduce(
    (total, job) => total + (Number(job.applicantCount) || 0),
    0
  );

  // Change job status in MongoDB
  const toggleStatus = async (job) => {
    const nextStatus =
      job.status === "active" ? "closed" : "active";

    try {
      setActionId(job._id);
      setError("");

      const response = await api.put(`/jobs/${job._id}`, {
        status: nextStatus,
      });

      setJobs((previousJobs) =>
        previousJobs.map((item) =>
          item._id === job._id
            ? { ...item, ...response.data.job }
            : item
        )
      );
    } catch (err) {
      console.error("Update job status error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update job status."
      );
    } finally {
      setActionId(null);
    }
  };

  // Delete job from MongoDB
  const deleteJob = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setActionId(id);
      setError("");

      await api.delete(`/jobs/${id}`);

      setJobs((previousJobs) =>
        previousJobs.filter((job) => job._id !== id)
      );
    } catch (err) {
      console.error("Delete job error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to delete this job."
      );
    } finally {
      setActionId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (status) => {
    switch ((status || "").toLowerCase()) {
      case "active":
        return "bg-green-50 text-green-700";

      case "closed":
        return "bg-slate-100 text-slate-600";

      case "draft":
        return "bg-amber-50 text-amber-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 md:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-blue-600">
              Recruiter Workspace
            </p>

            <h1 className="text-3xl font-bold text-slate-900">
              Manage Jobs
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your job postings and track their performance.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchJobs}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              to="/recruiter/create-job"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              <Plus size={19} />
              Post a New Job
            </Link>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />

            <div className="flex-1">
              {error}
            </div>

            <button
              onClick={() => setError("")}
              className="font-semibold hover:text-red-900"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <StatCard
            title="Total Jobs"
            value={loading ? "..." : totalJobs}
            icon={<BriefcaseBusiness size={22} />}
          />

          <StatCard
            title="Active Jobs"
            value={loading ? "..." : activeJobs}
            icon={<Building2 size={22} />}
          />

          <StatCard
            title="Total Applicants"
            value={loading ? "..." : totalApplicants}
            icon={<Users size={22} />}
          />
        </div>

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-md">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs or companies..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <Filter size={18} className="text-slate-500" />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="All">All Jobs</option>
              <option value="Active">Active</option>
              <option value="Closed">Closed</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
        </div>

        {/* Job Listings */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-900">
              Your Job Postings
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {loading ? "Loading jobs..." : `${filteredJobs.length} jobs found`}
            </p>
          </div>

          <div className="divide-y divide-slate-100">

            {loading ? (
              <div className="px-5 py-16 text-center">
                <RefreshCw
                  size={30}
                  className="mx-auto mb-4 animate-spin text-blue-600"
                />

                <p className="font-medium text-slate-700">
                  Loading your job postings...
                </p>
              </div>
            ) : filteredJobs.length > 0 ? (
              filteredJobs.map((job) => {
                const status = (job.status || "draft").toLowerCase();
                const isBusy = actionId === job._id;

                return (
                  <div
                    key={job._id}
                    className="flex flex-col gap-5 p-5 transition hover:bg-slate-50 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="flex gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-blue-50 text-blue-600">
                        {job.companyLogo ? (
                          <img
                            src={job.companyLogo}
                            alt={job.company || "Company"}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <BriefcaseBusiness size={23} />
                        )}
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900">
                          {job.title}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          {job.company}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {job.location}
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock size={14} />
                            {job.employmentType || "Not specified"}
                          </span>

                          <span className="flex items-center gap-1">
                            <Users size={14} />
                            {job.applicantCount || 0} Applicants
                          </span>

                          <span>
                            Posted: {formatDate(job.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(status)}`}
                      >
                        {status}
                      </span>

                      <button
                        onClick={() => toggleStatus(job)}
                        disabled={isBusy || status === "draft"}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isBusy
                          ? "Updating..."
                          : status === "active"
                            ? "Close Job"
                            : status === "closed"
                              ? "Activate"
                              : "Draft"}
                      </button>

                      <Link
                        to={`/jobs/${job._id}`}
                        title="View Job"
                        className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Eye size={17} />
                      </Link>

                      <button
                        type="button"
                        title="Job editing page is not connected yet"
                        disabled
                        className="cursor-not-allowed rounded-lg border border-slate-200 p-2.5 text-slate-400 opacity-50"
                      >
                        <Link to={`/recruiter/jobs/${job._id}/edit`}>
                          Edit
                        </Link>
                        <Pencil size={17} />
                      </button>

                      <button
                        title="Delete Job"
                        onClick={() => deleteJob(job._id)}
                        disabled={isBusy}
                        className="rounded-lg border border-slate-200 p-2.5 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="px-5 py-16 text-center">
                <BriefcaseBusiness
                  size={40}
                  className="mx-auto mb-4 text-slate-300"
                />

                <h3 className="font-bold text-slate-800">
                  {jobs.length === 0
                    ? "You haven't posted any jobs yet"
                    : "No jobs found"}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {jobs.length === 0
                    ? "Create your first job posting to start receiving applications."
                    : "Try changing your search or filter."}
                </p>

                {jobs.length === 0 && (
                  <Link
                    to="/recruiter/create-job"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    <Plus size={17} />
                    Post Your First Job
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        {icon}
      </div>

      <p className="text-sm text-slate-500">{title}</p>

      <h2 className="mt-2 text-3xl font-bold text-slate-900">
        {value}
      </h2>
    </div>
  );
}
