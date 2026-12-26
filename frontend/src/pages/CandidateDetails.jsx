import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Mail,
  Phone,
  BriefcaseBusiness,
  GraduationCap,
  Code2,
  FolderKanban,
  FileText,
  Download,
  CheckCircle2,
  XCircle,
  CalendarDays,
  MessageSquare,
  Send,
  UserRound,
  LoaderCircle,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

import api from "../api/axios";

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getValue = (...values) => {
  const value = values.find(
    (item) => item !== undefined && item !== null && item !== ""
  );

  return value ?? "Not provided";
};

const formatDuration = (item = {}) => {
  if (item.duration) return item.duration;

  const start = item.startDate || item.startYear;
  const end = item.currentlyWorking
    ? "Present"
    : item.endDate || item.endYear;

  if (start && end) return `${start} – ${end}`;
  if (start) return String(start);

  return "Duration not provided";
};

const CandidateDetails = () => {
  const { id } = useParams();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchApplication = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/applications/${id}`);

        if (isMounted) {
          setApplication(response.data.application || null);

          if (!response.data.application) {
            setError("Application details were not found.");
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load candidate details. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchApplication();
    } else {
      setError("Application ID is missing.");
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [id]);

  const candidate = application?.applicant || {};
  const job = application?.job || {};

  // Return to the applicant list for this specific job.
  // If the application has not loaded, return to recruiter job management.
  const backToApplications = job._id
    ? `/recruiter/jobs/${job._id}/applications`
    : "/recruiter/jobs";

  const handleDecision = async (status) => {
    if (!application?._id || updatingStatus) return;

    try {
      setUpdatingStatus(true);
      setError("");
      setSuccessMessage("");

      const response = await api.patch(
        `/applications/${application._id}/status`,
        { status }
      );

      setApplication((previous) => ({
        ...previous,
        ...(response.data.application || {}),
        status: response.data.application?.status || status,
      }));

      setSuccessMessage(
        response.data.message || `Application marked as ${status}.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update application status."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleSubmitFeedback = async (event) => {
    event.preventDefault();

    const message = feedbackMessage.trim();

    if (!message) {
      setError("Please write feedback before submitting.");
      return;
    }

    if (message.length > 2000) {
      setError("Feedback cannot exceed 2000 characters.");
      return;
    }

    if (!application?._id || submittingFeedback) return;

    try {
      setSubmittingFeedback(true);
      setError("");
      setSuccessMessage("");

      const response = await api.post(
        `/applications/${application._id}/feedback`,
        { message }
      );

      if (response.data.application) {
        setApplication(response.data.application);
      } else {
        const refreshed = await api.get(
          `/applications/${application._id}`
        );

        setApplication(refreshed.data.application);
      }

      setFeedbackMessage("");

      setSuccessMessage(
        response.data.message || "Feedback submitted successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit feedback. Please try again."
      );
    } finally {
      setSubmittingFeedback(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <LoaderCircle
            size={38}
            className="mx-auto animate-spin text-blue-600"
          />

          <p className="mt-4 text-sm font-medium text-slate-600">
            Loading candidate details...
          </p>
        </div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle size={40} className="mx-auto text-red-500" />

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Unable to load application
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error || "Application details could not be found."}
          </p>

          <Link
            to="/recruiter/jobs"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <ArrowLeft size={17} />
            Back to Manage Jobs
          </Link>
        </div>
      </div>
    );
  }

  const skills = Array.isArray(candidate.skills)
    ? candidate.skills
    : [];

  const education = Array.isArray(candidate.education)
    ? candidate.education
    : [];

  const experience = Array.isArray(candidate.experience)
    ? candidate.experience
    : [];

  const projects = Array.isArray(candidate.projects)
    ? candidate.projects
    : [];

  const status = application.status || "Pending";

  const statusClasses = {
    Pending: "bg-amber-50 text-amber-700",
    Reviewed: "bg-blue-50 text-blue-700",
    Shortlisted: "bg-green-50 text-green-700",
    Rejected: "bg-red-50 text-red-700",
    Accepted: "bg-emerald-50 text-emerald-700",
    Withdrawn: "bg-slate-100 text-slate-600",
  };

  const isFinalStatus = ["Rejected", "Accepted", "Withdrawn"].includes(
    status
  );

  const resumeUrl = application.resumeUrl;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Back navigation */}
        <Link
          to={backToApplications}
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Applications
        </Link>

        {/* Error and success messages */}
        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            {successMessage}
          </div>
        )}

        {/* Candidate header */}
        <div className="mb-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="flex flex-col gap-5 sm:flex-row">
              {candidate.profilePicture ? (
                <img
                  src={candidate.profilePicture}
                  alt={candidate.name || "Candidate"}
                  className="h-20 w-20 shrink-0 rounded-2xl object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                  <UserRound size={38} />
                </div>
              )}

              <div>
                <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                  {getValue(candidate.name)}
                </h1>

                <p className="mt-2 font-medium text-blue-600">
                  {getValue(candidate.headline)}
                </p>

                <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-2">
                    <MapPin size={16} />
                    {getValue(candidate.location)}
                  </span>

                  <span className="flex items-center gap-2">
                    <BriefcaseBusiness size={16} />
                    {getValue(candidate.experienceLevel)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleDecision("Shortlisted")}
                disabled={
                  updatingStatus ||
                  isFinalStatus ||
                  status === "Shortlisted"
                }
                className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updatingStatus ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={17} />
                )}

                {status === "Shortlisted" ? "Shortlisted" : "Shortlist"}
              </button>

              <button
                type="button"
                onClick={() => handleDecision("Rejected")}
                disabled={updatingStatus || isFinalStatus}
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <XCircle size={17} />
                Reject
              </button>

              <button
                type="button"
                disabled
                title="Interview scheduling API is not implemented yet"
                className="flex cursor-not-allowed items-center gap-2 rounded-xl bg-slate-200 px-5 py-3 text-sm font-semibold text-slate-500"
              >
                <CalendarDays size={17} />
                Schedule Interview
              </button>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
            <span className="text-sm text-slate-500">
              Current decision:
            </span>

            <span
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                statusClasses[status] || "bg-slate-100 text-slate-600"
              }`}
            >
              {status}
            </span>

            <span className="text-xs text-slate-400">
              Application ID: {application._id}
            </span>
          </div>
        </div>

        {/* Interview scheduling notice */}
        <div className="mb-7 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <CalendarDays size={21} className="mt-0.5 shrink-0 text-blue-600" />

          <div>
            <h3 className="font-bold text-blue-900">
              Interview scheduling
            </h3>

            <p className="mt-1 text-sm leading-6 text-blue-700">
              Interview scheduling will become available after we implement
              the interview management API.
            </p>
          </div>
        </div>

        <div className="grid gap-7 lg:grid-cols-3">
          {/* Main candidate information */}
          <div className="space-y-7 lg:col-span-2">
            {/* About */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-bold text-slate-900">
                About Candidate
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
                {getValue(candidate.bio)}
              </p>
            </section>

            {/* Skills */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <Code2 className="text-blue-600" size={22} />

                <h2 className="text-xl font-bold text-slate-900">
                  Technical Skills
                </h2>
              </div>

              {skills.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-3">
                  {skills.map((skill, index) => (
                    <span
                      key={`${typeof skill === "string" ? skill : skill.name}-${index}`}
                      className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700"
                    >
                      {typeof skill === "string"
                        ? skill
                        : skill.name || "Skill"}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-slate-500">
                  No skills have been added to this profile yet.
                </p>
              )}
            </section>

            {/* Education */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <GraduationCap className="text-blue-600" size={23} />

                <h2 className="text-xl font-bold text-slate-900">
                  Education
                </h2>
              </div>

              {education.length > 0 ? (
                <div className="mt-6 space-y-5">
                  {education.map((item, index) => (
                    <div
                      key={item._id || index}
                      className="border-l-2 border-blue-200 pl-5"
                    >
                      <h3 className="font-bold text-slate-800">
                        {getValue(
                          item.degree,
                          item.qualification,
                          item.title
                        )}
                      </h3>

                      <p className="mt-1 text-sm text-slate-600">
                        {getValue(
                          item.institution,
                          item.school,
                          item.university,
                          item.college
                        )}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        {formatDuration(item)}
                        {item.grade || item.cgpa
                          ? ` · ${item.grade || item.cgpa}`
                          : ""}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-slate-500">
                  No education details have been added yet.
                </p>
              )}
            </section>

            {/* Experience */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <BriefcaseBusiness className="text-blue-600" size={22} />

                <h2 className="text-xl font-bold text-slate-900">
                  Work Experience
                </h2>
              </div>

              {experience.length > 0 ? (
                <div className="mt-6 space-y-6">
                  {experience.map((item, index) => (
                    <div key={item._id || index}>
                      <h3 className="font-bold text-slate-800">
                        {getValue(item.position, item.role, item.title)}
                      </h3>

                      <p className="mt-1 text-sm text-blue-600">
                        {getValue(item.company, item.organization)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {formatDuration(item)}
                      </p>

                      <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
                        {getValue(item.description)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-slate-500">
                  No work experience has been added yet.
                </p>
              )}
            </section>

            {/* Projects */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <FolderKanban className="text-blue-600" size={22} />

                <h2 className="text-xl font-bold text-slate-900">
                  Projects
                </h2>
              </div>

              {projects.length > 0 ? (
                <div className="mt-6 space-y-5">
                  {projects.map((project, index) => (
                    <div
                      key={project._id || index}
                      className="rounded-2xl border border-slate-100 bg-slate-50 p-5"
                    >
                      <h3 className="font-bold text-slate-800">
                        {getValue(project.name, project.title)}
                      </h3>

                      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                        {getValue(project.description)}
                      </p>

                      <p className="mt-3 text-xs font-medium text-blue-600">
                        {Array.isArray(project.technologies)
                          ? project.technologies.join(", ")
                          : getValue(
                              project.technologies,
                              project.techStack
                            )}
                      </p>

                      {project.projectUrl && (
                        <a
                          href={project.projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                        >
                          View Project
                          <ExternalLink size={15} />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-sm text-slate-500">
                  No projects have been added yet.
                </p>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-7">
            {/* Contact */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Contact Information
              </h2>

              <div className="mt-6 space-y-5">
                <div className="flex items-start gap-3">
                  <Mail className="mt-1 shrink-0 text-blue-600" size={18} />

                  <div className="min-w-0">
                    <p className="text-xs text-slate-400">Email</p>

                    <p className="mt-1 break-all text-sm font-medium text-slate-700">
                      {getValue(candidate.email)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-1 shrink-0 text-blue-600" size={18} />

                  <div>
                    <p className="text-xs text-slate-400">Phone</p>

                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {getValue(candidate.phone)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 shrink-0 text-blue-600" size={18} />

                  <div>
                    <p className="text-xs text-slate-400">Location</p>

                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {getValue(candidate.location)}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Application information */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Application Information
              </h2>

              <div className="mt-6 space-y-5">
                <div>
                  <p className="text-xs text-slate-400">Applied for</p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {getValue(job.title)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Company</p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {getValue(job.company)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Applied date</p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatDate(application.appliedAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Application status
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {status}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Expected salary</p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {getValue(candidate.expectedSalary)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Availability</p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {getValue(candidate.availability)}
                  </p>
                </div>
              </div>
            </section>

            {/* Resume */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <FileText className="text-blue-600" size={22} />

                <h2 className="text-lg font-bold text-slate-900">
                  Candidate Resume
                </h2>
              </div>

              <p className="mt-3 text-sm text-slate-500">
                {resumeUrl
                  ? "The candidate has submitted a resume with this application."
                  : "No resume has been attached to this application."}
              </p>

              {resumeUrl ? (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <Download size={17} />
                  View / Download Resume
                  <ExternalLink size={15} />
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="mt-5 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-400"
                >
                  <Download size={17} />
                  Resume not uploaded
                </button>
              )}
            </section>

            {/* Recruiter feedback */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <MessageSquare className="text-blue-600" size={21} />

                <div>
                  <h2 className="font-bold text-slate-900">
                    Candidate Feedback
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Share feedback that the candidate can view in their
                    application.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmitFeedback} className="mt-5">
                <label
                  htmlFor="candidate-feedback"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Write feedback
                </label>

                <textarea
                  id="candidate-feedback"
                  value={feedbackMessage}
                  onChange={(event) =>
                    setFeedbackMessage(event.target.value)
                  }
                  maxLength={2000}
                  rows={5}
                  placeholder="Write constructive feedback about the candidate's application, skills, or interview readiness..."
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />

                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    {feedbackMessage.length}/2000 characters
                  </span>

                  <button
                    type="submit"
                    disabled={
                      submittingFeedback || !feedbackMessage.trim()
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submittingFeedback ? (
                      <LoaderCircle
                        size={16}
                        className="animate-spin"
                      />
                    ) : (
                      <Send size={16} />
                    )}

                    {submittingFeedback
                      ? "Submitting..."
                      : "Submit Feedback"}
                  </button>
                </div>
              </form>

              <div className="mt-7 border-t border-slate-100 pt-5">
                <h3 className="text-sm font-bold text-slate-800">
                  Previous feedback
                </h3>

                {Array.isArray(application.recruiterFeedback) &&
                application.recruiterFeedback.length > 0 ? (
                  <div className="mt-4 space-y-4">
                    {[...application.recruiterFeedback]
                      .sort(
                        (a, b) =>
                          new Date(b.createdAt || 0) -
                          new Date(a.createdAt || 0)
                      )
                      .map((feedback, index) => (
                        <div
                          key={
                            feedback._id ||
                            `${feedback.createdAt}-${index}`
                          }
                          className="rounded-xl bg-slate-50 p-4"
                        >
                          <p className="whitespace-pre-line text-sm leading-6 text-slate-700">
                            {feedback.message}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                            <span className="font-semibold text-slate-600">
                              {feedback.recruiter?.name || "Recruiter"}
                            </span>

                            <span>
                              {feedback.createdAt
                                ? new Date(
                                    feedback.createdAt
                                  ).toLocaleString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                    hour: "numeric",
                                    minute: "2-digit",
                                  })
                                : "Date not available"}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    No feedback has been submitted for this candidate yet.
                  </p>
                )}
              </div>
            </section>

            {/* Messaging placeholder */}
            <section className="rounded-3xl border border-blue-100 bg-blue-50 p-6">
              <div className="flex items-center gap-3">
                <MessageSquare className="text-blue-600" size={21} />

                <h2 className="font-bold text-blue-900">
                  Contact Candidate
                </h2>
              </div>

              <p className="mt-3 text-sm leading-6 text-blue-700">
                Direct messaging will be connected when we implement the
                recruiter messaging module.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default CandidateDetails;