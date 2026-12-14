
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  MapPin,
  Upload,
  FileText,
  UserRound,
  Mail,
  Phone,
  IndianRupee,
  Send,
  CheckCircle2,
  ArrowLeft,
  X,
} from "lucide-react";

import api from "../api/axios";

export default function JobApplication() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loadingJob, setLoadingJob] = useState(true);
  const [jobError, setJobError] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    expectedSalary: "",
    noticePeriod: "Immediately",
    coverLetter: "",
  });

  const [resume, setResume] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Fetch actual job details
  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoadingJob(true);
        setJobError("");

        const response = await api.get(`/jobs/${id}`);

        const jobData =
          response.data.job ||
          response.data.data?.job ||
          response.data;

        if (!jobData || !jobData._id) {
          throw new Error("Job details could not be found.");
        }

        setJob(jobData);
      } catch (error) {
        setJobError(
          error.response?.data?.message ||
            error.message ||
            "Failed to load job details."
        );
      } finally {
        setLoadingJob(false);
      }
    };

    if (id) {
      fetchJob();
    }
  }, [id]);

  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: "",
    }));
  };

  const handleResume = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
      setErrors((prev) => ({
        ...prev,
        resume: "Please upload a PDF file.",
      }));

      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        resume: "Resume must be smaller than 5 MB.",
      }));

      e.target.value = "";
      return;
    }

    setResume(file);

    setErrors((prev) => ({
      ...prev,
      resume: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!/^\+?[0-9\s-]{10,15}$/.test(formData.phone.trim())) {
      newErrors.phone = "Enter a valid phone number.";
    }

    if (!resume) {
      newErrors.resume = "Please select your resume.";
    }

    if (formData.coverLetter.trim().length < 30) {
      newErrors.coverLetter =
        "Cover letter must contain at least 30 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError("");

      const response = await api.post(`/applications/${id}`, {
        coverLetter: formData.coverLetter.trim(),
        resumeUrl: "",
      });

      if (response.data.success) {
        setSubmitted(true);
      } else {
        setSubmitError(
          response.data.message || "Application submission failed."
        );
      }
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
          "Something went wrong while submitting your application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingJob) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-medium text-slate-500">
          Loading job details...
        </p>
      </div>
    );
  }

  if (jobError || !job) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="text-xl font-bold text-slate-900">
            Unable to Load Job
          </h2>

          <p className="mt-3 text-sm text-red-500">
            {jobError || "Job not found."}
          </p>

          <Link
            to="/jobs"
            className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Back to Jobs
          </Link>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600">
            <CheckCircle2 size={42} />
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Application Submitted!
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Your application for {job.title} at {job.company} has
            been successfully saved.
          </p>

          <div className="mt-7 flex flex-col gap-3">
            <Link
              to="/my-applications"
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              View My Applications
            </Link>

            <Link
              to="/jobs"
              className="rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Explore More Jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-10 md:px-10">
      <div className="mx-auto max-w-5xl">
        <Link
          to={`/jobs/${id}`}
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to Job Details
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold text-blue-600">
            CareerAI Job Application
          </p>

          <h1 className="text-3xl font-bold text-slate-900">
            Apply for this Position
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Complete your application and take the next step in your career.
          </p>
        </div>

        {/* Actual Job Information */}
        <div className="mb-7 rounded-2xl border border-blue-100 bg-white p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-blue-50 text-blue-600">
              {job.companyLogo ? (
                <img
                  src={job.companyLogo}
                  alt={job.company}
                  className="h-full w-full object-cover"
                />
              ) : (
                <BriefcaseBusiness size={27} />
              )}
            </div>

            <div className="flex-1">
              <h2 className="text-lg font-bold text-slate-900">
                {job.title}
              </h2>

              <p className="mt-1 text-sm text-slate-600">
                {job.company}
              </p>

              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <MapPin size={14} />
                  {job.location}
                </span>

                <span>{job.employmentType}</span>

                <span>{job.salary}</span>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Personal Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
            <div className="mb-7">
              <h2 className="text-xl font-bold text-slate-900">
                Personal Information
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Provide your contact information.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <FormField label="Full Name" error={errors.fullName}>
                <div className="relative">
                  <UserRound
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    required
                    value={formData.fullName}
                    onChange={(e) =>
                      updateField("fullName", e.target.value)
                    }
                    placeholder="Enter your full name"
                    className="application-input pl-10"
                  />
                </div>
              </FormField>

              <FormField label="Email Address" error={errors.email}>
                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      updateField("email", e.target.value)
                    }
                    placeholder="you@example.com"
                    className="application-input pl-10"
                  />
                </div>
              </FormField>

              <FormField label="Phone Number" error={errors.phone}>
                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    required
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      updateField("phone", e.target.value)
                    }
                    placeholder="+91 9876543210"
                    className="application-input pl-10"
                  />
                </div>
              </FormField>

              <FormField label="Expected Salary (Annual)">
                <div className="relative">
                  <IndianRupee
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="number"
                    min="0"
                    value={formData.expectedSalary}
                    onChange={(e) =>
                      updateField("expectedSalary", e.target.value)
                    }
                    placeholder="e.g. 500000"
                    className="application-input pl-10"
                  />
                </div>
              </FormField>

              <FormField label="Notice Period">
                <select
                  value={formData.noticePeriod}
                  onChange={(e) =>
                    updateField("noticePeriod", e.target.value)
                  }
                  className="application-input"
                >
                  <option>Immediately</option>
                  <option>15 Days</option>
                  <option>30 Days</option>
                  <option>45 Days</option>
                  <option>60 Days</option>
                  <option>90 Days</option>
                </select>
              </FormField>
            </div>
          </section>

          {/* Resume Upload */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              Upload Your Resume
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select your latest resume in PDF format (maximum 5 MB).
            </p>

            <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center transition hover:border-blue-400 hover:bg-blue-50">
              <Upload size={32} className="mb-3 text-blue-600" />

              <span className="font-semibold text-slate-800">
                Click to select your resume
              </span>

              <span className="mt-2 text-xs text-slate-500">
                PDF files only · Maximum 5 MB
              </span>

              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleResume}
                className="hidden"
              />
            </label>

            {resume && (
              <div className="mt-4 flex items-center justify-between rounded-xl border border-green-100 bg-green-50 p-4">
                <div className="flex items-center gap-3">
                  <FileText size={22} className="text-green-600" />

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {resume.name}
                    </p>

                    <p className="text-xs text-slate-500">
                      {(resume.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setResume(null)}
                  className="text-red-500 hover:text-red-700"
                  title="Remove resume"
                >
                  <X size={19} />
                </button>
              </div>
            )}

            {errors.resume && (
              <p className="mt-3 text-sm text-red-500">
                {errors.resume}
              </p>
            )}

            <p className="mt-3 text-xs text-amber-600">
              Resume storage integration is the next step. The selected PDF
              is not attached to the application yet.
            </p>
          </section>

          {/* Cover Letter */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              Cover Letter
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Explain why you are a good fit for this position.
            </p>

            <textarea
              required
              rows={7}
              value={formData.coverLetter}
              onChange={(e) =>
                updateField("coverLetter", e.target.value)
              }
              placeholder="Write your cover letter here..."
              className="application-input mt-5 resize-none"
            />

            <div className="mt-2 flex justify-between gap-3">
              {errors.coverLetter ? (
                <p className="text-xs text-red-500">
                  {errors.coverLetter}
                </p>
              ) : (
                <p className="text-xs text-slate-400">
                  Minimum 30 characters.
                </p>
              )}

              <span className="text-xs text-slate-400">
                {formData.coverLetter.length} characters
              </span>
            </div>
          </section>

          {/* Submission Error */}
          {submitError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {submitError}
            </div>
          )}

          {/* Submit */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
            <p className="text-sm text-slate-500">
              Please review your details before submitting.
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={18} />
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormField({ label, error, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      {children}

      {error && (
        <p className="mt-2 text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
