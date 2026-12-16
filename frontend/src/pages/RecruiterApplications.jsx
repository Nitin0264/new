
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Users,
  MapPin,
  CalendarDays,
  BriefcaseBusiness,
  Eye,
  FileText,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";
import api from "../api/axios";

const statuses = [
  "All",
  "Pending",
  "Reviewed",
  "Shortlisted",
  "Rejected",
  "Accepted",
  "Withdrawn",
];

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

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function RecruiterApplications() {
  const { jobId } = useParams();

  const [applications, setApplications] = useState([]);
  const [job, setJob] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get(`/applications/job/${jobId}`);

      if (data.success === false) {
        throw new Error(data.message || "Unable to load applications.");
      }

      const records = data.applications || [];
      setApplications(records);

      if (records.length > 0 && records[0].job) {
        setJob(records[0].job);
      } else {
        // Fetch the job separately when there are no applications.
        try {
          const jobResponse = await api.get(`/jobs/${jobId}`);
          setJob(jobResponse.data.job || jobResponse.data);
        } catch {
          setJob(null);
        }
      }
    } catch (err) {
      console.error("Fetch recruiter applications error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load applicants. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [jobId]);

  const filteredApplications = useMemo(() => {
    const term = search.trim().toLowerCase();

    return applications.filter((application) => {
      const applicant = application.applicant || {};
      const name = applicant.name || "";
      const email = applicant.email || "";
      const headline = applicant.headline || "";

      const matchesSearch =
        name.toLowerCase().includes(term) ||
        email.toLowerCase().includes(term) ||
        headline.toLowerCase().includes(term);

      const matchesStatus =
        filter === "All" || application.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, filter]);

  const countByStatus = (status) =>
    applications.filter((item) => item.status === status).length;

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 md:px-10">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/recruiter/jobs"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to Manage Jobs
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-blue-600">
              Recruiter Workspace
            </p>
            <h1 className="text-3xl font-bold text-slate-900">
              Job Applicants
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {job?.title
                ? `Applicants for ${job.title}`
                : "Review and manage applications for this job."}
            </p>
          </div>

          <button
            type="button"
            onClick={fetchApplications}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Applicants", value: applications.length },
            { label: "Pending", value: countByStatus("Pending") },
            { label: "Shortlisted", value: countByStatus("Shortlisted") },
            { label: "Rejected", value: countByStatus("Rejected") },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <p className="text-sm text-slate-500">{stat.label}</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {loading ? "..." : stat.value}
              </h2>
            </div>
          ))}
        </div>

        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-md">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search applicant name, email..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status === "All" ? "All Applications" : status}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-900">
              Applications Received
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {loading
                ? "Loading applicants..."
                : `${filteredApplications.length} applicants found`}
            </p>
          </div>

          {loading ? (
            <div className="flex flex-col items-center py-16 text-slate-500">
              <LoaderCircle size={32} className="animate-spin text-blue-600" />
              <p className="mt-3 text-sm">Loading applicants...</p>
            </div>
          ) : filteredApplications.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {filteredApplications.map((application) => {
                const applicant = application.applicant || {};
                const name = applicant.name || "Unnamed Applicant";

                return (
                  <div
                    key={application._id}
                    className="flex flex-col justify-between gap-5 p-5 transition hover:bg-slate-50 md:flex-row md:items-center"
                  >
                    <div className="flex min-w-0 gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-lg font-bold text-blue-600">
                        {applicant.profilePicture ? (
                          <img
                            src={applicant.profilePicture}
                            alt={name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          name.charAt(0).toUpperCase()
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-900">{name}</h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {applicant.email || "Email unavailable"}
                        </p>

                        {applicant.headline && (
                          <p className="mt-1 text-sm text-slate-600">
                            {applicant.headline}
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                          {applicant.location && (
                            <span className="flex items-center gap-1">
                              <MapPin size={14} />
                              {applicant.location}
                            </span>
                          )}

                          <span className="flex items-center gap-1">
                            <CalendarDays size={14} />
                            Applied {formatDate(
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

                      {application.resumeUrl && (
                        <a
                          href={application.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                        >
                          <FileText size={16} />
                          Resume
                        </a>
                      )}

                      <Link
                        to={`/recruiter/applications/${application._id}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        <Eye size={16} />
                        View Candidate
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-5 py-16 text-center">
              <Users size={42} className="mx-auto mb-4 text-slate-300" />
              <h3 className="font-bold text-slate-800">
                {applications.length === 0
                  ? "No applications received yet"
                  : "No applicants found"}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {applications.length === 0
                  ? "Applicants will appear here when candidates apply for this job."
                  : "Try changing your search or status filter."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
