
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  BriefcaseBusiness,
  CalendarDays,
  Target,
  CheckCircle2,
  Clock,
  XCircle,
  LoaderCircle,
  AlertCircle,
  TrendingUp,
  BarChart3,
} from "lucide-react";

import api from "../api/axios";

const PERIOD_DAYS = {
  "7 Days": 7,
  "30 Days": 30,
  "90 Days": 90,
  "12 Months": 365,
};

const STATUS_CONFIG = [
  {
    title: "Pending",
    statuses: ["pending"],
    color: "bg-amber-500",
    icon: Clock,
  },
  {
    title: "Under Review",
    statuses: ["reviewed"],
    color: "bg-blue-500",
    icon: Users,
  },
  {
    title: "Shortlisted",
    statuses: ["shortlisted"],
    color: "bg-violet-500",
    icon: UserCheck,
  },
  {
    title: "Accepted",
    statuses: ["accepted"],
    color: "bg-emerald-500",
    icon: CheckCircle2,
  },
  {
    title: "Rejected",
    statuses: ["rejected"],
    color: "bg-red-500",
    icon: XCircle,
  },
];

const getStatus = (application) =>
  String(application.status || "pending").toLowerCase();

const getApplicationDate = (application) =>
  application.appliedAt || application.createdAt || null;

const formatNumber = (value) =>
  new Intl.NumberFormat("en-IN").format(value || 0);

const getStartOfDay = (date) => {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
};

const getPeriodStart = (days, referenceDate = new Date()) => {
  const start = getStartOfDay(referenceDate);
  start.setDate(start.getDate() - days + 1);
  return start;
};

const isWithinRange = (dateValue, start, end) => {
  if (!dateValue) return false;

  const date = new Date(dateValue);

  return (
    !Number.isNaN(date.getTime()) &&
    date >= start &&
    date <= end
  );
};

const createTrendBuckets = (period, referenceDate) => {
  const today = getStartOfDay(referenceDate);
  const days = PERIOD_DAYS[period];

  if (period === "12 Months") {
    return Array.from({ length: 12 }, (_, index) => {
      const date = new Date(today.getFullYear(), today.getMonth() - 11 + index, 1);

      return {
        label: date.toLocaleDateString("en-IN", { month: "short" }),
        start: date,
        count: 0,
      };
    });
  }

  const interval = period === "7 Days" ? 1 : 7;
  const bucketCount = Math.ceil(days / interval);
  const start = getPeriodStart(days, referenceDate);

  return Array.from({ length: bucketCount }, (_, index) => {
    const bucketStart = new Date(start);
    bucketStart.setDate(start.getDate() + index * interval);

    const bucketEnd = new Date(bucketStart);
    bucketEnd.setDate(bucketEnd.getDate() + interval);

    const label =
      period === "7 Days"
        ? bucketStart.toLocaleDateString("en-IN", { weekday: "short" })
        : bucketStart.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          });

    return {
      label,
      start: bucketStart,
      end: bucketEnd,
      count: 0,
    };
  });
};

const getTrendData = (applications, period, referenceDate) => {
  const buckets = createTrendBuckets(period, referenceDate);
  const rangeStart = getPeriodStart(PERIOD_DAYS[period], referenceDate);

  applications.forEach((application) => {
    const dateValue = getApplicationDate(application);
    if (!dateValue) return;

    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime()) || date < rangeStart || date > referenceDate) {
      return;
    }

    let bucket;

    if (period === "12 Months") {
      bucket = buckets.find(
        (item) =>
          item.start.getFullYear() === date.getFullYear() &&
          item.start.getMonth() === date.getMonth()
      );
    } else {
      bucket = buckets.find(
        (item) => date >= item.start && date < item.end
      );
    }

    if (bucket) bucket.count += 1;
  });

  return buckets;
};

