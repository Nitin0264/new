
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Clock,
  SlidersHorizontal,
  ArrowUpRight,
  Sparkles,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import api from "../api/axios";

function Jobs() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("All");

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalJobs, setTotalJobs] = useState(0);

  // Fetch jobs from MongoDB
  useEffect(() => {
    let isMounted = true;

    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page: 1,
          limit: 20,
        };

        if (search.trim()) {
          params.search = search.trim();
        }

        if (location.trim()) {
          params.location = location.trim();
        }

        if (jobType !== "All") {
          params.employmentType = jobType;
        }

        const { data } = await api.get("/jobs", { params });

        if (isMounted && data.success) {
          setJobs(data.jobs || []);
          setTotalJobs(data.totalJobs || 0);
        }
      } catch (err) {
        console.error("Fetch jobs error:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load jobs. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const timeout = setTimeout(fetchJobs, 350);

    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, [search, location, jobType]);

  const clearFilters = () => {
    setSearch("");
    setLocation("");
    setJobType("All");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* Navbar */}
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

          <Link
            to="/"
            className="text-2xl font-black tracking-tight text-indigo-600"
          >
            CareerAI<span className="text-slate-900">.</span>
          </Link>

          <div className="flex items-center gap-5">
            <Link
              to="/dashboard"
              className="hidden text-sm font-medium text-slate-600 hover:text-indigo-600 sm:block"
            >
              Dashboard
            </Link>

            <Link
              to="/profile"
              className="hidden text-sm font-medium text-slate-600 hover:text-indigo-600 sm:block"
            >
              My Profile
            </Link>
          </div>

        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-5 py-10">

        {/* Page Heading */}
        <div className="mb-8">

          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-600">
            <Sparkles size={15} />
            AI-powered job discovery
          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            Find your next opportunity
          </h1>

          <p className="mt-2 text-slate-500">
            Discover opportunities that match your skills and career goals.
          </p>

        </div>

        {/* Search and Filters */}
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

          <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">
              <Search size={19} className="text-slate-400" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Job title, company or description"
                className="w-full py-3 text-sm outline-none"
              />
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">
              <MapPin size={19} className="text-slate-400" />

              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location or remote"
                className="w-full py-3 text-sm outline-none"
              />
            </div>

            <button
              onClick={clearFilters}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Clear filters
            </button>

          </div>

        </section>

        {/* Job Results Heading */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="text-xl font-bold">
              Available opportunities
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {loading ? "Searching jobs..." : `${totalJobs} opportunities found`}
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
            <SlidersHorizontal size={16} className="text-slate-500" />

            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="bg-transparent text-sm font-medium outline-none"
            >
              <option value="All">All job types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
              <option value="Freelance">Freelance</option>
            </select>
          </div>

        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-16 text-slate-500">
            <LoaderCircle size={22} className="animate-spin" />
            Loading available jobs...
          </div>
        )}

        {/* Job Listings */}
        {!loading && !error && (
          <div className="grid gap-4">

            {jobs.length > 0 ? (
              jobs.map((job) => (
                <article
                  key={job._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-md sm:p-6"
                >

                  <div className="flex flex-col justify-between gap-5 sm:flex-row">

                    <div className="flex gap-4">

                      {job.companyLogo ? (
                        <img
                          src={job.companyLogo}
                          alt={job.company}
                          className="h-12 w-12 shrink-0 rounded-xl border border-slate-100 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-lg font-black text-indigo-600">
                          {job.company?.charAt(0)?.toUpperCase() || "C"}
                        </div>
                      )}

                      <div>
                        <h3 className="text-lg font-bold">
                          {job.title}
                        </h3>

                        <p className="mt-1 text-sm font-medium text-slate-600">
                          {job.company}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">

                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {job.location}
                          </span>

                          <span className="flex items-center gap-1">
                            <BriefcaseBusiness size={14} />
                            {job.experienceLevel || "Not specified"}
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock size={14} />
                            {job.createdAt
                              ? new Date(job.createdAt).toLocaleDateString()
                              : "Recently posted"}
                          </span>

                        </div>
                      </div>

                    </div>

                    <div className="flex flex-wrap items-start gap-2 sm:flex-col sm:items-end">

                      <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                        {job.workMode || "On-site"}
                      </span>

                      <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                        {job.employmentType || "Full-time"}
                      </span>

                    </div>

                  </div>

                  {/* Skills */}
                  {job.skills?.length > 0 && (
                    <div className="mt-5 flex flex-wrap items-center gap-2">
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

                  {/* Job Footer */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

                    <div>
                      <p className="font-bold text-slate-900">
                        {job.salary || "Salary not disclosed"}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {job.location} · {job.employmentType}
                      </p>
                    </div>

                    <Link
                      to={`/jobs/${job._id}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      View opportunity
                      <ArrowUpRight size={16} />
                    </Link>

                  </div>

                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">

                <Search
                  className="mx-auto text-slate-400"
                  size={30}
                />

                <h3 className="mt-4 font-bold">
                  No jobs found
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  There are currently no matching job listings.
                  Try changing your search or filters.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Clear filters
                </button>

              </div>
            )}

          </div>
        )}

      </main>
    </div>
  );
}

export default Jobs;
