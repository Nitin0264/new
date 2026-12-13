
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Bookmark,
  BookmarkX,
  MapPin,
  BriefcaseBusiness,
  ArrowUpRight,
  Sparkles,
  LoaderCircle,
  Building2,
  IndianRupee,
  RefreshCw,
} from "lucide-react";

import api from "../api/axios";

function SavedJobs() {
  const navigate = useNavigate();

  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch saved jobs from backend
  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await api.get("/saved-jobs");

      if (response.data.success) {
        setSavedJobs(response.data.savedJobs || []);
      } else {
        setError("Unable to load your saved jobs.");
      }
    } catch (err) {
      console.error("Fetch saved jobs error:", err);

      if (err.response?.status === 401) {
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to load saved jobs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  // Remove a saved job
  const removeJob = async (jobId) => {
    try {
      setRemovingId(jobId);
      setSuccessMessage("");
      setError("");

      await api.delete(`/saved-jobs/${jobId}`);

      setSavedJobs((currentJobs) =>
        currentJobs.filter(
          (savedJob) => savedJob.job?._id !== jobId
        )
      );

      setSuccessMessage("Job removed from your saved jobs.");
    } catch (err) {
      console.error("Remove saved job error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to remove this job. Please try again."
      );

      if (err.response?.status === 401) {
        navigate("/login");
      }
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Navbar */}
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/" className="text-2xl font-black text-indigo-600">
            CareerAI<span className="text-slate-900">.</span>
          </Link>

          <div className="flex items-center gap-5">
            <Link
              to="/jobs"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              Find Jobs
            </Link>

            <Link
              to="/profile"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              My Profile
            </Link>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-5 py-10">
        {/* Page heading */}
        <div className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-600">
            <Sparkles size={15} />
            Your career shortlist
          </div>

          <h1 className="text-3xl font-black sm:text-4xl">
            Saved Jobs
          </h1>

          <p className="mt-2 text-slate-500">
            Keep track of opportunities you're interested in.
          </p>
        </div>

        {/* Saved jobs summary */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Bookmark size={23} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Total saved jobs
              </p>

              <p className="text-2xl font-black">
                {loading ? "..." : savedJobs.length}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchSavedJobs}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-indigo-200 hover:text-indigo-600 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Success message */}
        {successMessage && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {successMessage}
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>

            <button
              type="button"
              onClick={fetchSavedJobs}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center gap-3 text-indigo-600">
              <LoaderCircle size={27} className="animate-spin" />
              <span className="font-semibold">
                Loading your saved jobs...
              </span>
            </div>
          </div>
        ) : savedJobs.length > 0 ? (
          /* Saved jobs list */
          <div className="grid gap-4">
            {savedJobs.map((savedItem) => {
              const job = savedItem.job;

              if (!job) return null;

              return (
                <article
                  key={savedItem._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-5 sm:flex-row">
                    {/* Job information */}
                    <div className="flex gap-4">
                      {job.companyLogo ? (
                        <img
                          src={job.companyLogo}
                          alt={`${job.company} logo`}
                          className="h-14 w-14 shrink-0 rounded-xl border border-slate-100 object-contain p-1"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-xl font-black text-indigo-600">
                          {job.company?.charAt(0)?.toUpperCase() || "C"}
                        </div>
                      )}

                      <div>
                        <h2 className="text-lg font-bold text-slate-900">
                          {job.title}
                        </h2>

                        <p className="mt-1 flex items-center gap-2 text-sm text-slate-600">
                          <Building2 size={15} />
                          {job.company}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {job.location || "Location not specified"}
                          </span>

                          <span className="flex items-center gap-1">
                            <BriefcaseBusiness size={14} />
                            {job.experienceLevel || "Not specified"}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {job.workMode && (
                            <span className="rounded-lg bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-600">
                              {job.workMode}
                            </span>
                          )}

                          {job.employmentType && (
                            <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600">
                              {job.employmentType}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Remove button */}
                    <button
                      type="button"
                      onClick={() => removeJob(job._id)}
                      disabled={removingId === job._id}
                      className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {removingId === job._id ? (
                        <LoaderCircle
                          size={17}
                          className="animate-spin"
                        />
                      ) : (
                        <BookmarkX size={17} />
                      )}

                      {removingId === job._id
                        ? "Removing..."
                        : "Remove"}
                    </button>
                  </div>

                  {/* Skills */}
                  {job.skills?.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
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

                  {/* Salary and details */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                    <div>
                      <p className="flex items-center gap-1 font-bold text-slate-900">
                        <IndianRupee size={16} />
                        {job.salary || "Not disclosed"}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Saved on{" "}
                        {savedItem.createdAt
                          ? new Date(savedItem.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "Recently"}
                      </p>
                    </div>

                    <Link
                      to={`/jobs/${job._id}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      View details
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* Empty state */
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
            <BookmarkX
              className="mx-auto text-slate-400"
              size={42}
            />

            <h2 className="mt-4 text-xl font-bold">
              No saved jobs yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              You haven't saved any opportunities yet. Explore available
              jobs and bookmark the ones you'd like to apply for later.
            </p>

            <Link
              to="/jobs"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Explore jobs
              <ArrowUpRight size={17} />
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

export default SavedJobs;
