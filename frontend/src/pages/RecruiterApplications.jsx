
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  Search,
  MapPin,
  BriefcaseBusiness,
  FileText,
  Eye,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  UserRound,
  Mail,
  CalendarDays,
  Filter,
  Inbox,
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
  Pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  Reviewed: "bg-blue-50 text-blue-700 ring-blue-600/20",
  Shortlisted: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Rejected: "bg-red-50 text-red-700 ring-red-600/20",
  Accepted: "bg-violet-50 text-violet-700 ring-violet-600/20",
  Withdrawn: "bg-gray-100 text-gray-600 ring-gray-500/20",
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

const getApplications = (data) => {
  if (Array.isArray(data?.applications)) return data.applications;
  if (Array.isArray(data?.data?.applications)) return data.data.applications;
  return [];
};

const getJob = (data) => data?.job || data?.data?.job || data?.data || data;

const getApplicantName = (applicant) => {
  if (!applicant) return "Candidate";
  return (
    applicant.name ||
    [applicant.firstName, applicant.lastName].filter(Boolean).join(" ") ||
    "Candidate"
  );
};

export default function RecruiterApplications() {
  const { jobId } = useParams();

  const [applications, setApplications] = useState([]);
  const [job, setJob] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchApplications = useCallback(
    async (showRefresh = false) => {
      try {
        setError("");
        if (showRefresh) setRefreshing(true);
        else setLoading(true);

        const response = await api.get(`/applications/job/${jobId}`);
        const records = getApplications(response.data);

        setApplications(records);

        const populatedJob = records.find((item) => item.job)?.job;

        if (populatedJob && typeof populatedJob === "object") {
          setJob(populatedJob);
        } else {
          try {
            const jobResponse = await api.get(`/jobs/${jobId}`);
            setJob(getJob(jobResponse.data));
          } catch {
            setJob(null);
          }
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load applications for this job."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [jobId]
  );

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return applications.filter((application) => {
      const applicant = application.applicant || {};
      const name = getApplicantName(applicant);
      const email = applicant.email || "";
      const headline = applicant.headline || applicant.bio || "";
      const skills = Array.isArray(applicant.skills)
        ? applicant.skills.join(" ")
        : "";

      const matchesSearch =
        !query ||
        [name, email, headline, skills]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "All" ||
        String(application.status || "Pending").toLowerCase() ===
          statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const counts = useMemo(() => {
    const result = {
      total: applications.length,
      Pending: 0,
      Reviewed: 0,
      Shortlisted: 0,
      Rejected: 0,
      Accepted: 0,
      Withdrawn: 0,
    };

    applications.forEach((application) => {
      const status = application.status || "Pending";
      if (Object.prototype.hasOwnProperty.call(result, status)) {
        result[status] += 1;
      }
    });

    return result;
  }, [applications]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <LoaderCircle className="h-6 w-6 animate-spin text-indigo-600" />
          <span>Loading applications...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/recruiter/jobs"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Manage Jobs
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-indigo-600">
              RECRUITER WORKSPACE
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Job Applications
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Review candidates who have applied for this position.
            </p>
            {job && (
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600">
                <span className="inline-flex items-center gap-1.5 font-medium text-gray-900">
                  <BriefcaseBusiness className="h-4 w-4 text-indigo-600" />
                  {job.title}
                </span>
                {job.company && (
                  <span className="inline-flex items-center gap-1.5">
                    {job.company}
                  </span>
                )}
                {job.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {job.location}
                  </span>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => fetchApplications(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Applications",
              value: counts.total,
              icon: Users,
              color: "bg-indigo-50 text-indigo-600",
            },
            {
              label: "Pending Review",
              value: counts.Pending,
              icon: Inbox,
              color: "bg-amber-50 text-amber-600",
            },
            {
              label: "Shortlisted",
              value: counts.Shortlisted,
              icon: UserRound,
              color: "bg-emerald-50 text-emerald-600",
            },
            {
              label: "Accepted",
              value: counts.Accepted,
              icon: FileText,
              color: "bg-violet-50 text-violet-600",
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
              placeholder="Search candidates by name, email, headline, or skills..."
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="relative">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-9 text-sm text-gray-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-48"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status === "All" ? "All statuses" : status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-gray-900">Applicants</h2>
            <span className="text-sm text-gray-500">
              {filteredApplications.length} result
              {filteredApplications.length !== 1 ? "s" : ""}
            </span>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Users className="h-7 w-7" />
              </div>
              <h3 className="mt-4 font-semibold text-gray-900">
                {applications.length === 0
                  ? "No applications yet"
                  : "No matching candidates"}
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                {applications.length === 0
                  ? "Applications for this job will appear here when candidates apply."
                  : "Try another search term or change the status filter."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredApplications.map((application) => {
                const applicant = application.applicant || {};
                const name = getApplicantName(applicant);
                const status = application.status || "Pending";
                const resumeUrl = application.resumeUrl || applicant.resumeUrl;

                return (
                  <div
                    key={application._id}
                    className="flex flex-col gap-5 p-5 transition hover:bg-gray-50/70 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="flex min-w-0 gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-50 text-indigo-600">
                        {applicant.profilePicture ? (
                          <img
                            src={applicant.profilePicture}
                            alt={name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <UserRound className="h-6 w-6" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-gray-900">
                            {name}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                              statusStyles[status] ||
                              "bg-gray-100 text-gray-700 ring-gray-300"
                            }`}
                          >
                            {status}
                          </span>
                        </div>

                        {applicant.headline && (
                          <p className="mt-1 text-sm text-gray-600">
                            {applicant.headline}
                          </p>
                        )}

                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-gray-500">
                          {applicant.email && (
                            <span className="inline-flex items-center gap-1">
                              <Mail className="h-3.5 w-3.5" />
                              {applicant.email}
                            </span>
                          )}

                          {applicant.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              {applicant.location}
                            </span>
                          )}

                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-3.5 w-3.5" />
                            Applied {formatDate(application.appliedAt || application.createdAt)}
                          </span>
                        </div>

                        {Array.isArray(applicant.skills) &&
                          applicant.skills.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {applicant.skills.slice(0, 5).map((skill, index) => (
                                <span
                                  key={`${skill}-${index}`}
                                  className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
                                >
                                  {skill}
                                </span>
                              ))}
                              {applicant.skills.length > 5 && (
                                <span className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-500">
                                  +{applicant.skills.length - 5} more
                                </span>
                              )}
                            </div>
                          )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      {resumeUrl && (
                        <a
                          href={resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                          <FileText className="h-4 w-4" />
                          Resume
                        </a>
                      )}

                      <Link
                        to={`/recruiter/applications/${application._id}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                      >
                        <Eye className="h-4 w-4" />
                        View Candidate
                      </Link>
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
