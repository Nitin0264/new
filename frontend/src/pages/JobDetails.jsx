import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  MapPin,
  BriefcaseBusiness,
  Clock,
  Building2,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  LoaderCircle,
  Bookmark,
  BookmarkCheck,
  AlertCircle,
} from "lucide-react";

import api from "../api/axios";

function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isAuthenticated = Boolean(localStorage.getItem("token"));

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [checkingSaved, setCheckingSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchJobDetails = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get(`/jobs/${id}`);
        if (isMounted && response.data.success) {
          setJob(response.data.job);
        } else if (isMounted) {
          setError("Unable to load job details.");
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || "Unable to load job details. Please try again.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (id) fetchJobDetails();
    return () => {
      isMounted = false;
    };
  }, [id]);

  useEffect(() => {
    let isMounted = true;

    const checkSavedStatus = async () => {
      if (!localStorage.getItem("token")) {
        setIsSaved(false);
        return;
      }

      try {
        setCheckingSaved(true);
        const { data } = await api.get("/saved-jobs");
        if (isMounted && data.success) {
          setIsSaved((data.savedJobs || []).some((item) => item.job?._id === id));
        }
      } catch (err) {
        console.error("Check saved job error:", err);
      } finally {
        if (isMounted) setCheckingSaved(false);
      }
    };

    if (id) checkSavedStatus();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "Not specified";
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return "Not specified";
    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const deadlineDate = job?.applicationDeadline ? new Date(job.applicationDeadline) : null;
  const isDeadlineValid = deadlineDate && !Number.isNaN(deadlineDate.getTime());
  // Treat a date-only deadline as valid through the end of that calendar day.
  const deadlineEnd = isDeadlineValid ? new Date(deadlineDate) : null;
  if (deadlineEnd) deadlineEnd.setHours(23, 59, 59, 999);
  const isExpired = Boolean(deadlineEnd && deadlineEnd.getTime() < Date.now());
  const canApply = !isExpired && job?.status !== "closed";

  const handleToggleSave = async () => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }
    if (saving || checkingSaved) return;

    try {
      setSaving(true);
      setSaveMessage("");
      if (isSaved) {
        await api.delete(`/saved-jobs/${id}`);
        setIsSaved(false);
        setSaveMessage("Job removed from your saved jobs.");
      } else {
        await api.post(`/saved-jobs/${id}`);
        setIsSaved(true);
        setSaveMessage("Job saved successfully.");
      }
    } catch (err) {
      console.error("Toggle saved job error:", err);
      setSaveMessage(err.response?.data?.message || "Unable to update saved job. Please try again.");
      if (err.response?.status === 401) navigate("/login");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-indigo-600">
          <LoaderCircle className="animate-spin" size={28} />
          <span className="font-semibold">Loading job details...</span>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-5 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Job not found</h1>
        <p className="mt-2 text-slate-500">{error || "This job may have been removed or the link is incorrect."}</p>
        <Link to="/jobs" className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700">Back to jobs</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/" className="text-2xl font-black text-indigo-600">CareerAI<span className="text-slate-900">.</span></Link>
          <div className="flex items-center gap-4">
            <Link to="/saved-jobs" className="hidden text-sm font-semibold text-slate-600 hover:text-indigo-600 sm:block">Saved Jobs</Link>
            {isAuthenticated ? (
              <Link to="/dashboard" className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Dashboard</Link>
            ) : (
              <Link to="/login" className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Sign in</Link>
            )}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-5 py-8">
        <Link to="/jobs" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600">
          <ArrowLeft size={17} /> Back to jobs
        </Link>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
          <section className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  {job.companyLogo ? (
                    <img src={job.companyLogo} alt={`${job.company} logo`} className="h-16 w-16 rounded-2xl border border-slate-100 object-contain" />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-2xl font-black text-indigo-600">{job.company?.charAt(0)?.toUpperCase() || "C"}</div>
                  )}
                  <div>
                    <p className="font-semibold text-slate-500">{job.company}</p>
                    <h1 className="mt-1 text-2xl font-black sm:text-3xl">{job.title}</h1>
                  </div>
                </div>
                <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600"><Sparkles className="mr-1 inline" size={14} /> Career opportunity</span>
              </div>

              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
                <span className="flex items-center gap-2"><MapPin size={17} />{job.location}</span>
                <span className="flex items-center gap-2"><BriefcaseBusiness size={17} />{job.experienceLevel || "Not specified"}</span>
                <span className="flex items-center gap-2"><Clock size={17} />{formatDate(job.createdAt)}</span>
                <span className="flex items-center gap-2"><Building2 size={17} />{job.employmentType}</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-lg bg-purple-50 px-3 py-2 text-sm font-medium text-purple-600">{job.workMode || "Not specified"}</span>
              </div>

              {job.skills?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {job.skills.map((skill, index) => <span key={`${skill}-${index}`} className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600">{skill}</span>)}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="text-xl font-bold">Job description</h2>
              <p className="mt-4 whitespace-pre-line leading-7 text-slate-600">{job.description}</p>

              {job.responsibilities?.length > 0 && (
                <>
                  <h3 className="mt-8 text-lg font-bold">Responsibilities</h3>
                  <ul className="mt-4 space-y-3">
                    {job.responsibilities.map((item, index) => (
                      <li key={index} className="flex gap-3 text-sm leading-6 text-slate-600"><CheckCircle2 size={18} className="mt-1 shrink-0 text-emerald-500" />{item}</li>
                    ))}
                  </ul>
                </>
              )}

              {job.requirements?.length > 0 && (
                <>
                  <h3 className="mt-8 text-lg font-bold">Requirements</h3>
                  <ul className="mt-4 space-y-3">
                    {job.requirements.map((item, index) => (
                      <li key={index} className="flex gap-3 text-sm leading-6 text-slate-600"><CheckCircle2 size={18} className="mt-1 shrink-0 text-emerald-500" />{item}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </section>

          <aside className="rounded-2xl border border-slate-200 bg-white p-6 lg:sticky lg:top-6">
            <p className="text-sm font-medium text-slate-500">Expected salary</p>
            <div className="mt-2 text-2xl font-black">{job.salary || "Not disclosed"}</div>
            <p className="mt-2 text-sm text-slate-500">{job.employmentType} · {job.experienceLevel}</p>

            {job.applicationDeadline && (
              <p className="mt-4 text-sm text-slate-500">
                Application deadline: <span className={`font-semibold ${isExpired ? "text-red-600" : "text-slate-700"}`}>{formatDate(job.applicationDeadline)}</span>
              </p>
            )}

            {isExpired && (
              <div role="status" className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" /> The application deadline has passed. Applications are no longer available.
              </div>
            )}

            <button type="button" onClick={handleToggleSave} disabled={saving || checkingSaved} className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl border px-5 py-3 font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${isSaved ? "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100" : "border-slate-200 bg-white text-slate-700 hover:border-indigo-200 hover:text-indigo-600"}`}>
              {saving || checkingSaved ? <LoaderCircle size={18} className="animate-spin" /> : isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
              {saving ? "Please wait..." : checkingSaved ? "Checking..." : isSaved ? "Remove Saved Job" : "Save Job"}
            </button>

            {saveMessage && <p role="status" className="mt-3 text-center text-sm font-medium text-indigo-600">{saveMessage}</p>}

            {canApply ? (
              <Link to={`/jobs/${job._id}/apply`} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700">
                Apply for this job <ExternalLink size={17} />
              </Link>
            ) : (
              <button type="button" disabled className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-200 px-5 py-3 font-semibold text-slate-500">
                Applications closed
              </button>
            )}

            <div className="mt-6 rounded-xl bg-indigo-50 p-4 text-sm leading-6 text-indigo-700">Review the job description and requirements carefully before applying.</div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default JobDetails;
