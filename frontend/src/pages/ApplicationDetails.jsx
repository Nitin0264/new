
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  MapPin,
  MessageSquare,
  Video,
} from 'lucide-react'

const application = {
  jobTitle: 'MERN Stack Developer',
  company: 'TechNova Solutions',
  location: 'Remote',
  employmentType: 'Full-time',
  salary: '₹4–7 LPA',
  appliedDate: 'December 5, 2026',
  status: 'Interview Scheduled',
  recruiter: 'Hiring Team',
  interview: {
    date: 'December 12, 2026',
    time: '11:00 AM',
    type: 'Technical Interview',
    mode: 'Online video interview',
  },
  feedback:
    'Your profile has been shortlisted. The recruitment team would like to discuss your technical skills and project experience.',
}

const timeline = [
  {
    title: 'Application submitted',
    description: 'Your application was successfully submitted.',
    date: 'December 5, 2026',
    completed: true,
  },
  {
    title: 'Application under review',
    description: 'The recruiter reviewed your application.',
    date: 'December 7, 2026',
    completed: true,
  },
  {
    title: 'Shortlisted',
    description: 'Congratulations! Your profile has been shortlisted.',
    date: 'December 8, 2026',
    completed: true,
  },
  {
    title: 'Interview scheduled',
    description: 'Your technical interview has been scheduled.',
    date: 'December 12, 2026',
    completed: true,
  },
  {
    title: 'Final decision',
    description: 'The company will share its final decision.',
    date: 'Pending',
    completed: false,
  },
]

function ApplicationDetails() {
  const { id } = useParams()

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">

        <Link
          to="/my-applications"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to My Applications
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-blue-600">
              <BriefcaseBusiness size={17} />
              Application Details
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              {application.jobTitle}
            </h1>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
              <span className="flex items-center gap-2">
                <Building2 size={16} />
                {application.company}
              </span>

              <span className="flex items-center gap-2">
                <MapPin size={16} />
                {application.location}
              </span>

              <span>{application.employmentType}</span>
            </div>
          </div>

          <div className="rounded-2xl bg-blue-50 px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Current status
            </p>
            <p className="mt-2 text-lg font-bold text-blue-700">
              {application.status}
            </p>
          </div>
        </div>

        <div className="grid gap-7 lg:grid-cols-3">

          <div className="space-y-7 lg:col-span-2">

            {/* Application timeline */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-bold text-slate-900">
                Application Progress
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Follow each stage of your recruitment journey.
              </p>

              <div className="mt-8 space-y-7">
                {timeline.map((item, index) => (
                  <div key={item.title} className="relative flex gap-4">
                    {index !== timeline.length - 1 && (
                      <div className="absolute left-[15px] top-9 h-full w-0.5 bg-slate-200" />
                    )}

                    <div
                      className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        item.completed
                          ? 'bg-green-100 text-green-600'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {item.completed ? (
                        <CheckCircle2 size={19} />
                      ) : (
                        <Clock3 size={18} />
                      )}
                    </div>

                    <div className="flex-1 pb-1">
                      <div className="flex flex-col justify-between gap-1 sm:flex-row">
                        <h3 className="font-semibold text-slate-800">
                          {item.title}
                        </h3>

                        <span className="text-xs text-slate-400">
                          {item.date}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Interview details */}
            <section className="rounded-3xl border border-blue-100 bg-blue-50/60 p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                  <Video size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Upcoming Interview
                  </h2>
                  <p className="text-sm text-slate-500">
                    Your next recruitment stage
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Interview type
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {application.interview.type}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Date
                  </p>
                  <p className="mt-1 flex items-center gap-2 font-semibold text-slate-800">
                    <CalendarDays size={16} />
                    {application.interview.date}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Time
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {application.interview.time}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Interview mode
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {application.interview.mode}
                  </p>
                </div>
              </div>

              <p className="mt-6 rounded-xl border border-blue-100 bg-white p-4 text-sm text-slate-600">
                Please be prepared and join your interview on time. The actual
                meeting link will be provided by the recruiter.
              </p>
            </section>

            {/* Recruiter feedback */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                  <MessageSquare size={21} />
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  Recruiter Feedback
                </h2>
              </div>

              <p className="mt-5 leading-7 text-slate-600">
                {application.feedback}
              </p>

              <p className="mt-4 text-sm font-semibold text-slate-800">
                — {application.recruiter}
              </p>
            </section>
          </div>

          {/* Application summary */}
          <aside>
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Application Summary
              </h2>

              <div className="mt-6 space-y-5">
                <div>
                  <p className="text-xs text-slate-400">Application ID</p>
                  <p className="mt-1 break-all font-semibold text-slate-800">
                    {id || 'DEMO-APP-001'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Applied on</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {application.appliedDate}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Salary offered</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {application.salary}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Recruiter</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {application.recruiter}
                  </p>
                </div>
              </div>

              <div className="my-6 border-t border-slate-100" />

              <div className="flex items-center gap-3 text-sm text-slate-600">
                <FileText size={18} className="text-blue-600" />
                Application submitted successfully
              </div>

              <Link
                to="/my-applications"
                className="mt-7 flex w-full items-center justify-center rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                View All Applications
              </Link>
            </section>
          </aside>

        </div>
      </div>
    </div>
  )
}

export default ApplicationDetails
