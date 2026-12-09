
import { useState } from "react";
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
  ExternalLink,
  UserRound,
} from "lucide-react";

const candidate = {
  name: "Rahul Sharma",
  headline: "MERN Stack Developer",
  email: "rahul.sharma@example.com",
  phone: "+91 98765 43210",
  location: "Dehradun, Uttarakhand",
  experienceLevel: "Fresher",
  appliedFor: "MERN Stack Developer",
  appliedDate: "December 5, 2026",
  expectedSalary: "₹4–6 LPA",
  availability: "Immediately available",
  bio: "Passionate full-stack developer with hands-on experience building responsive web applications using React, Node.js, Express, and MongoDB. Interested in creating scalable and user-friendly products.",
  skills: [
    "React.js",
    "JavaScript",
    "Node.js",
    "Express.js",
    "MongoDB",
    "Tailwind CSS",
    "REST APIs",
    "Git",
  ],
  education: [
    {
      degree: "Bachelor of Computer Applications",
      institution: "Uttaranchal University",
      duration: "2023 – 2026",
      grade: "8.2 CGPA",
    },
  ],
  experience: [
    {
      position: "Frontend Developer Intern",
      company: "Tech Solutions",
      duration: "June 2025 – September 2025",
      description:
        "Worked on responsive React interfaces, reusable components, API integration, and UI improvements.",
    },
  ],
  projects: [
    {
      name: "E-Commerce Platform",
      description:
        "Developed a responsive shopping platform with product listings, authentication, and cart functionality.",
      technologies: "React, Node.js, Express, MongoDB",
    },
    {
      name: "Task Management App",
      description:
        "Built a task management application with CRUD functionality and a responsive dashboard.",
      technologies: "React, Tailwind CSS, Express",
    },
  ],
};

