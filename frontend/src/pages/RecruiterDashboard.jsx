
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Plus,
  Users,
  Eye,
  TrendingUp,
  Settings,
  Bell,
  ArrowUpRight,
  Sparkles,
  ClipboardList,
  Building2,
} from "lucide-react";

function RecruiterDashboard() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Navbar */}
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/" className="text-2xl font-black text-indigo-600">
            CareerAI<span className="text-slate-900">.</span>
          </Link>

          <div className="hidden items-center gap-7 md:flex">
            <Link
              to="/recruiter-dashboard"
              className="text-sm font-semibold text-indigo-600"
            >
              Dashboard
            </Link>

            <Link
              to="/recruiter/jobs"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              Manage Jobs
            </Link>

            <Link
              to="/recruiter/jobs/create"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              Post a Job
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Notifications"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
            >
              <Bell size={19} />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
              R
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-5 py-9">
        {/* Welcome */}
        <section className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600">
              <Sparkles size={16} />
              Recruiter workspace
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Recruiter Dashboard
            </h1>

            <p className="mt-2 text-slate-500">
              Manage your job listings and find the right talent for your team.
            </p>
          </div>

          <Link
            to="/recruiter/jobs/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <Plus size={18} />
            Post a new job
          </Link>
        </section>

        {/* Statistics */}
        <section className="mb-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total jobs posted"
            value="—"
            description="Your published listings"
            icon={BriefcaseBusiness}
            iconColor="text-indigo-600"
            iconBg="bg-indigo-50"
          />

          <StatCard
            title="Active listings"
            value="—"
            description="Currently accepting applications"
            icon={ClipboardList}
            iconColor="text-emerald-600"
            iconBg="bg-emerald-50"
          />

          <StatCard
            title="Total applicants"
            value="—"
            description="Candidates who applied"
            icon={Users}
            iconColor="text-blue-600"
            iconBg="bg-blue-50"
          />

          <StatCard
            title="Job views"
            value="—"
            description="Views across your listings"
            icon={Eye}
            iconColor="text-amber-600"
            iconBg="bg-amber-50"
          />
        </section>

        {/* Main content */}
        <div className="grid items-start gap-7 lg:grid-cols-[1fr_340px]">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold">Your job listings</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Create and manage your recruitment opportunities.
                </p>
              </div>

              <Link
                to="/recruiter/jobs"
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Manage all jobs <ArrowUpRight size={15} className="inline" />
              </Link>
            </div>

            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                <BriefcaseBusiness size={26} />
              </div>

              <h3 className="mt-5 text-lg font-bold">
                Your job listings will appear here
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Start building your recruitment pipeline by publishing your
                first job opportunity on CareerAI.
              </p>

              <Link
                to="/recruiter/jobs/create"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Plus size={17} />
                Create your first job
              </Link>
            </div>
          </section>

          {/* Sidebar */}
          <aside className="space-y-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold">Quick actions</h2>
                <Settings size={18} className="text-slate-400" />
              </div>

              <div className="mt-4 space-y-3">
                <QuickAction
                  to="/recruiter/jobs/create"
                  icon={Plus}
                  label="Post a new job"
                />

                <QuickAction
                  to="/recruiter/jobs"
                  icon={BriefcaseBusiness}
                  label="Manage job listings"
                />

                <QuickAction
                  to="/profile"
                  icon={Building2}
                  label="View your profile"
                />
              </div>
            </section>

            <section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5">
              <Sparkles size={24} className="text-indigo-600" />

              <h2 className="mt-3 font-bold">
                AI Recruitment Assistant
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                CareerAI will help recruiters discover suitable candidates
                and simplify the hiring process.
              </p>

              <p className="mt-3 text-xs font-semibold text-indigo-600">
                AI recruitment features coming soon
              </p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <TrendingUp size={19} className="text-emerald-600" />
                <h2 className="font-bold">Recruitment tip</h2>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Write clear job descriptions and mention the skills required
                to attract more relevant candidates.
              </p>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor,
  iconBg,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">{title}</span>

        <div className={`rounded-xl p-2.5 ${iconBg} ${iconColor}`}>
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-black">{value}</p>
      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function QuickAction({ to, icon: Icon, label }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50"
    >
      <Icon size={19} className="text-indigo-600" />
      <span className="flex-1 text-sm font-semibold">{label}</span>
      <ArrowUpRight size={16} className="text-slate-400" />
    </Link>
  );
}

export default RecruiterDashboard;
