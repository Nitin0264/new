
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Users,
  CalendarDays,
  TrendingUp,
  Plus,
  ArrowUpRight,
  Clock,
  FileText,
  BarChart3,
  Settings,
  Video,
  Eye,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

import api from "../api/axios";

const quickActions = [
  {
    title: "Post a New Job",
    description: "Create and publish a job opening",
    icon: Plus,
    link: "/recruiter/jobs/create",
    color: "bg-blue-600",
  },
  {
    title: "Manage Jobs",
    description: "Edit and manage your job listings",
    icon: BriefcaseBusiness,
    link: "/recruiter/jobs",
    color: "bg-violet-600",
  },
  {
    title: "View Applicants",
    description: "Review applications from your job listings",
    icon: Users,
    link: "/recruiter/jobs",
    color: "bg-emerald-600",
  },
  {
    title: "Schedule Interviews",
    description: "Manage candidate interviews",
    icon: Video,
    link: "/recruiter/interviews",
    color: "bg-amber-600",
  },
];

function statusStyle(status) {
  const normalizedStatus = String(status || "").toLowerCase();

  if (normalizedStatus === "shortlisted" || normalizedStatus === "accepted") {
    return "bg-emerald-50 text-emerald-700";
  }

  if (normalizedStatus === "rejected" || normalizedStatus === "withdrawn") {
    return "bg-red-50 text-red-700";
  }

  if (normalizedStatus === "reviewed") {
    return "bg-blue-50 text-blue-700";
  }

  return "bg-amber-50 text-amber-700";
}