export default function CandidateDetails() {
  const { id } = useParams();

  const [decision, setDecision] = useState("Pending");
  const [showInterviewForm, setShowInterviewForm] = useState(false);
  const [interviewDate, setInterviewDate] = useState("");
  const [interviewTime, setInterviewTime] = useState("");
  const [interviewType, setInterviewType] = useState("Technical Interview");
  const [interviewNote, setInterviewNote] = useState("");
  const [interviewScheduled, setInterviewScheduled] = useState(false);

  const handleDecision = (status) => {
    setDecision(status);
  };

  const handleScheduleInterview = (e) => {
    e.preventDefault();

    if (!interviewDate || !interviewTime) {
      return;
    }

    setInterviewScheduled(true);
    setShowInterviewForm(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Back navigation */}
        <Link
          to="/recruiter/applications"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to Applications
        </Link>

        {/* Candidate header */}
        <div className="mb-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                <UserRound size={38} />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                  {candidate.name}
                </h1>

                <p className="mt-2 font-medium text-blue-600">
                  {candidate.headline}
                </p>

                <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-2">
                    <MapPin size={16} />
                    {candidate.location}
                  </span>

                  <span className="flex items-center gap-2">
                    <BriefcaseBusiness size={16} />
                    {candidate.experienceLevel}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => handleDecision("Shortlisted")}
                className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
              >
                <CheckCircle2 size={17} />
                Shortlist
              </button>

              <button
                onClick={() => handleDecision("Rejected")}
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <XCircle size={17} />
                Reject
              </button>

              <button
                onClick={() => setShowInterviewForm(!showInterviewForm)}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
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
                decision === "Shortlisted"
                  ? "bg-green-50 text-green-700"
                  : decision === "Rejected"
                  ? "bg-red-50 text-red-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {decision}
            </span>

            <span className="text-xs text-slate-400">
              Application ID: {id || "DEMO-001"}
            </span>
          </div>
        </div>

        {/* Interview scheduling form */}
        {showInterviewForm && (
          <section className="mb-7 rounded-3xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">
              Schedule Candidate Interview
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Enter the interview details for {candidate.name}.
            </p>

            <form
              onSubmit={handleScheduleInterview}
              className="mt-6 grid gap-5 sm:grid-cols-2"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Interview Date
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={interviewDate}
                  onChange={(e) => setInterviewDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Interview Time
                </label>
                <input
                  type="time"
                  required
                  value={interviewTime}
                  onChange={(e) => setInterviewTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Interview Type
                </label>
                <select
                  value={interviewType}
                  onChange={(e) => setInterviewType(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option>Technical Interview</option>
                  <option>HR Interview</option>
                  <option>Managerial Interview</option>
                  <option>Final Interview</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Interview Note
                </label>
                <input
                  value={interviewNote}
                  onChange={(e) => setInterviewNote(e.target.value)}
                  placeholder="Optional instructions"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex flex-wrap gap-3 sm:col-span-2">
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Confirm Interview
                </button>

                <button
                  type="button"
                  onClick={() => setShowInterviewForm(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Interview confirmation */}
        {interviewScheduled && (
          <div className="mb-7 rounded-2xl border border-green-200 bg-green-50 p-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-1 text-green-600" size={21} />

              <div>
                <h3 className="font-bold text-green-800">
                  Interview scheduled successfully
                </h3>

                <p className="mt-1 text-sm text-green-700">
                  {interviewType} on {interviewDate} at {interviewTime}.
                </p>

                {interviewNote && (
                  <p className="mt-1 text-sm text-green-700">
                    Note: {interviewNote}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-7 lg:grid-cols-3">

          {/* Main candidate information */}
          <div className="space-y-7 lg:col-span-2">

            {/* About */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-bold text-slate-900">
                About Candidate
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-600">
                {candidate.bio}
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

              <div className="mt-5 flex flex-wrap gap-3">
                {candidate.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            {/* Education */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <GraduationCap className="text-blue-600" size={23} />
                <h2 className="text-xl font-bold text-slate-900">
                  Education
                </h2>
              </div>

              <div className="mt-6 space-y-5">
                {candidate.education.map((item, index) => (
                  <div
                    key={index}
                    className="border-l-2 border-blue-200 pl-5"
                  >
                    <h3 className="font-bold text-slate-800">
                      {item.degree}
                    </h3>

                    <p className="mt-1 text-sm text-slate-600">
                      {item.institution}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      {item.duration} · {item.grade}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Experience */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <BriefcaseBusiness className="text-blue-600" size={22} />
                <h2 className="text-xl font-bold text-slate-900">
                  Work Experience
                </h2>
              </div>

              <div className="mt-6 space-y-6">
                {candidate.experience.map((item, index) => (
                  <div key={index}>
                    <h3 className="font-bold text-slate-800">
                      {item.position}
                    </h3>

                    <p className="mt-1 text-sm text-blue-600">
                      {item.company}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {item.duration}
                    </p>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Projects */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <FolderKanban className="text-blue-600" size={22} />
                <h2 className="text-xl font-bold text-slate-900">
                  Projects
                </h2>
              </div>

              <div className="mt-6 space-y-5">
                {candidate.projects.map((project, index) => (
                  <div
                    key={index}
                    className="rounded-2xl border border-slate-100 bg-slate-50 p-5"
                  >
                    <h3 className="font-bold text-slate-800">
                      {project.name}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {project.description}
                    </p>

                    <p className="mt-3 text-xs font-medium text-blue-600">
                      {project.technologies}
                    </p>
                  </div>
                ))}
              </div>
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
                  <Mail className="mt-1 text-blue-600" size={18} />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400">Email</p>
                    <p className="mt-1 break-all text-sm font-medium text-slate-700">
                      {candidate.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-1 text-blue-600" size={18} />
                  <div>
                    <p className="text-xs text-slate-400">Phone</p>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {candidate.phone}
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
                    {candidate.appliedFor}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Applied date</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {candidate.appliedDate}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Expected salary</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {candidate.expectedSalary}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Availability</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {candidate.availability}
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
                Resume preview and download will be available after connecting candidate resume storage.
              </p>

              <button
                disabled
                className="mt-5 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-400"
              >
                <Download size={17} />
                Resume not connected yet
              </button>
            </section>

            {/* Message */}
            <section className="rounded-3xl border border-blue-100 bg-blue-50 p-6">
              <div className="flex items-center gap-3">
                <MessageSquare className="text-blue-600" size={21} />
                <h2 className="font-bold text-blue-900">
                  Contact Candidate
                </h2>
              </div>

              <p className="mt-3 text-sm leading-6 text-blue-700">
                Messaging will be connected when we implement the recruiter messaging module.
              </p>
            </section>

          </aside>
        </div>
      </div>
    </div>
  );
}
