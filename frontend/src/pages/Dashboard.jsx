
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
} from "lucide-react";

import api from "../api/axios";

// Calculate profile completion using the same six checks
// as the ProfileProgress component.
const calculateProfileCompletion = (profile) => {
  if (!profile) return 0;

  const checks = [
    Boolean(profile.name?.trim()),

    Boolean(profile.headline?.trim()),

    Boolean(profile.location?.trim()),

    Boolean(
      profile.education?.some(
        (item) =>
          item.institution?.trim() &&
          item.degree?.trim()
      )
    ),

    Boolean(
      profile.skills?.some((skill) => skill?.trim())
    ),

    Boolean(
      profile.preferredJobRoles?.some((role) => role?.trim())
    ),
  ];

  const completedCount = checks.filter(Boolean).length;

  return Math.round(
    (completedCount / checks.length) * 100
  );
};

function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState("");

  // AI recommendations
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] =
    useState(true);
  const [recommendationsError, setRecommendationsError] =
    useState("");

  const [savedJobsCount, setSavedJobsCount] = useState(0);
  const [savedJobsLoading, setSavedJobsLoading] = useState(true);

  const [applicationsCount, setApplicationsCount] = useState(0);
  const [applications, setApplications] = useState([]);
  const [applicationsLoading, setApplicationsLoading] = useState(true);

  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(true);

  // Fetch user profile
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
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch latest active jobs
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
        if (isMounted) {
          setJobsLoading(false);
        }
      }
    };

    fetchLatestJobs();

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch personalized AI job recommendations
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
        if (isMounted) {
          setRecommendationsLoading(false);
        }
      }
    };

    fetchRecommendations();

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch saved jobs count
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

        if (isMounted) {
          setSavedJobsCount(0);
        }
      } finally {
        if (isMounted) {
          setSavedJobsLoading(false);
        }
      }
    };

    fetchSavedJobsCount();

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch actual application count
  useEffect(() => {
    let isMounted = true;

    const fetchApplicationsCount = async () => {
      try {
        setApplicationsLoading(true);

        const { data } = await api.get(
          "/applications/my-applications"
        );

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
        if (isMounted) {
          setApplicationsLoading(false);
        }
      }
    };

    fetchApplicationsCount();

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch unread notification count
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

        if (isMounted) {
          setUnreadNotifications(0);
        }
      } finally {
        if (isMounted) {
          setNotificationsLoading(false);
        }
      }
    };

    fetchNotifications();

    return () => {
      isMounted = false;
    };
  }, []);

  const profileCompletion = calculateProfileCompletion(profile);

  const firstName =
    profile?.name?.trim()?.split(/\s+/)[0] || "there";

  // Use the same calculated completion percentage for profile status.
  const hasCompletedProfile = profileCompletion === 100;

  const education = profile?.education?.[0];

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
              to="/dashboard"
              className="text-sm font-semibold text-indigo-600"
            >
              Dashboard
            </Link>

            <Link
              to="/jobs"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              Find Jobs
            </Link>

            <Link
              to="/saved-jobs"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              Saved Jobs
            </Link>

            <Link
              to="/my-applications"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              My Applications
            </Link>

            <Link
              to="/profile"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              My Profile
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/notifications"
              className="relative rounded-xl border border-slate-200 bg-white p-3 text-slate-600 transition hover:bg-slate-50"
              title="Notifications"
            >
              <Bell size={20} />
              {!notificationsLoading && unreadNotifications > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {unreadNotifications > 99 ? "99+" : unreadNotifications}
                </span>
              )}
            </Link>

            <Link
              to="/profile"
              aria-label="Open your profile"
              className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-indigo-100 bg-indigo-100 font-bold text-indigo-700 transition hover:border-indigo-500"
            >
              {profile?.profilePicture ? (
                <img
                  src={profile.profilePicture}
                  alt={profile.name || "User profile"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>
                  {profile?.name?.trim()?.charAt(0)?.toUpperCase() || "U"}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-5 py-9">
        {/* Error Message */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {/* Welcome Section */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
              <Sparkles size={16} />
              Your career workspace
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Welcome back, {loading ? "..." : firstName}!
            </h1>

            <p className="mt-2 text-slate-500">
              Here's what's happening with your career journey.
            </p>

            {profile?.headline && (
              <p className="mt-2 text-sm font-medium text-indigo-600">
                {profile.headline}
              </p>
            )}
          </div>

          <Link
            to="/jobs"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Find opportunities <ArrowUpRight size={17} />
          </Link>
        </section>

        {/* Dashboard Statistics */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Profile Completion */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">
                Profile completion
              </span>
              <UserRound className="text-indigo-600" size={21} />
            </div>

            <p className="mt-3 text-3xl font-black">
              {loading ? "..." : `${profileCompletion}%`}
            </p>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                style={{ width: `${profileCompletion}%` }}
              />
            </div>

            <Link
              to="/profile"
              className="mt-3 inline-block text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              {profileCompletion === 100
                ? "Review your profile →"
                : "Complete your profile →"}
            </Link>
          </div>

          {/* Available Jobs */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">
                Available jobs
              </span>
              <BriefcaseBusiness className="text-blue-600" size={21} />
            </div>

            <p className="mt-3 text-3xl font-black">
              {jobsLoading ? "..." : totalJobs.toLocaleString("en-IN")}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Latest active opportunities
            </p>
          </div>

          {/* Saved Jobs */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Saved jobs</span>
              <Bookmark className="text-amber-500" size={21} />
            </div>

            <p className="mt-3 text-3xl font-black">
              {savedJobsLoading
                ? "..."
                : savedJobsCount.toString().padStart(2, "0")}
            </p>

            <Link
              to="/saved-jobs"
              className="mt-2 inline-block text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View saved jobs →
            </Link>
          </div>

          {/* Applications */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Applications</span>
              <FileText className="text-emerald-600" size={21} />
            </div>

            <p className="mt-3 text-3xl font-black">
              {applicationsLoading
                ? "..."
                : applicationsCount.toString().padStart(2, "0")}
            </p>

            <Link
              to="/my-applications"
              className="mt-2 inline-block text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Track applications →
            </Link>
          </div>
        </section>

        {/* Profile Completion Banner */}
        {!loading && profile && profileCompletion < 100 && (
          <section className="mb-8 flex flex-col justify-between gap-5 rounded-2xl bg-indigo-600 p-6 text-white sm:flex-row sm:items-center sm:p-8">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-100">
                <TrendingUp size={17} />
                Improve your visibility
              </div>

              <h2 className="text-2xl font-bold">
                Complete your professional profile
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">
                Add your skills, education and career preferences to help
                CareerAI prepare more relevant job recommendations.
              </p>
            </div>

            <Link
              to="/profile"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
            >
              Complete profile <ArrowUpRight size={17} />
            </Link>
          </section>
        )}

        {/* Profile Overview */}
        {!loading && profile && (
          <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold">Your profile overview</h2>
                <p className="mt-1 text-sm text-slate-500">
                  A quick look at your professional information.
                </p>
              </div>

              <Link
                to="/profile"
                className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View profile <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <UserRound size={19} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Full name</p>
                  <p className="mt-1 text-sm font-semibold">
                    {profile.name || "Not added"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <MapPin size={19} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Location</p>
                  <p className="mt-1 text-sm font-semibold">
                    {profile.location || "Not added"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <GraduationCap size={19} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Qualification</p>
                  <p className="mt-1 text-sm font-semibold">
                    {education?.degree || "Not added"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                  <BriefcaseBusiness size={19} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Experience level</p>
                  <p className="mt-1 text-sm font-semibold">
                    {profile.experienceLevel || "Not added"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                  <Sparkles size={19} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Preferred roles</p>
                  <p className="mt-1 text-sm font-semibold">
                    {profile.preferredJobRoles?.length
                      ? profile.preferredJobRoles.join(", ")
                      : "Not added"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-rose-50 p-3 text-rose-600">
                  <CheckCircle2 size={19} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Profile status</p>
                  <p className="mt-1 text-sm font-semibold">
                    {hasCompletedProfile ? "Completed" : "In progress"}
                  </p>
                </div>
              </div>
            </div>

            {profile.skills?.some((skill) => skill?.trim()) && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="mb-3 text-sm font-semibold">Your skills</p>

                <div className="flex flex-wrap gap-2">
                  {profile.skills
                    .filter((skill) => skill?.trim())
                    .map((skill, index) => (
                      <span
                        key={`${skill}-${index}`}
                        className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600"
                      >
                        {skill}
                      </span>
                    ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Loading Profile */}
        {loading && (
          <div className="mb-8 flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-10 text-sm text-slate-500">
            <LoaderCircle size={19} className="animate-spin" />
            Loading your profile information...
          </div>
        )}

        {/* AI Recommended Jobs */}
        <section className="mb-9">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
                <Sparkles size={17} />
                Personalized for you
              </div>

              <h2 className="text-xl font-bold">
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
              <Target
                size={34}
                className="mx-auto text-indigo-400"
              />

              <h3 className="mt-3 font-bold">
                No recommendations available yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Add your skills, preferred job roles and experience level
                to your profile. We'll use this information to find suitable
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
                  className="rounded-2xl border border-indigo-100 bg-white p-5 transition hover:border-indigo-300 hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div className="flex items-start gap-3">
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

                      <div>
                        <h3 className="font-bold text-slate-900">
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

                          <span>
                            {job.salary || "Salary not disclosed"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Match Percentage */}
                    <div className="flex shrink-0 items-center gap-3 self-start rounded-xl bg-indigo-50 px-4 py-3">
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

                  {/* Matching Reasons */}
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

                  {/* Job Skills */}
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

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <span className="text-xs text-slate-500">
                      {job.workMode || "On-site"} ·{" "}
                      {job.experienceLevel || "Experience not specified"}
                    </span>

                    <Link
                      to={`/jobs/${job._id}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      View opportunity
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Main Dashboard Content */}
        <div className="grid items-start gap-7 lg:grid-cols-[1fr_330px]">
          {/* Latest Job Opportunities */}
          <section>
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">
                  Latest opportunities
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Explore recently posted jobs.
                </p>
              </div>

              <Link
                to="/jobs"
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View all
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

                <h3 className="mt-3 font-bold">
                  No active jobs available
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  New opportunities will appear here when recruiters publish jobs.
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
                    className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-md"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row">
                      <div className="flex items-start gap-3">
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

                        <div>
                          <h3 className="font-bold">{job.title}</h3>

                          <p className="mt-1 text-sm text-slate-500">
                            {job.company}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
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
                            className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-600"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 border-t border-slate-100 pt-4">
                      <Link
                        to={`/jobs/${job._id}`}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        View opportunity
                        <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Right Sidebar */}
          <aside className="space-y-5">
            {/* Quick Actions */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold">Quick actions</h2>
                <Settings size={18} className="text-slate-400" />
              </div>

              <div className="mt-4 space-y-3">
                <Link
                  to="/profile"
                  className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50"
                >
                  <UserRound className="text-indigo-600" size={19} />
                  <span className="flex-1 text-sm font-semibold">
                    Edit profile
                  </span>
                  <ArrowUpRight size={16} className="text-slate-400" />
                </Link>

                <Link
                  to="/saved-jobs"
                  className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50"
                >
                  <Bookmark className="text-amber-500" size={19} />
                  <span className="flex-1 text-sm font-semibold">
                    Saved jobs
                  </span>
                  <ArrowUpRight size={16} className="text-slate-400" />
                </Link>

                <Link
                  to="/my-applications"
                  className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50"
                >
                  <FileText className="text-emerald-600" size={19} />
                  <span className="flex-1 text-sm font-semibold">
                    My applications
                  </span>
                  <ArrowUpRight size={16} className="text-slate-400" />
                </Link>

                <Link
                  to="/resume-builder"
                  className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50"
                >
                  <FileText className="text-emerald-600" size={19} />
                  <span className="flex-1 text-sm font-semibold">
                    Create AI resume
                  </span>
                  <ArrowUpRight size={16} className="text-slate-400" />
                </Link>

                <Link
                  to="/jobs"
                  className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50"
                >
                  <Plus className="text-blue-600" size={19} />
                  <span className="flex-1 text-sm font-semibold">
                    Explore jobs
                  </span>
                  <ArrowUpRight size={16} className="text-slate-400" />
                </Link>
              </div>
            </section>

            {/* Recent Applications */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold">Recent applications</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Keep track of your latest job applications.
                  </p>
                </div>

                <Link
                  to="/my-applications"
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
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
                    <FileText
                      size={28}
                      className="mx-auto text-slate-300"
                    />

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
                  applications.slice(0, 4).map((application) => {
                    const statusStyles = {
                      Pending: "bg-amber-50 text-amber-700",
                      Reviewed: "bg-blue-50 text-blue-700",
                      Shortlisted: "bg-emerald-50 text-emerald-700",
                      Accepted: "bg-green-50 text-green-700",
                      Rejected: "bg-red-50 text-red-700",
                      Withdrawn: "bg-slate-100 text-slate-600",
                    };

                    return (
                      <div
                        key={application._id}
                        className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800">
                              {application.job?.title || "Job opportunity"}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {application.job?.company || "Company unavailable"}
                            </p>
                          </div>

                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                              statusStyles[application.status] ||
                              "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {application.status}
                          </span>
                        </div>

                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-400">
                            Applied{" "}
                            {application.appliedAt
                              ? new Date(application.appliedAt).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )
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
                    );
                  })
                )}
              </div>
            </section>

            {/* AI Assistant */}
            <section className="rounded-2xl border border-indigo-100 bg-indigo-50 p-5">
              <Sparkles className="text-indigo-600" size={23} />

              <h2 className="mt-3 font-bold">
                AI Career Assistant
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Your career assistant helps you discover suitable jobs,
                improve your resume and plan your career.
              </p>

              <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-indigo-600">
                <CheckCircle2 size={15} />
                Job matching integrated
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