export default function RecruiterAnalytics() {
  const [period, setPeriod] = useState("7 Days");
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await api.get("/jobs/my-jobs");
        const recruiterJobs =
          data.jobs || data.data?.jobs || [];

        const applicationResponses = await Promise.all(
          recruiterJobs.map(async (job) => {
            try {
              const response = await api.get(
                `/applications/job/${job._id}`
              );

              const jobApplications =
                response.data.applications ||
                response.data.data?.applications ||
                [];

              return jobApplications.map((application) => ({
                ...application,
                job: application.job || job,
                jobId: job._id,
                jobTitle: job.title,
              }));
            } catch (applicationError) {
              console.error(
                `Unable to fetch applications for job ${job._id}:`,
                applicationError
              );

              throw applicationError;
            }
          })
        );

        if (!active) return;

        setJobs(recruiterJobs);
        setApplications(applicationResponses.flat());
      } catch (err) {
        console.error("Recruiter analytics error:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load recruitment analytics. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchAnalytics();

    return () => {
      active = false;
    };
  }, []);

  const analytics = useMemo(() => {
    const now = new Date();
    const days = PERIOD_DAYS[period];

    const periodStart = getPeriodStart(days, now);
    const previousStart = new Date(periodStart);
    previousStart.setDate(previousStart.getDate() - days);

    const currentApplications = applications.filter((application) =>
      isWithinRange(getApplicationDate(application), periodStart, now)
    );

    const previousApplications = applications.filter((application) =>
      isWithinRange(
        getApplicationDate(application),
        previousStart,
        new Date(periodStart.getTime() - 1)
      )
    );

    const countStatus = (list, status) =>
      list.filter((application) => getStatus(application) === status).length;

    const accepted = countStatus(currentApplications, "accepted");
    const shortlisted = countStatus(currentApplications, "shortlisted");
    const rejected = countStatus(currentApplications, "rejected");
    const pending = countStatus(currentApplications, "pending");
    const reviewed = countStatus(currentApplications, "reviewed");

    const hiringRate = currentApplications.length
      ? ((accepted / currentApplications.length) * 100).toFixed(1)
      : "0.0";

    const trend = getTrendData(applications, period, now);

    const jobPerformance = jobs
      .map((job) => {
        const jobApplications = currentApplications.filter(
          (application) =>
            String(application.jobId || application.job?._id) ===
            String(job._id)
        );

        return {
          ...job,
          applications: jobApplications.length,
        };
      })
      .sort((a, b) => b.applications - a.applications);

    const pipeline = STATUS_CONFIG.map((item) => ({
      ...item,
      value: item.statuses.reduce(
        (total, status) => total + countStatus(currentApplications, status),
        0
      ),
    }));

    return {
      totalJobs: jobs.length,
      activeJobs: jobs.filter(
        (job) => String(job.status).toLowerCase() === "active"
      ).length,
      totalApplications: currentApplications.length,
      previousApplications: previousApplications.length,
      accepted,
      shortlisted,
      rejected,
      pending,
      reviewed,
      hiringRate,
      trend,
      jobPerformance,
      pipeline,
      maxApplications: Math.max(1, ...trend.map((item) => item.count)),
    };
  }, [jobs, applications, period]);

  const stats = [
    {
      title: "Total Jobs",
      value: formatNumber(analytics.totalJobs),
      description: "All jobs posted",
      icon: BriefcaseBusiness,
      iconStyle: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Active Jobs",
      value: formatNumber(analytics.activeJobs),
      description: "Currently accepting applications",
      icon: Target,
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      title: "Applications",
      value: formatNumber(analytics.totalApplications),
      description: `Received in the last ${period.toLowerCase()}`,
      icon: Users,
      iconStyle: "bg-violet-50 text-violet-600",
    },
    {
      title: "Hiring Rate",
      value: `${analytics.hiringRate}%`,
      description: "Accepted applications in selected period",
      icon: TrendingUp,
      iconStyle: "bg-emerald-50 text-emerald-600",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-600">
          <LoaderCircle size={22} className="animate-spin text-indigo-600" />
          Loading recruitment analytics...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
        <div className="w-full max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center">
          <AlertCircle className="mx-auto mb-4 text-red-500" size={34} />
          <h2 className="text-xl font-bold text-slate-900">
            Analytics unavailable
          </h2>
          <p className="mt-2 text-sm text-slate-500">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 text-slate-900 md:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-indigo-600">
              Recruiter Workspace
            </p>
            <h1 className="text-3xl font-black tracking-tight">
              Hiring Analytics
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Track your real recruitment performance and application activity.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <CalendarDays size={18} className="text-slate-500" />
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="bg-transparent text-sm font-medium text-slate-700 outline-none"
            >
              {Object.keys(PERIOD_DAYS).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50">
                  <span className={`flex h-full w-full items-center justify-center rounded-xl ${stat.iconStyle}`}>
                    <Icon size={22} />
                  </span>
                </div>

                <p className="text-sm text-slate-500">{stat.title}</p>
                <h2 className="mt-2 text-3xl font-black text-slate-900">
                  {stat.value}
                </h2>
                <p className="mt-2 text-xs text-slate-400">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Application Trends</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Applications received during {period.toLowerCase()}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-medium text-indigo-600">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
                Applications
              </div>
            </div>

            {analytics.totalApplications === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center text-center">
                <BarChart3 size={36} className="text-slate-300" />
                <p className="mt-3 text-sm font-semibold text-slate-600">
                  No applications in this period
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Application activity will appear here when candidates apply.
                </p>
              </div>
            ) : (
              <div className="flex h-64 items-end justify-between gap-2 border-b border-slate-100 pb-2 sm:gap-3">
                {analytics.trend.map((item, index) => (
                  <div
                    key={`${item.label}-${index}`}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-3"
                  >
                    <span className="text-[11px] font-semibold text-slate-600">
                      {item.count}
                    </span>

                    <div
                      className="w-full max-w-12 rounded-t-lg bg-indigo-500 transition-all duration-300 hover:bg-indigo-700"
                      style={{
                        height: `${Math.max(
                          item.count > 0 ? 5 : 0,
                          (item.count / analytics.maxApplications) * 75
                        )}%`,
                        minHeight: item.count > 0 ? "6px" : "0",
                      }}
                    />

                    <span className="max-w-full truncate text-[10px] text-slate-500 sm:text-xs">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold">Hiring Summary</h2>
            <p className="mt-1 text-sm text-slate-500">
              Recruitment overview for {period.toLowerCase()}
            </p>

            <div className="my-8 text-center">
              <div className="mx-auto flex h-36 w-36 flex-col items-center justify-center rounded-full border-[12px] border-indigo-100">
                <span className="text-3xl font-black text-slate-900">
                  {formatNumber(analytics.accepted)}
                </span>
                <span className="text-xs text-slate-500">
                  Accepted
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <SummaryRow
                label="Active Jobs"
                value={analytics.activeJobs}
                color="bg-blue-500"
              />
              <SummaryRow
                label="Total Applicants"
                value={analytics.totalApplications}
                color="bg-violet-500"
              />
              <SummaryRow
                label="Shortlisted"
                value={analytics.shortlisted}
                color="bg-emerald-500"
              />
            </div>
          </section>
        </div>

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-7">
            <h2 className="text-lg font-bold">Job Performance</h2>
            <p className="mt-1 text-sm text-slate-500">
              Compare application activity across your job postings.
            </p>
          </div>

          {analytics.jobPerformance.length === 0 ? (
            <EmptyState message="You haven't posted any jobs yet." />
          ) : (
            <div className="space-y-7">
              {analytics.jobPerformance.map((job) => {
                const percentage = analytics.totalApplications
                  ? (job.applications / analytics.totalApplications) * 100
                  : 0;

                return (
                  <div key={job._id}>
                    <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-800">
                          {job.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">
                          {job.company} · {job.status || "Unknown status"}
                        </p>
                      </div>

                      <span className="text-xs font-semibold text-slate-500">
                        {formatNumber(job.applications)} Applications
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-500 transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-7">
            <h2 className="text-lg font-bold">Hiring Pipeline</h2>
            <p className="mt-1 text-sm text-slate-500">
              Application status distribution for {period.toLowerCase()}.
            </p>
          </div>

          {analytics.totalApplications === 0 ? (
            <EmptyState message="There are no applications to show in this period." />
          ) : (
            <div className="space-y-6">
              {analytics.pipeline.map((item) => {
                const Icon = item.icon;
                const percentage = analytics.totalApplications
                  ? (item.value / analytics.totalApplications) * 100
                  : 0;

                return (
                  <div key={item.title}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500">
                          <Icon size={20} />
                        </span>
                        <span className="text-sm font-medium text-slate-700">
                          {item.title}
                        </span>
                      </div>

                      <span className="text-sm font-bold text-slate-900">
                        {formatNumber(item.value)}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <TrendingUp size={22} className="shrink-0 text-blue-600" />
          <div>
            <h3 className="font-semibold text-blue-900">
              Analytics data source
            </h3>
            <p className="mt-1 text-sm text-blue-700">
              These figures are calculated from your jobs and application
              records. Job views and percentage growth are not displayed
              because view tracking and historical snapshots are not currently
              implemented.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ label, value, color }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
        <span className="text-sm text-slate-600">{label}</span>
      </div>
      <span className="text-sm font-bold text-slate-900">
        {formatNumber(value)}
      </span>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="rounded-xl bg-slate-50 px-5 py-10 text-center">
      <BarChart3 size={30} className="mx-auto text-slate-300" />
      <p className="mt-3 text-sm text-slate-500">{message}</p>
    </div>
  );
}
