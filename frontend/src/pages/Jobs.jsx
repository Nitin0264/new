import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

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
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import api from "../api/axios";

const PAGE_SIZE = 20;

function Jobs() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("All");
  const [workMode, setWorkMode] = useState("All");
  const [experienceLevel, setExperienceLevel] = useState("All");
  const [page, setPage] = useState(1);

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalJobs, setTotalJobs] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [savedJobIds, setSavedJobIds] = useState(new Set());
  const [savingJobIds, setSavingJobIds] = useState(new Set());
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const params = { page, limit: PAGE_SIZE };
        if (search.trim()) params.search = search.trim();
        if (location.trim()) params.location = location.trim();
        if (jobType !== "All") params.employmentType = jobType;
        if (workMode !== "All") params.workMode = workMode;
        if (experienceLevel !== "All") params.experienceLevel = experienceLevel;

        const { data } = await api.get("/jobs", { params });

        if (isMounted && data.success) {
          setJobs(data.jobs || []);
          setTotalJobs(data.totalJobs || 0);
          setTotalPages(Math.max(1, data.totalPages || 1));
        }
      } catch (err) {
        console.error("Fetch jobs error:", err);
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load jobs. Please try again."
          );
          setJobs([]);
          setTotalJobs(0);
          setTotalPages(1);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    const timeout = setTimeout(fetchJobs, 350);
    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, [search, location, jobType, workMode, experienceLevel, page]);

  useEffect(() => {
    let isMounted = true;

    const fetchSavedJobs = async () => {
      if (!localStorage.getItem("token")) {
        setSavedJobIds(new Set());
        return;
      }

      try {
        const { data } = await api.get("/saved-jobs");
        if (isMounted && data.success) {
          const ids = (data.savedJobs || [])
            .map((savedJob) => savedJob.job?._id)
            .filter(Boolean);
          setSavedJobIds(new Set(ids));
        }
      } catch (err) {
        console.error("Fetch saved jobs error:", err);
      }
    };

    fetchSavedJobs();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleToggleSave = async (jobId) => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    if (savingJobIds.has(jobId)) return;

    const isSaved = savedJobIds.has(jobId);
    setSaveMessage("");
    setSavingJobIds((previous) => new Set(previous).add(jobId));

    try {
      if (isSaved) {
        await api.delete(`/saved-jobs/${jobId}`);
        setSavedJobIds((previous) => {
          const updated = new Set(previous);
          updated.delete(jobId);
          return updated;
        });
        setSaveMessage("Job removed from your saved jobs.");
      } else {
        await api.post(`/saved-jobs/${jobId}`);
        setSavedJobIds((previous) => new Set(previous).add(jobId));
        setSaveMessage("Job saved successfully.");
      }
    } catch (err) {
      console.error("Toggle saved job error:", err);
      setSaveMessage(
        err.response?.data?.message ||
          "Unable to update saved job. Please try again."
      );
      if (err.response?.status === 401) navigate("/login");
    } finally {
      setSavingJobIds((previous) => {
        const updated = new Set(previous);
        updated.delete(jobId);
        return updated;
      });
    }
  };

  const clearFilters = () => {
    setSearch("");
    setLocation("");
    setJobType("All");
    setWorkMode("All");
    setExperienceLevel("All");
    setPage(1);
  };

  const updateFilter = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };

  const hasActiveFilters =
    search.trim() ||
    location.trim() ||
    jobType !== "All" ||
    workMode !== "All" ||
    experienceLevel !== "All";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/" className="text-2xl font-black tracking-tight text-indigo-600">
            CareerAI<span className="text-slate-900">.</span>
          </Link>
          <div className="flex items-center gap-5">
            <Link to="/dashboard" className="hidden text-sm font-medium text-slate-600 hover:text-indigo-600 sm:block">
              Dashboard
            </Link>
            <Link to="/profile" className="hidden text-sm font-medium text-slate-600 hover:text-indigo-600 sm:block">
              My Profile
            </Link>
            <Link to="/saved-jobs" className="flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-indigo-600">
              <Bookmark size={17} /> Saved Jobs
            </Link>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-600">
            <Sparkles size={15} /> AI-powered job discovery
          </div>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Find your next opportunity</h1>
          <p className="mt-2 text-slate-500">Discover opportunities that match your skills and career goals.</p>
        </div>

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">
              <Search size={19} className="shrink-0 text-slate-400" />
              <input value={search} onChange={updateFilter(setSearch)} placeholder="Job title, company or description" className="w-full py-3 text-sm outline-none" />
            </label>
            <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">
              <MapPin size={19} className="shrink-0 text-slate-400" />
              <input value={location} onChange={updateFilter(setLocation)} placeholder="Location or remote" className="w-full py-3 text-sm outline-none" />
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-4">
              <SlidersHorizontal size={16} className="shrink-0 text-slate-400" />
              <select value={jobType} onChange={updateFilter(setJobType)} className="w-full bg-transparent py-3 text-sm font-medium outline-none">
                <option value="All">All job types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
                <option value="Freelance">Freelance</option>
              </select>
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-4">
              <BriefcaseBusiness size={16} className="shrink-0 text-slate-400" />
              <select value={workMode} onChange={updateFilter(setWorkMode)} className="w-full bg-transparent py-3 text-sm font-medium outline-none">
                <option value="All">All work modes</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-4">
              <BriefcaseBusiness size={16} className="shrink-0 text-slate-400" />
              <select value={experienceLevel} onChange={updateFilter(setExperienceLevel)} className="w-full bg-transparent py-3 text-sm font-medium outline-none">
                <option value="All">All experience levels</option>
                <option value="Fresher">Fresher</option>
                <option value="Entry-level">Entry-level</option>
                <option value="Mid-level">Mid-level</option>
                <option value="Senior">Senior</option>
              </select>
            </label>
            <button type="button" onClick={clearFilters} disabled={!hasActiveFilters} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
              <X size={16} /> Clear filters
            </button>
          </div>
        </section>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Available opportunities</h2>
            <p className="mt-1 text-sm text-slate-500">{loading ? "Searching jobs..." : `${totalJobs} opportunities found`}</p>
          </div>
          <p className="text-sm text-slate-500">Showing page {page} of {totalPages}</p>
        </div>

        {saveMessage && <div role="status" className="mb-5 rounded-xl border border-indigo-100 bg-indigo-50 p-3 text-sm font-medium text-indigo-700">{saveMessage}</div>}

        {error && (
          <div role="alert" className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} /> {error}
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-16 text-slate-500">
            <LoaderCircle size={22} className="animate-spin" /> Loading available jobs...
          </div>
        )}

        {!loading && !error && (
          <div className="grid gap-4">
            {jobs.length > 0 ? jobs.map((job) => {
              const isSaved = savedJobIds.has(job._id);
              const isSaving = savingJobIds.has(job._id);
              return (
                <article key={job._id} className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-md sm:p-6">
                  <div className="flex flex-col justify-between gap-5 sm:flex-row">
                    <div className="flex gap-4">
                      {job.companyLogo ? (
                        <img src={job.companyLogo} alt={`${job.company} logo`} className="h-12 w-12 shrink-0 rounded-xl border border-slate-100 object-cover" />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-lg font-black text-indigo-600">{job.company?.charAt(0)?.toUpperCase() || "C"}</div>
                      )}
                      <div>
                        <h3 className="text-lg font-bold">{job.title}</h3>
                        <p className="mt-1 text-sm font-medium text-slate-600">{job.company}</p>
                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1"><MapPin size={14} />{job.location}</span>
                          <span className="flex items-center gap-1"><BriefcaseBusiness size={14} />{job.experienceLevel || "Not specified"}</span>
                          <span className="flex items-center gap-1"><Clock size={14} />{job.createdAt ? new Date(job.createdAt).toLocaleDateString("en-IN") : "Recently posted"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-start gap-2 sm:flex-col sm:items-end">
                      <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">{job.workMode || "On-site"}</span>
                      <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">{job.employmentType || "Full-time"}</span>
                    </div>
                  </div>

                  {job.skills?.length > 0 && (
                    <div className="mt-5 flex flex-wrap items-center gap-2">
                      {job.skills.map((skill, index) => <span key={`${skill}-${index}`} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">{skill}</span>)}
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <div>
                      <p className="font-bold text-slate-900">{job.salary || "Salary not disclosed"}</p>
                      <p className="mt-1 text-xs text-slate-500">{job.location} · {job.employmentType}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button type="button" onClick={() => handleToggleSave(job._id)} disabled={isSaving} className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${isSaved ? "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100" : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-600"}`}>
                        {isSaving ? <LoaderCircle size={16} className="animate-spin" /> : isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                        {isSaving ? "Please wait..." : isSaved ? "Saved" : "Save Job"}
                      </button>
                      <Link to={`/jobs/${job._id}`} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700">
                        View opportunity <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            }) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                <Search className="mx-auto text-slate-400" size={30} />
                <h3 className="mt-4 font-bold">No jobs found</h3>
                <p className="mt-1 text-sm text-slate-500">There are currently no matching job listings. Try changing your search or filters.</p>
                <button type="button" onClick={clearFilters} className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Clear filters</button>
              </div>
            )}
          </div>
        )}

        {!loading && !error && totalPages > 1 && (
          <nav aria-label="Job results pages" className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
              <ChevronLeft size={17} /> Previous
            </button>
            <span className="text-sm font-medium text-slate-600">Page {page} / {totalPages}</span>
            <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
              Next <ChevronRight size={17} />
            </button>
          </nav>
        )}
      </main>
    </div>
  );
}

export default Jobs;
