
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  MessageSquareText,
  Circle,
  AlertCircle,
} from 'lucide-react'

const application = {
  id: 'APP-2026-001',
  jobTitle: 'MERN Stack Developer',
  company: 'TechNova Solutions',
  location: 'Remote',
  employmentType: 'Full-time',
  appliedDate: 'December 5, 2026',
  status: 'Under Review',
  salary: '₹4–7 LPA',
  resume: 'Nitin_Chauhan_Resume.pdf',
  coverLetter:
    'I am interested in this opportunity because my skills in React, Node.js, Express and MongoDB align with the role. I am eager to contribute to your development team and continue growing as a developer.',
  timeline: [
    {
      title: 'Application Submitted',
      description: 'Your application was successfully submitted.',
      date: 'December 5, 2026',
      completed: true,
    },
    {
      title: 'Under Review',
      description: 'The recruiter is reviewing your application.',
      date: 'December 6, 2026',
      completed: true,
    },
    {
      title: 'Shortlisted',
      description: 'You will see an update here if you are shortlisted.',
      date: 'Pending',
      completed: false,
    },
    {
      title: 'Interview',
      description: 'Interview details will appear here when scheduled.',
      date: 'Pending',
      completed: false,
    },
    {
      title: 'Final Decision',
      description: 'Your final application result will appear here.',
      date: 'Pending',
      completed: false,
    },
  ],
}

function ApplicationDetails() {
  const { id } = useParams()

  const currentStatus = application.status

  const statusColor =
    currentStatus === 'Selected'
      ? 'bg-green-100 text-green-700'
      : currentStatus === 'Rejected'
        ? 'bg-red-100 text-red-700'
        : 'bg-blue-100 text-blue-700'

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">

        <Link
          to="/my-applications"
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-indigo-600"
        >
          <ArrowLeft size={18} />
          Back to My Applications
        </Link>

        {/* Header */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <p className="mb-2 text-sm font-medium text-indigo-600">
                Application ID: {id || application.id}
              </p>

              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                {application.jobTitle}
              </h1>

              <p className="mt-2 text-lg font-semibold text-slate-600">
                {application.company}
              </p>

              <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <MapPin size={16} />
                  {application.location}
                </span>

                <span className="flex items-center gap-1.5">
                  <BriefcaseBusiness size={16} />
                  {application.employmentType}
                </span>
              </div>
            </div>

            <span
              className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${statusColor}`}
            >
              {currentStatus}
            </span>
          </div>

          <div className="mt-7 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
            <div>
              <p className="text-sm text-slate-500">Applied on</p>
              <p className="mt-1 font-semibold text-slate-800">
                {application.appliedDate}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Salary range</p>
              <p className="mt-1 font-semibold text-slate-800">
                {application.salary}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Employment type</p>
              <p className="mt-1 font-semibold text-slate-800">
                {application.employmentType}
              </p>
            </div>
          </div>
        </div>

        {/* Application Timeline */}
        <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7">
            <h2 className="text-xl font-bold text-slate-900">
              Application Progress
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Follow the progress of your job application.
            </p>
          </div>

          <div className="space-y-7">
            {application.timeline.map((step, index) => (
              <div key={step.title} className="relative flex gap-4">
                {index !== application.timeline.length - 1 && (
                  <div
                    className={`absolute left-[15px] top-9 h-full w-0.5 ${
                      step.completed ? 'bg-indigo-500' : 'bg-slate-200'
                    }`}
                  />
                )}

                <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
                  {step.completed ? (
                    <CheckCircle2
                      size={30}
                      className="fill-indigo-600 text-white"
                    />
                  ) : (
                    <Circle size={30} className="text-slate-300" />
                  )}
                </div>

                <div className="flex-1 pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3
                      className={`font-semibold ${
                        step.completed
                          ? 'text-slate-900'
                          : 'text-slate-400'
                      }`}
                    >
                      {step.title}
                    </h3>

                    <span className="text-xs text-slate-400">
                      {step.date}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-slate-500">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submitted Documents */}
        <div className="mt-7 grid gap-7 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <FileText size={22} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">
                  Submitted Resume
                </h2>
                <p className="text-sm text-slate-500">
                  Resume attached to your application
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-slate-200 p-4">
              <p className="break-all text-sm font-medium text-slate-700">
                {application.resume}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Demo document information
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <MessageSquareText size={22} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">
                  Cover Letter
                </h2>
                <p className="text-sm text-slate-500">
                  Your message to the recruiter
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-7 text-slate-600">
              {application.coverLetter}
            </p>
          </div>
        </div>

        {/* Interview Information */}
        <div className="mt-7 rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-white p-3 text-amber-600">
              <CalendarDays size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Interview Information
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                No interview has been scheduled yet. If the recruiter
                schedules an interview, the date, time and meeting details
                will appear here.
              </p>
              <div className="mt-4 flex items-center gap-2 text-sm font-medium text-amber-700">
                <Clock3 size={16} />
                Waiting for recruiter update
              </div>
            </div>
          </div>
        </div>

        {/* Recruiter Feedback */}
        <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <MessageSquareText className="text-indigo-600" size={22} />
            <h2 className="text-lg font-bold text-slate-900">
              Recruiter Feedback
            </h2>
          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-5">
            <div className="flex items-center gap-2 text-slate-500">
              <AlertCircle size={18} />
              <p className="text-sm font-medium">
                No feedback available yet
              </p>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              Recruiter comments and feedback will appear here when provided.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}

export default ApplicationDetails