function formatDate(dateValue) {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name) {
  if (!name) return "NA";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function getApplicationName(application) {
  return (
    application?.applicant?.name ||
    application?.user?.name ||
    application?.candidate?.name ||
    "Candidate"
  );
}

export default function RecruiterDashboard() {
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [profileResponse, jobsResponse] = await Promise.all([
        api.get("/profile"),
        api.get("/jobs/my-jobs"),
      ]);

      const user = profileResponse.data?.user || null;
      const jobList = Array.isArray(jobsResponse.data?.jobs)
        ? jobsResponse.data.jobs
        : [];

      setProfile(user);
      setJobs(jobList);

      // Fetch applications for each job owned by this recruiter.
      const applicationResults = await Promise.allSettled(
        jobList.map((job) =>
          api.get(`/applications/job/${job._id}`)
        )
      );

      const allApplications = [];

      applicationResults.forEach((result, index) => {
        if (result.status !== "fulfilled") return;

        const applications = Array.isArray(
          result.value.data?.applications
        )
          ? result.value.data.applications
          : [];

        applications.forEach((application) => {
          allApplications.push({
            ...application,
            dashboardJob: jobList[index],
          });
        });
      });

      allApplications.sort((a, b) => {
        const dateA = new Date(
          a.appliedAt || a.createdAt || 0
        ).getTime();

        const dateB = new Date(
          b.appliedAt || b.createdAt || 0
        ).getTime();

        return dateB - dateA;
      });

      setRecentApplications(allApplications.slice(0, 4));
    } catch (err) {
      console.error("Recruiter dashboard error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load recruiter dashboard data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const activeJobs = jobs.filter((job) => {
    const status = String(job.status || "active").toLowerCase();
    return status === "active";
  });

  const totalApplicants = jobs.reduce(
    (total, job) => total + Number(job.applicantCount || 0),
    0
  );

  const hiredCandidates = recentApplications.filter(
    (application) =>
      String(application.status || "").toLowerCase() === "accepted"
  ).length;

  const stats = [
    {
      title: "Active Jobs",
      value: activeJobs.length,
      change: "Currently published",
      icon: BriefcaseBusiness,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Applicants",
      value: totalApplicants,
      change: "Across your job listings",
      icon: Users,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Interviews",
      value: "—",
      change: "Interview tracking not connected",
      icon: CalendarDays,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Hired Candidates",
      value: hiredCandidates,
      change: "Accepted applications shown",
      icon: TrendingUp,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  const recruiterName = profile?.name || "Recruiter";

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <Link
            to="/recruiter-dashboard"
            className="text-2xl font-bold tracking-tight text-slate-900"
          >
            Career<span className="text-blue-600">AI</span>
            <span className="ml-2 text-sm font-medium text-slate-400">
              Recruiter
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/recruiter/settings"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50"
              title="Settings"
            >
              <Settings size={19} />
            </Link>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {getInitials(recruiterName)}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-9 lg:px-8">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-blue-600">
              Recruiter Workspace
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Welcome back, {recruiterName}!
            </h1>

            <p className="mt-2 text-slate-500">
              Here's what's happening with your hiring activity.
            </p>
          </div>

          <Link
            to="/recruiter/jobs/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={19} />
            Post a New Job
          </Link>
        </div>

        {error && (
          <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm text-red-700">
              <AlertCircle size={19} />
              {error}
            </div>

            <button
              type="button"
              onClick={fetchDashboardData}
              className="inline-flex items-center gap-2 text-sm font-semibold text-red-700 hover:text-red-900"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={22} />
                  </div>

                  <span className="text-right text-xs font-medium text-slate-500">
                    {stat.change}
                  </span>
                </div>

                <p className="mt-5 text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <h2 className="mt-1 text-3xl font-bold text-slate-900">
                  {loading ? (
                    <LoaderCircle
                      size={25}
                      className="animate-spin text-blue-600"
                    />
                  ) : (
                    stat.value
                  )}
                </h2>
              </div>
            );
          })}
        </section>

        {/* Quick Actions */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900">
              Quick Actions
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Access your main recruiting tools.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.title}
                  to={action.link}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 text-white ${action.color}`}>
                      <Icon size={21} />
                    </div>

                    <ArrowUpRight
                      size={19}
                      className="text-slate-400 transition group-hover:text-blue-600"
                    />
                  </div>

                  <h3 className="mt-5 font-bold text-slate-900">
                    {action.title}
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    {action.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Applications and Interviews */}
        <section className="mt-10 grid gap-7 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Recent Applications
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Latest candidates who applied to your jobs.
                </p>
              </div>

              <Link
                to="/recruiter/jobs"
                className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Manage jobs <ArrowUpRight size={16} />
              </Link>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12 text-slate-500">
                <LoaderCircle className="mr-2 animate-spin" size={21} />
                Loading applications...
              </div>
            ) : recentApplications.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 px-5 py-10 text-center">
                <Users className="mx-auto mb-3 text-slate-300" size={34} />

                <h3 className="font-semibold text-slate-800">
                  No applications yet
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Applications received for your jobs will appear here.
                </p>

                <Link
                  to="/recruiter/jobs/create"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  Post a job <ArrowUpRight size={15} />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentApplications.map((application) => {
                  const applicantName = getApplicationName(application);
                  const jobTitle =
                    application.job?.title ||
                    application.dashboardJob?.title ||
                    "Job application";

                  return (
                    <div
                      key={application._id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-700">
                          {getInitials(applicantName)}
                        </div>

                        <div>
                          <h3 className="font-semibold text-slate-900">
                            {applicantName}
                          </h3>

                          <p className="text-sm text-slate-500">
                            {jobTitle}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Applied:{" "}
                            {formatDate(
                              application.appliedAt || application.createdAt
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(application.status)}`}
                        >
                          {application.status || "Pending"}
                        </span>

                        {application._id && (
                          <Link
                            to={`/recruiter/applications/${application._id}`}
                            title="View candidate"
                            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-blue-600"
                          >
                            <Eye size={17} />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Upcoming Interviews
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your next candidate meetings.
                </p>
              </div>

              <CalendarDays className="text-blue-600" size={21} />
            </div>

            <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center">
              <CalendarDays
                className="mx-auto mb-3 text-slate-300"
                size={32}
              />

              <h3 className="font-semibold text-slate-800">
                Interview tracking is not connected yet
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Your interview schedule will appear here once interview
                management is connected to the backend.
              </p>
            </div>

            <Link
              to="/recruiter/interviews"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Eye size={16} />
              Manage Interviews
            </Link>
          </div>
        </section>

        {/* More Tools */}
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-slate-900">
            Recruitment Insights
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Review your hiring performance and account preferences.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/recruiter/analytics"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              <BarChart3 size={17} />
              View Analytics
            </Link>

            <Link
              to="/recruiter/settings"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Settings size={17} />
              Account Settings
            </Link>

            <Link
              to="/recruiter/jobs"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <FileText size={17} />
              All Job Listings
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
