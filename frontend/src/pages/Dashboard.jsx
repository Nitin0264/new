
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  UserRound,
  BriefcaseBusiness,
  Bookmark,
  FileText,
  ArrowUpRight,
  MapPin,
  Sparkles,
  Settings,
  Bell,
  Plus,
  CheckCircle2,
  TrendingUp,
  GraduationCap,
  AlertCircle,
  LoaderCircle,
  Target,
  Menu,
  X,
  Search,
  ChevronRight,
} from "lucide-react";

import api from "../api/axios";

const calculateProfileCompletion = (profile) => {
  if (!profile) return 0;

  const checks = [
    Boolean(profile.name?.trim()),
    Boolean(profile.headline?.trim()),
    Boolean(profile.location?.trim()),
    Boolean(
      profile.education?.some(
        (item) => item.institution?.trim() && item.degree?.trim()
      )
    ),
    Boolean(profile.skills?.some((skill) => skill?.trim())),
    Boolean(profile.preferredJobRoles?.some((role) => role?.trim())),
  ];

  return Math.round(
    (checks.filter(Boolean).length / checks.length) * 100
  );
};

const navigationLinks = [
  { label: "Dashboard", path: "/dashboard" },
  { label: "Find Jobs", path: "/jobs" },
  { label: "Saved Jobs", path: "/saved-jobs" },
  { label: "My Applications", path: "/my-applications" },
  { label: "My Profile", path: "/profile" },
];

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-100",
  Reviewed: "bg-blue-50 text-blue-700 ring-blue-100",
  Shortlisted: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  Accepted: "bg-green-50 text-green-700 ring-green-100",
  Rejected: "bg-red-50 text-red-700 ring-red-100",
  Withdrawn: "bg-slate-100 text-slate-600 ring-slate-200",
};

function StatCard({
  label,
  value,
  icon: Icon,
  iconColor,
  iconBackground,
  footer,
  loading,
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div className={`rounded-xl p-2.5 ${iconBackground}`}>
          <Icon size={20} className={iconColor} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-black tracking-tight text-slate-900">
        {loading ? (
          <span className="text-2xl text-slate-300">...</span>
        ) : (
          value
        )}
      </p>

      {footer && <div className="mt-3">{footer}</div>}
    </div>
  );
}

