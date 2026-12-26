
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  MapPin,
  FileText,
  ListChecks,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Plus,
  X,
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

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const splitList = (value) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export default function CreateJob() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (
      !form.title.trim() ||
      !form.company.trim() ||
      !form.location.trim() ||
      !form.description.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (
      form.applicationDeadline &&
      form.applicationDeadline < getLocalDate()
    ) {
      setError("Application deadline cannot be in the past.");
      return;
    }

    const payload = {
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
      setLoading(true);
      const response = await api.post("/jobs", payload);

      if (response.data?.success === false) {
        throw new Error(response.data?.message || "Unable to create job.");
      }

      setSuccess("Your job has been created successfully.");
      window.setTimeout(() => navigate("/recruiter/jobs"), 900);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to create this job. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  const labelClass = "text-sm font-semibold text-gray-700";

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/recruiter/jobs"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Manage Jobs
        </Link>

        <div className="mb-7">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
            <BriefcaseBusiness className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Create a Job Listing
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Add the details below to publish a new opportunity for candidates.
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            {success}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8"
        >
          <section>
            <div className="mb-5 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-indigo-600" />
              <h2 className="font-semibold text-gray-900">
                Basic Information
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="title">
                  Job Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  maxLength={120}
                  placeholder="e.g. MERN Stack Developer"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="company">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="company"
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  required
                  maxLength={120}
                  placeholder="e.g. TechNova Solutions"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="companyLogo">
                  Company Logo URL
                </label>
                <input
                  id="companyLogo"
                  name="companyLogo"
                  type="url"
                  value={form.companyLogo}
                  onChange={handleChange}
                  placeholder="https://example.com/logo.png"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="location">
                  Job Location <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-[26px] h-4 w-4 text-gray-400" />
                  <input
                    id="location"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    required
                    maxLength={120}
                    placeholder="e.g. Bengaluru, India"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>
            </div>
          </section>

          <div className="border-t border-gray-100" />

          <section>
            <div className="mb-5 flex items-center gap-2">
              <BriefcaseBusiness className="h-5 w-5 text-indigo-600" />
              <h2 className="font-semibold text-gray-900">
                Employment Details
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="workMode">
                  Work Mode
                </label>
                <select
                  id="workMode"
                  name="workMode"
                  value={form.workMode}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option>On-site</option>
                  <option>Remote</option>
                  <option>Hybrid</option>
                </select>
              </div>

              <div>
                <label className={labelClass} htmlFor="employmentType">
                  Employment Type
                </label>
                <select
                  id="employmentType"
                  name="employmentType"
                  value={form.employmentType}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Internship</option>
                  <option>Contract</option>
                  <option>Freelance</option>
                </select>
              </div>

              <div>
                <label className={labelClass} htmlFor="experienceLevel">
                  Experience Level
                </label>
                <select
                  id="experienceLevel"
                  name="experienceLevel"
                  value={form.experienceLevel}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option>Fresher</option>
                  <option>Entry Level</option>
                  <option>Junior</option>
                  <option>Mid Level</option>
                  <option>Senior</option>
                  <option>Lead</option>
                </select>
              </div>

              <div>
                <label className={labelClass} htmlFor="salary">
                  Salary
                </label>
                <input
                  id="salary"
                  name="salary"
                  value={form.salary}
                  onChange={handleChange}
                  maxLength={100}
                  placeholder="e.g. ₹4–7 LPA or Not disclosed"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="applicationDeadline">
                  Application Deadline
                </label>
                <input
                  id="applicationDeadline"
                  name="applicationDeadline"
                  type="date"
                  min={getLocalDate()}
                  value={form.applicationDeadline}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <div className="border-t border-gray-100" />

          <section>
            <div className="mb-5 flex items-center gap-2">
              <FileText className="h-5 w-5 text-indigo-600" />
              <h2 className="font-semibold text-gray-900">
                Job Description
              </h2>
            </div>

            <label className={labelClass} htmlFor="description">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              minLength={20}
              rows={7}
              maxLength={10000}
              placeholder="Describe the role, team, expectations, and what the candidate will work on..."
              className={`${inputClass} resize-y`}
            />
            <p className="mt-1 text-right text-xs text-gray-400">
              {form.description.length}/10000
            </p>
          </section>

          <div className="border-t border-gray-100" />

          <section>
            <div className="mb-5 flex items-center gap-2">
              <ListChecks className="h-5 w-5 text-indigo-600" />
              <h2 className="font-semibold text-gray-900">
                Requirements & Skills
              </h2>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelClass} htmlFor="requirements">
                  Requirements
                </label>
                <textarea
                  id="requirements"
                  name="requirements"
                  value={form.requirements}
                  onChange={handleChange}
                  rows={3}
                  placeholder="BCA or MCA degree, problem-solving skills, teamwork..."
                  className={`${inputClass} resize-y`}
                />
                <p className="mt-1 text-xs text-gray-400">
                  Separate items with commas.
                </p>
              </div>

              <div>
                <label className={labelClass} htmlFor="skills">
                  Required Skills
                </label>
                <input
                  id="skills"
                  name="skills"
                  value={form.skills}
                  onChange={handleChange}
                  placeholder="React.js, JavaScript, Node.js, MongoDB"
                  className={inputClass}
                />
                <p className="mt-1 text-xs text-gray-400">
                  Separate skills with commas.
                </p>
              </div>

              <div>
                <label className={labelClass} htmlFor="responsibilities">
                  Responsibilities
                </label>
                <textarea
                  id="responsibilities"
                  name="responsibilities"
                  value={form.responsibilities}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Develop features, write clean code, collaborate with the team..."
                  className={`${inputClass} resize-y`}
                />
                <p className="mt-1 text-xs text-gray-400">
                  Separate items with commas.
                </p>
              </div>
            </div>
          </section>

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
            <Link
              to="/recruiter/jobs"
              className="inline-flex items-center justify-center rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Creating Job...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Publish Job
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
