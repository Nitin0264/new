
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  MapPin,
  FileText,
  Sparkles,
  Save,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import api from "../api/axios";

const initialForm = {
  title: "",
  company: "",
  companyLogo: "",
  location: "",
  workMode: "On-site",
  employmentType: "Full-time",
  experienceLevel: "Fresher",
  salary: "",
  description: "",
  requirements: "",
  skills: "",
  responsibilities: "",
  applicationDeadline: "",
};

const toText = (value) => {
  if (Array.isArray(value)) return value.join(", ");
  return typeof value === "string" ? value : "";
};

const formatDate = (value) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function EditJob() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await api.get(`/jobs/${jobId}`);

        const job = data.job || data.data?.job || data.data || data;

        if (!job || !job._id) {
          throw new Error("Job details could not be found.");
        }

        setForm({
          title: job.title || "",
          company: job.company || "",
          companyLogo: job.companyLogo || "",
          location: job.location || "",
          workMode: job.workMode || "On-site",
          employmentType: job.employmentType || "Full-time",
          experienceLevel: job.experienceLevel || "Fresher",
          salary: job.salary === "Not disclosed" ? "" : job.salary || "",
          description: job.description || "",
          requirements: toText(job.requirements),
          skills: toText(job.skills),
          responsibilities: toText(job.responsibilities),
          applicationDeadline: formatDate(job.applicationDeadline),
        });
      } catch (err) {
        console.error("Fetch job error:", err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load this job."
        );
      } finally {
        setLoading(false);
      }
    };

    if (jobId) fetchJob();
  }, [jobId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const splitList = (value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.title.trim() ||
      !form.company.trim() ||
      !form.location.trim() ||
      !form.description.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    const jobData = {
      title: form.title.trim(),
      company: form.company.trim(),
      companyLogo: form.companyLogo.trim(),
      location: form.location.trim(),
      workMode: form.workMode,
      employmentType: form.employmentType,
      experienceLevel: form.experienceLevel,
      salary: form.salary.trim() || "Not disclosed",
      description: form.description.trim(),
      requirements: splitList(form.requirements),
      skills: splitList(form.skills),
      responsibilities: splitList(form.responsibilities),
      applicationDeadline: form.applicationDeadline || null,
    };

    try {
      setSaving(true);

      const { data } = await api.put(`/jobs/${jobId}`, jobData);

      if (data.success === false) {
        setError(data.message || "Unable to update the job.");
        return;
      }

      setSuccess("Job details updated successfully!");

      setTimeout(() => {
        navigate("/recruiter/jobs");
      }, 900);
    } catch (err) {
      console.error("Update job error:", err);

      setError(
        err.response?.data?.message ||
          "Something went wrong while updating the job."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50";

  const labelClass = "text-sm font-semibold text-slate-700";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-600">
          <LoaderCircle size={22} className="animate-spin text-indigo-600" />
          Loading job details...
        </div>
      </div>
    );
  }

  if (error && !form.title && !form.company) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <AlertCircle className="mx-auto mb-4 text-red-500" size={34} />
          <h1 className="text-xl font-bold text-slate-900">
            Unable to load job
          </h1>
          <p className="mt-2 text-sm text-slate-500">{error}</p>
          <Link
            to="/recruiter/jobs"
            className="mt-6 inline-flex rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Back to Manage Jobs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link to="/" className="text-2xl font-black text-indigo-600">
            CareerAI<span className="text-slate-900">.</span>
          </Link>

          <div className="hidden items-center gap-7 md:flex">
            <Link
              to="/recruiter-dashboard"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              Dashboard
            </Link>
            <Link
              to="/recruiter/jobs"
              className="text-sm font-semibold text-indigo-600"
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
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-5 py-9">
        <Link
          to="/recruiter/jobs"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to Manage Jobs
        </Link>

        <section className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600">
            <Sparkles size={17} />
            Recruiter workspace
          </div>

          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            Edit job
          </h1>
          <p className="mt-2 text-slate-500">
            Update the opportunity details and keep your listing accurate.
          </p>
        </section>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-7">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <BriefcaseBusiness size={21} />
              </div>
              <div>
                <h2 className="text-lg font-bold">Basic information</h2>
                <p className="text-sm text-slate-500">
                  Update the main details about this position.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>Job title *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. MERN Stack Developer"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Company name *</label>
                <div className="relative">
                  <Building2
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    name="company"
                    value={form.company}
                    onChange={handleChange}
                    placeholder="Company name"
                    className={`${inputClass} pl-11`}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Company logo URL</label>
                <input
                  name="companyLogo"
                  value={form.companyLogo}
                  onChange={handleChange}
                  placeholder="https://example.com/logo.png"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Job location *</label>
                <div className="relative">
                  <MapPin
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="e.g. Bengaluru, India"
                    className={`${inputClass} pl-11`}
                    required
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="text-lg font-bold">Job details</h2>
              <p className="mt-1 text-sm text-slate-500">
                Update employment type and experience requirements.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Work mode</label>
                <select
                  name="workMode"
                  value={form.workMode}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="On-site">On-site</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Employment type</label>
                <select
                  name="employmentType"
                  value={form.employmentType}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Contract">Contract</option>
                  <option value="Freelance">Freelance</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Experience level</label>
                <select
                  name="experienceLevel"
                  value={form.experienceLevel}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="Fresher">Fresher</option>
                  <option value="Entry Level">Entry Level</option>
                  <option value="Junior">Junior</option>
                  <option value="Mid Level">Mid Level</option>
                  <option value="Senior">Senior</option>
                  <option value="Lead">Lead</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Salary</label>
                <input
                  name="salary"
                  value={form.salary}
                  onChange={handleChange}
                  placeholder="e.g. ₹4–7 LPA"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Application deadline</label>
                <input
                  type="date"
                  name="applicationDeadline"
                  value={form.applicationDeadline}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <FileText size={21} />
              </div>
              <div>
                <h2 className="text-lg font-bold">Job description</h2>
                <p className="text-sm text-slate-500">
                  Update the role, responsibilities and requirements.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelClass}>Description *</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the role, team and opportunity..."
                  rows={6}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Responsibilities</label>
                <textarea
                  name="responsibilities"
                  value={form.responsibilities}
                  onChange={handleChange}
                  placeholder="Build React interfaces, develop APIs, collaborate with the team..."
                  rows={4}
                  className={inputClass}
                />
                <p className="mt-2 text-xs text-slate-400">
                  Separate each responsibility with a comma.
                </p>
              </div>

              <div>
                <label className={labelClass}>Requirements</label>
                <textarea
                  name="requirements"
                  value={form.requirements}
                  onChange={handleChange}
                  placeholder="Bachelor's degree, JavaScript knowledge, problem-solving..."
                  rows={4}
                  className={inputClass}
                />
                <p className="mt-2 text-xs text-slate-400">
                  Separate each requirement with a comma.
                </p>
              </div>

              <div>
                <label className={labelClass}>Required skills</label>
                <textarea
                  name="skills"
                  value={form.skills}
                  onChange={handleChange}
                  placeholder="React, Node.js, Express.js, MongoDB"
                  rows={3}
                  className={inputClass}
                />
                <p className="mt-2 text-xs text-slate-400">
                  Separate skills with commas.
                </p>
              </div>
            </div>
          </section>

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <Link
              to="/recruiter/jobs"
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Saving changes...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save changes
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default EditJob;