function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState("");

  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] =
    useState(true);
  const [recommendationsError, setRecommendationsError] = useState("");

  const [savedJobsCount, setSavedJobsCount] = useState(0);
  const [savedJobsLoading, setSavedJobsLoading] = useState(true);

  const [applicationsCount, setApplicationsCount] = useState(0);
  const [applications, setApplications] = useState([]);
  const [applicationsLoading, setApplicationsLoading] = useState(true);

  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(true);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await api.get("/profile");

        if (isMounted && data.success) {
          setProfile(data.user);
        }
      } catch (err) {
        console.error("Dashboard profile error:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load your profile. Please try again."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchLatestJobs = async () => {
      try {
        setJobsLoading(true);
        setJobsError("");

        const { data } = await api.get("/jobs?limit=3");

        if (isMounted && data.success) {
          setJobs(data.jobs || []);
          setTotalJobs(data.totalJobs ?? data.jobs?.length ?? 0);
        }
      } catch (err) {
        console.error("Dashboard jobs error:", err);

        if (isMounted) {
          setJobsError(
            err.response?.data?.message ||
              "Unable to load job opportunities."
          );
        }
      } finally {
        if (isMounted) setJobsLoading(false);
      }
    };

    fetchLatestJobs();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchRecommendations = async () => {
      try {
        setRecommendationsLoading(true);
        setRecommendationsError("");

        const { data } = await api.get("/jobs/recommended");

        if (isMounted && data.success) {
          setRecommendedJobs(data.recommendations || []);
        }
      } catch (err) {
        console.error("AI recommendations error:", err);

        if (isMounted) {
          setRecommendationsError(
            err.response?.data?.message ||
              "Unable to load personalized recommendations."
          );
        }
      } finally {
        if (isMounted) setRecommendationsLoading(false);
      }
    };

    fetchRecommendations();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchSavedJobsCount = async () => {
      try {
        setSavedJobsLoading(true);

        const { data } = await api.get("/saved-jobs");

        if (isMounted && data.success) {
          setSavedJobsCount(
            data.totalSavedJobs ?? data.savedJobs?.length ?? 0
          );
        }
      } catch (err) {
        console.error("Dashboard saved jobs error:", err);

        if (isMounted) setSavedJobsCount(0);
      } finally {
        if (isMounted) setSavedJobsLoading(false);
      }
    };

    fetchSavedJobsCount();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchApplications = async () => {
      try {
        setApplicationsLoading(true);

        const { data } = await api.get("/applications/my-applications");

        if (isMounted && data.success) {
          const applicationList = data.applications || [];

          setApplications(applicationList);
          setApplicationsCount(
            data.totalApplications ?? applicationList.length
          );
        }
      } catch (err) {
        console.error("Dashboard applications error:", err);

        if (isMounted) {
          setApplicationsCount(0);
          setApplications([]);
        }
      } finally {
        if (isMounted) setApplicationsLoading(false);
      }
    };

    fetchApplications();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchNotifications = async () => {
      try {
        setNotificationsLoading(true);

        const { data } = await api.get("/notifications");

        if (isMounted && data.success) {
          setUnreadNotifications(data.unreadCount ?? 0);
        }
      } catch (err) {
        console.error("Dashboard notifications error:", err);

        if (isMounted) setUnreadNotifications(0);
      } finally {
        if (isMounted) setNotificationsLoading(false);
      }
    };

    fetchNotifications();

    return () => {
      isMounted = false;
    };
  }, []);

  const profileCompletion = calculateProfileCompletion(profile);
  const firstName = profile?.name?.trim()?.split(/\s+/)[0] || "there";
  const hasCompletedProfile = profileCompletion === 100;
  const education = profile?.education?.[0];

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            onClick={closeMobileMenu}
            className="text-2xl font-black tracking-tight text-indigo-600"
          >
            CareerAI<span className="text-slate-900">.</span>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {navigationLinks.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`rounded-xl px-4 py-2.5 text-sm transition ${
                  item.path === "/dashboard"
                    ? "bg-indigo-50 font-semibold text-indigo-700"
                    : "font-medium text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
            >
              <Bell size={19} />

              {!notificationsLoading && unreadNotifications > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {unreadNotifications > 99 ? "99+" : unreadNotifications}
                </span>
              )}
            </Link>

            <Link
              to="/profile"
              aria-label="Open your profile"
              className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border-2 border-indigo-100 bg-indigo-100 font-bold text-indigo-700 transition hover:border-indigo-500"
            >
              {profile?.profilePicture ? (
                <img
                  src={profile.profilePicture}
                  alt={profile.name || "User profile"}
                  className="h-full w-full object-cover"
                />
              ) : (
                profile?.name?.trim()?.charAt(0)?.toUpperCase() || "U"
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((previous) => !previous)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 lg:hidden"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-3 shadow-lg lg:hidden">
            <div className="mx-auto grid max-w-7xl gap-1">
              {navigationLinks.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={closeMobileMenu}
                  className={`rounded-xl px-4 py-3 text-sm ${
                    item.path === "/dashboard"
                      ? "bg-indigo-50 font-semibold text-indigo-700"
                      : "font-medium text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {/* Error */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Welcome */}
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-lg shadow-indigo-200/50 sm:p-8 lg:p-9">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-white/5" />

          <div className="relative z-10 flex flex-col justify-between gap-7 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-50">
                <Sparkles size={14} />
                Your career workspace
              </div>

              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                Welcome back, {loading ? "..." : firstName}!
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
                Keep building your future. Explore opportunities, track your
                applications and discover jobs matched to your career goals.
              </p>

              {profile?.headline && (
                <p className="mt-3 inline-flex rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-white">
                  {profile.headline}
                </p>
              )}
            </div>

            <div className="relative flex shrink-0 flex-col gap-3 sm:flex-row md:flex-col">
              <Link
                to="/jobs"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
              >
                <Search size={17} />
                Find opportunities
                <ArrowUpRight size={16} />
              </Link>

              <Link
                to="/profile"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <UserRound size={17} />
                View my profile
              </Link>
            </div>
          </div>
        </section>

        {/* Dashboard Statistics */}
        <section className="mb-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Profile completion"
            value={`${profileCompletion}%`}
            icon={UserRound}
            iconColor="text-indigo-600"
            iconBackground="bg-indigo-50"
            loading={loading}
            footer={
              <div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                    style={{ width: `${profileCompletion}%` }}
                  />
                </div>
                <Link
                  to="/profile"
                  className="mt-2 inline-block text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  {profileCompletion === 100
                    ? "Review your profile →"
                    : "Complete your profile →"}
                </Link>
              </div>
            }
          />

          <StatCard
            label="Available jobs"
            value={totalJobs.toLocaleString("en-IN")}
            icon={BriefcaseBusiness}
            iconColor="text-blue-600"
            iconBackground="bg-blue-50"
            loading={jobsLoading}
            footer={
              <p className="text-xs text-slate-400">
                Latest active opportunities
              </p>
            }
          />

          <StatCard
            label="Saved jobs"
            value={savedJobsCount.toString().padStart(2, "0")}
            icon={Bookmark}
            iconColor="text-amber-600"
            iconBackground="bg-amber-50"
            loading={savedJobsLoading}
            footer={
              <Link
                to="/saved-jobs"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View saved jobs →
              </Link>
            }
          />

          <StatCard
            label="Applications"
            value={applicationsCount.toString().padStart(2, "0")}
            icon={FileText}
            iconColor="text-emerald-600"
            iconBackground="bg-emerald-50"
            loading={applicationsLoading}
            footer={
              <Link
                to="/my-applications"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Track applications →
              </Link>
            }
          />
        </section>

        {/* Profile Completion Banner */}
        {!loading && profile && profileCompletion < 100 && (
          <section className="mb-9 flex flex-col justify-between gap-5 rounded-2xl border border-indigo-100 bg-indigo-50 p-6 sm:flex-row sm:items-center sm:p-7">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-white p-3 text-indigo-600 shadow-sm">
                <TrendingUp size={23} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Complete your professional profile
                </h2>
                <p className="mt-1 max-w-xl text-sm leading-6 text-slate-600">
                  Add your skills, education and career preferences to help
                  CareerAI prepare more relevant job recommendations.
                </p>
                <p className="mt-2 text-xs font-bold text-indigo-700">
                  Your profile is {profileCompletion}% complete
                </p>
              </div>
            </div>

            <Link
              to="/profile"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              Complete profile <ArrowUpRight size={17} />
            </Link>
          </section>
        )}

        {/* Profile Overview */}
        {!loading && profile && (
          <section className="mb-9 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                    <UserRound size={18} />
                  </div>
                  <h2 className="text-xl font-bold">Your profile overview</h2>
                </div>
                <p className="mt-2 text-sm text-slate-500">
                  A quick look at your professional information.
                </p>
              </div>

              <Link
                to="/profile"
                className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Edit profile <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  label: "Full name",
                  value: profile.name || "Not added",
                  icon: UserRound,
                  color: "text-indigo-600",
                  bg: "bg-indigo-50",
                },
                {
                  label: "Location",
                  value: profile.location || "Not added",
                  icon: MapPin,
                  color: "text-blue-600",
                  bg: "bg-blue-50",
                },
                {
                  label: "Qualification",
                  value: education?.degree || "Not added",
                  icon: GraduationCap,
                  color: "text-emerald-600",
                  bg: "bg-emerald-50",
                },
                {
                  label: "Experience level",
                  value: profile.experienceLevel || "Not added",
                  icon: BriefcaseBusiness,
                  color: "text-amber-600",
                  bg: "bg-amber-50",
                },
                {
                  label: "Preferred roles",
                  value: profile.preferredJobRoles?.length
                    ? profile.preferredJobRoles.join(", ")
                    : "Not added",
                  icon: Target,
                  color: "text-purple-600",
                  bg: "bg-purple-50",
                },
                {
                  label: "Profile status",
                  value: hasCompletedProfile ? "Completed" : "In progress",
                  icon: CheckCircle2,
                  color: "text-rose-600",
                  bg: "bg-rose-50",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.label} className="flex items-start gap-3">
                    <div className={`rounded-xl p-3 ${item.bg} ${item.color}`}>
                      <Icon size={19} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">{item.label}</p>
                      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {profile.skills?.some((skill) => skill?.trim()) && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="mb-3 text-sm font-semibold text-slate-800">
                  Your skills
                </p>

                <div className="flex flex-wrap gap-2">
                  {profile.skills
                    .filter((skill) => skill?.trim())
                    .map((skill, index) => (
                      <span
                        key={`${skill}-${index}`}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600"
                      >
                        {skill}
                      </span>
                    ))}
                </div>
              </div>
            )}
          </section>
        )}

        {loading && (
          <div className="mb-9 flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-10 text-sm text-slate-500">
            <LoaderCircle size={19} className="animate-spin" />
            Loading your profile information...
          </div>
        )}

        {/* AI Recommended Jobs */}
        <section className="mb-10">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
                <Sparkles size={17} />
                Personalized for you
              </div>
              <h2 className="text-2xl font-black tracking-tight text-slate-900">
                AI Recommended Jobs
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Opportunities matched with your skills and career preferences.
              </p>
            </div>

            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Explore all jobs <ArrowUpRight size={16} />
            </Link>
          </div>

          {recommendationsLoading ? (
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-12 text-sm text-slate-500">
              <LoaderCircle size={20} className="animate-spin" />
              Finding jobs that match your profile...
            </div>
          ) : recommendationsError ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <div className="flex items-start gap-3">
                <AlertCircle
                  size={20}
                  className="mt-0.5 shrink-0 text-amber-600"
                />
                <div>
                  <h3 className="font-semibold text-amber-800">
                    Recommendations are temporarily unavailable
                  </h3>
                  <p className="mt-1 text-sm text-amber-700">
                    {recommendationsError}
                  </p>
                  <p className="mt-2 text-xs text-amber-700">
                    You can still explore all available jobs.
                  </p>
                  <Link
                    to="/jobs"
                    className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-amber-800"
                  >
                    Browse jobs <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          ) : recommendedJobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                <Target size={30} />
              </div>

              <h3 className="mt-4 font-bold text-slate-900">
                No recommendations available yet
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Add your skills, preferred job roles and experience level to
                your profile. We'll use this information to find suitable
                opportunities.
              </p>
              <Link
                to="/profile"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Update your profile <ArrowUpRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="grid gap-4">
              {recommendedJobs.map((job) => (
                <article
                  key={job._id}
                  className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm transition duration-200 hover:border-indigo-300 hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-5 sm:flex-row">
                    <div className="flex min-w-0 items-start gap-3">
                      {job.companyLogo ? (
                        <img
                          src={job.companyLogo}
                          alt={job.company}
                          className="h-12 w-12 shrink-0 rounded-xl border border-slate-100 bg-white object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                          <BriefcaseBusiness size={22} />
                        </div>
                      )}

                      <div className="min-w-0">
                        <h3 className="break-words font-bold text-slate-900">
                          {job.title}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-slate-500">
                          {job.company}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {job.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <BriefcaseBusiness size={14} />
                            {job.employmentType || "Full-time"}
                          </span>
                          <span>{job.salary || "Salary not disclosed"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 self-start rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-indigo-200 bg-white">
                        <Target size={19} className="text-indigo-600" />
                      </div>
                      <div>
                        <p className="text-xl font-black text-indigo-700">
                          {job.matchPercentage ?? 0}%
                        </p>
                        <p className="text-xs font-semibold text-indigo-600">
                          Profile match
                        </p>
                      </div>
                    </div>
                  </div>

                  {job.matchReasons?.length > 0 && (
                    <div className="mt-5">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                        Why this job matches
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {job.matchReasons.map((reason, index) => (
                          <span
                            key={`${reason}-${index}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700"
                          >
                            <CheckCircle2 size={13} />
                            {reason}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {job.skills?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {job.skills.slice(0, 8).map((skill, index) => (
                        <span
                          key={`${skill}-${index}`}
                          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                    <span className="text-xs text-slate-500">
                      {job.workMode || "On-site"} ·{" "}
                      {job.experienceLevel || "Experience not specified"}
                    </span>

                    <Link
                      to={`/jobs/${job._id}`}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      View opportunity <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Main Dashboard Grid */}
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_330px]">
          {/* Latest Jobs */}
          <section className="min-w-0">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Latest opportunities
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Explore recently posted jobs.
                </p>
              </div>

              <Link
                to="/jobs"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View all <ChevronRight size={16} />
              </Link>
            </div>

            {jobsLoading ? (
              <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-10 text-sm text-slate-500">
                <LoaderCircle size={19} className="animate-spin" />
                Loading job opportunities...
              </div>
            ) : jobsError ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                {jobsError}
              </div>
            ) : jobs.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <BriefcaseBusiness
                  size={32}
                  className="mx-auto text-slate-400"
                />
                <h3 className="mt-3 font-bold">No active jobs available</h3>
                <p className="mt-2 text-sm text-slate-500">
                  New opportunities will appear here when recruiters publish
                  jobs.
                </p>
                <Link
                  to="/jobs"
                  className="mt-4 inline-block text-sm font-semibold text-indigo-600"
                >
                  Explore jobs →
                </Link>
              </div>
            ) : (
              <div className="grid gap-4">
                {jobs.map((job) => (
                  <article
                    key={job._id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row">
                      <div className="flex min-w-0 items-start gap-3">
                        {job.companyLogo ? (
                          <img
                            src={job.companyLogo}
                            alt={job.company}
                            className="h-12 w-12 shrink-0 rounded-xl border border-slate-100 object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <BriefcaseBusiness size={22} />
                          </div>
                        )}

                        <div className="min-w-0">
                          <h3 className="break-words font-bold text-slate-900">
                            {job.title}
                          </h3>
                          <p className="mt-1 text-sm text-slate-500">
                            {job.company}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <MapPin size={14} />
                              {job.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <BriefcaseBusiness size={14} />
                              {job.workMode || "Not specified"}
                            </span>
                            <span>
                              {job.salary || "Salary not disclosed"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start">
                        <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                          Active
                        </span>
                      </div>
                    </div>

                    {job.skills?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {job.skills.map((skill, index) => (
                          <span
                            key={`${skill}-${index}`}
                            className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                      <Link
                        to={`/jobs/${job._id}`}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
                      >
                        View opportunity <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Sidebar */}
          <aside className="space-y-5">
            {/* Quick Actions */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-900">Quick actions</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Shortcuts for your career journey
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2 text-slate-400">
                  <Settings size={18} />
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {[
                  {
                    label: "Edit profile",
                    path: "/profile",
                    icon: UserRound,
                    color: "text-indigo-600",
                    bg: "bg-indigo-50",
                  },
                  {
                    label: "Saved jobs",
                    path: "/saved-jobs",
                    icon: Bookmark,
                    color: "text-amber-600",
                    bg: "bg-amber-50",
                  },
                  {
                    label: "My applications",
                    path: "/my-applications",
                    icon: FileText,
                    color: "text-emerald-600",
                    bg: "bg-emerald-50",
                  },
                  {
                    label: "Create AI resume",
                    path: "/resume-builder",
                    icon: FileText,
                    color: "text-purple-600",
                    bg: "bg-purple-50",
                  },
                  {
                    label: "Explore jobs",
                    path: "/jobs",
                    icon: Plus,
                    color: "text-blue-600",
                    bg: "bg-blue-50",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className="group flex items-center gap-3 rounded-xl border border-transparent p-3 transition hover:border-slate-100 hover:bg-slate-50"
                    >
                      <div className={`rounded-lg p-2 ${item.bg} ${item.color}`}>
                        <Icon size={18} />
                      </div>
                      <span className="flex-1 text-sm font-semibold text-slate-700">
                        {item.label}
                      </span>
                      <ArrowUpRight
                        size={16}
                        className="text-slate-300 transition group-hover:text-indigo-600"
                      />
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* Recent Applications */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Recent applications
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Your latest application activity
                  </p>
                </div>

                <Link
                  to="/my-applications"
                  className="shrink-0 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View all
                </Link>
              </div>

              <div className="mt-5 space-y-4">
                {applicationsLoading ? (
                  <div className="flex items-center gap-2 py-4 text-sm text-slate-500">
                    <LoaderCircle size={17} className="animate-spin" />
                    Loading applications...
                  </div>
                ) : applications.length === 0 ? (
                  <div className="py-5 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-300">
                      <FileText size={25} />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      No applications yet
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Apply for jobs to see your application activity here.
                    </p>
                    <Link
                      to="/jobs"
                      className="mt-3 inline-block text-xs font-semibold text-indigo-600"
                    >
                      Explore jobs →
                    </Link>
                  </div>
                ) : (
                  applications.slice(0, 4).map((application) => (
                    <div
                      key={application._id}
                      className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {application.job?.title || "Job opportunity"}
                          </p>
                          <p className="mt-1 truncate text-xs text-slate-500">
                            {application.job?.company || "Company unavailable"}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${
                            statusStyles[application.status] ||
                            "bg-slate-100 text-slate-600 ring-slate-200"
                          }`}
                        >
                          {application.status}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-400">
                          Applied{" "}
                          {application.appliedAt
                            ? new Date(
                                application.appliedAt
                              ).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "recently"}
                        </span>

                        <Link
                          to={`/applications/${application._id}`}
                          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                          Details →
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* AI Assistant */}
            <section className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50 p-5">
              <div className="absolute -right-7 -top-7 h-24 w-24 rounded-full bg-indigo-100/70" />

              <div className="relative">
                <div className="inline-flex rounded-xl bg-white p-2.5 text-indigo-600 shadow-sm">
                  <Sparkles size={22} />
                </div>

                <h2 className="mt-4 font-bold text-slate-900">
                  AI Career Assistant
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Discover suitable jobs, improve your resume and plan your
                  next career move with CareerAI.
                </p>

                <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-indigo-700">
                  <CheckCircle2 size={15} />
                  Job matching integrated
                </div>

                <Link
                  to="/resume-builder"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-indigo-700 hover:text-indigo-900"
                >
                  Build your resume <ArrowUpRight size={15} />
                </Link>
              </div>
            </section>
          </aside>
        </div>

        {/* Footer */}
        <footer className="mt-12 border-t border-slate-200 py-6 text-center">
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} CareerAI. Build your future with
            confidence.
          </p>
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
