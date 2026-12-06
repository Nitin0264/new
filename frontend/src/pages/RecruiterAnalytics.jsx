
import { useState } from "react";
import {
  Eye,
  Users,
  UserCheck,
  TrendingUp,
  TrendingDown,
  BriefcaseBusiness,
  CalendarDays,
  ArrowUpRight,
  Target,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";

const weeklyData = [
  { day: "Mon", applications: 18, views: 65 },
  { day: "Tue", applications: 25, views: 82 },
  { day: "Wed", applications: 32, views: 95 },
  { day: "Thu", applications: 22, views: 74 },
  { day: "Fri", applications: 40, views: 120 },
  { day: "Sat", applications: 30, views: 90 },
  { day: "Sun", applications: 45, views: 140 },
];

const jobPerformance = [
  {
    title: "MERN Stack Developer",
    views: 420,
    applications: 85,
    percentage: 85,
  },
  {
    title: "Frontend React Developer",
    views: 350,
    applications: 62,
    percentage: 65,
  },
  {
    title: "Backend Developer",
    views: 280,
    applications: 43,
    percentage: 45,
  },
  {
    title: "UI/UX Designer",
    views: 190,
    applications: 28,
    percentage: 30,
  },
];

const hiringPipeline = [
  {
    title: "Applications Received",
    value: 218,
    icon: <Users size={20} />,
    color: "bg-blue-500",
    width: "100%",
  },
  {
    title: "Under Review",
    value: 85,
    icon: <Clock size={20} />,
    color: "bg-amber-500",
    width: "39%",
  },
  {
    title: "Shortlisted",
    value: 52,
    icon: <UserCheck size={20} />,
    color: "bg-violet-500",
    width: "24%",
  },
  {
    title: "Hired",
    value: 18,
    icon: <CheckCircle2 size={20} />,
    color: "bg-green-500",
    width: "8%",
  },
  {
    title: "Rejected",
    value: 63,
    icon: <XCircle size={20} />,
    color: "bg-red-400",
    width: "29%",
  },
];

export default function RecruiterAnalytics() {
  const [period, setPeriod] = useState("7 Days");

  const stats = [
    {
      title: "Total Job Views",
      value: "2,840",
      change: "+18.5%",
      positive: true,
      icon: <Eye size={22} />,
    },
    {
      title: "Applications",
      value: "218",
      change: "+12.8%",
      positive: true,
      icon: <Users size={22} />,
    },
    {
      title: "Shortlisted",
      value: "52",
      change: "+8.2%",
      positive: true,
      icon: <UserCheck size={22} />,
    },
    {
      title: "Hiring Rate",
      value: "8.3%",
      change: "-2.1%",
      positive: false,
      icon: <Target size={22} />,
    },
  ];

  const maxApplications = Math.max(
    ...weeklyData.map((item) => item.applications)
  );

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
              Hiring Analytics
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Track recruitment performance and hiring activities.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <CalendarDays size={18} className="text-slate-500" />

            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="bg-transparent text-sm font-medium text-slate-700 outline-none"
            >
              <option>7 Days</option>
              <option>30 Days</option>
              <option>90 Days</option>
              <option>12 Months</option>
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  {stat.icon}
                </div>

                <span
                  className={`flex items-center gap-1 text-xs font-semibold ${
                    stat.positive
                      ? "text-green-600"
                      : "text-red-500"
                  }`}
                >
                  {stat.positive ? (
                    <TrendingUp size={15} />
                  ) : (
                    <TrendingDown size={15} />
                  )}
                  {stat.change}
                </span>
              </div>

              <p className="text-sm text-slate-500">
                {stat.title}
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {stat.value}
              </h2>

              <p className="mt-2 text-xs text-slate-400">
                Compared to previous period
              </p>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-3">

          {/* Weekly Applications Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Application Trends
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Applications received throughout the week
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-blue-600">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                Applications
              </div>
            </div>

            <div className="flex h-64 items-end justify-between gap-3 border-b border-slate-100 pb-2">
              {weeklyData.map((item) => (
                <div
                  key={item.day}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                >
                  <span className="text-xs font-semibold text-slate-600">
                    {item.applications}
                  </span>

                  <div
                    className="w-full max-w-12 rounded-t-lg bg-blue-500 transition-all duration-300 hover:bg-blue-700"
                    style={{
                      height: `${
                        (item.applications / maxApplications) * 75
                      }%`,
                      minHeight: "8px",
                    }}
                  />

                  <span className="text-xs text-slate-500">
                    {item.day}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Hiring Summary */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Hiring Summary
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Current recruitment overview
            </p>

            <div className="my-8 text-center">
              <div className="mx-auto flex h-36 w-36 flex-col items-center justify-center rounded-full border-[12px] border-blue-100">
                <span className="text-3xl font-bold text-slate-900">
                  18
                </span>

                <span className="text-xs text-slate-500">
                  Candidates Hired
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <SummaryRow
                label="Active Jobs"
                value="8"
                color="bg-blue-500"
              />

              <SummaryRow
                label="Total Applicants"
                value="218"
                color="bg-violet-500"
              />

              <SummaryRow
                label="Shortlisted"
                value="52"
                color="bg-green-500"
              />
            </div>
          </div>
        </div>

        {/* Job Performance */}
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-7">
            <h2 className="text-lg font-bold text-slate-900">
              Job Performance
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Compare views and applications across your job postings.
            </p>
          </div>

          <div className="space-y-7">
            {jobPerformance.map((job) => (
              <div key={job.title}>
                <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row">
                  <h3 className="text-sm font-semibold text-slate-800">
                    {job.title}
                  </h3>

                  <div className="flex gap-4 text-xs text-slate-500">
                    <span>{job.views} Views</span>
                    <span>{job.applications} Applications</span>
                  </div>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-500 transition-all"
                    style={{ width: `${job.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hiring Pipeline */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-7">
            <h2 className="text-lg font-bold text-slate-900">
              Hiring Pipeline
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Understand how candidates move through your recruitment process.
            </p>
          </div>

          <div className="space-y-6">
            {hiringPipeline.map((item) => (
              <div key={item.title}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-500">
                      {item.icon}
                    </span>

                    <span className="text-sm font-medium text-slate-700">
                      {item.title}
                    </span>
                  </div>

                  <span className="text-sm font-bold text-slate-900">
                    {item.value}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: item.width }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <TrendingUp
            size={22}
            className="shrink-0 text-blue-600"
          />

          <div>
            <h3 className="font-semibold text-blue-900">
              Recruitment Performance
            </h3>

            <p className="mt-1 text-sm text-blue-700">
              Your recruitment analytics will become dynamic once we connect
              the dashboard with real job views and application data.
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

        <span className="text-sm text-slate-600">
          {label}
        </span>
      </div>

      <span className="text-sm font-bold text-slate-900">
        {value}
      </span>
    </div>
  );
}
