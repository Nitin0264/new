
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Users,
  CalendarDays,
  TrendingUp,
  Plus,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  FileText,
  BarChart3,
  Settings,
  Video,
  Eye,
} from "lucide-react";

const stats = [
  {
    title: "Active Jobs",
    value: "08",
    change: "+2 this month",
    icon: BriefcaseBusiness,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Total Applicants",
    value: "124",
    change: "+18 this week",
    icon: Users,
    color: "bg-violet-50 text-violet-600",
  },
  {
    title: "Interviews",
    value: "12",
    change: "4 upcoming",
    icon: CalendarDays,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Hired Candidates",
    value: "06",
    change: "+2 this month",
    icon: TrendingUp,
    color: "bg-emerald-50 text-emerald-600",
  },
];

const quickActions = [
  {
    title: "Post a New Job",
    description: "Create and publish a job opening",
    icon: Plus,
    link: "/recruiter/create-job",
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
    description: "Review candidate applications",
    icon: Users,
    link: "/recruiter/applications",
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

const recentApplications = [
  {
    name: "Rahul Sharma",
    role: "MERN Stack Developer",
    date: "Today",
    status: "Under Review",
    initials: "RS",
  },
  {
    name: "Priya Verma",
    role: "Frontend React Developer",
    date: "Yesterday",
    status: "Shortlisted",
    initials: "PV",
  },
  {
    name: "Aman Kumar",
    role: "Full Stack Developer",
    date: "Dec 06, 2026",
    status: "Interview",
    initials: "AK",
  },
];

const upcomingInterviews = [
  {
    name: "Priya Verma",
    role: "Frontend React Developer",
    date: "Dec 09, 2026",
    time: "10:30 AM",
  },
  {
    name: "Aman Kumar",
    role: "Full Stack Developer",
    date: "Dec 10, 2026",
    time: "02:00 PM",
  },
];

function statusStyle(status) {
  if (status === "Shortlisted") {
    return "bg-emerald-50 text-emerald-700";
  }
  if (status === "Interview") {
    return "bg-violet-50 text-violet-700";
  }
  return "bg-amber-50 text-amber-700";
}

export default function RecruiterDashboard() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
          <Link to="/recruiter/dashboard" className="text-2xl font-bold tracking-tight text-slate-900">
            Career<span className="text-blue-600">AI</span>
            <span className="ml-2 text-sm font-medium text-slate-400">Recruiter</span>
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
              R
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
              Welcome back, Recruiter!
            </h1>
            <p className="mt-2 text-slate-500">
              Here's what's happening with your hiring activity.
            </p>
          </div>

          <Link
            to="/recruiter/create-job"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={19} />
            Post a New Job
          </Link>
        </div>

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
                  <span className="text-xs font-medium text-emerald-600">
                    {stat.change}
                  </span>
                </div>
                <p className="mt-5 text-sm font-medium text-slate-500">
                  {stat.title}
                </p>
                <h2 className="mt-1 text-3xl font-bold text-slate-900">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </section>

        {/* Quick Actions */}
        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900">Quick Actions</h2>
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
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Recent Applications
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Latest candidates who applied to your jobs.
                </p>
              </div>
              <Link
                to="/recruiter/applications"
                className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View all <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="space-y-4">
              {recentApplications.map((application) => (
                <div
                  key={application.name}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-700">
                      {application.initials}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {application.name}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {application.role}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Applied: {application.date}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(application.status)}`}
                  >
                    {application.status}
                  </span>
                </div>
              ))}
            </div>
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

            <div className="space-y-4">
              {upcomingInterviews.map((interview) => (
                <div
                  key={interview.name}
                  className="rounded-xl border border-slate-100 p-4"
                >
                  <h3 className="font-semibold text-slate-900">
                    {interview.name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {interview.role}
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                    <CalendarDays size={14} />
                    {interview.date}
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                    <Clock size={14} />
                    {interview.time}
                  </div>
                </div>
              ))}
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
          <h2 className="text-xl font-bold text-slate-900">Recruitment Insights</h2>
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
