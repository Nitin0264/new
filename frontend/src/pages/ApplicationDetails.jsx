
import { useEffect, useState } from 'react'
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
  ExternalLink,
  XCircle,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'
import api from '../api/axios'

const progressStages = [
  {
    status: 'Pending',
    title: 'Application submitted',
    description: 'Your application has been successfully submitted.',
  },
  {
    status: 'Reviewed',
    title: 'Application under review',
    description: 'Your application has been reviewed by the recruitment team.',
  },
  {
    status: 'Shortlisted',
    title: 'Shortlisted',
    description: 'Your profile has been shortlisted for the next stage.',
  },
  {
    status: 'Accepted',
    title: 'Application accepted',
    description: 'The employer has accepted your application.',
  },
]

const statusStyles = {
  Pending: 'bg-blue-50 text-blue-700',
  Reviewed: 'bg-amber-50 text-amber-700',
  Shortlisted: 'bg-purple-50 text-purple-700',
  Accepted: 'bg-green-50 text-green-700',
  Rejected: 'bg-red-50 text-red-700',
  Withdrawn: 'bg-slate-100 text-slate-600',
}

const formatDate = (date) => {
  if (!date) return 'Not available'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not available'
  }

  return parsedDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function ApplicationDetails() {
  const { id } = useParams()

  const [application, setApplication] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [withdrawing, setWithdrawing] = useState(false)

  const fetchApplication = async () => {
    try {
      setLoading(true)
      setError('')

      const { data } = await api.get(`/applications/${id}`)

      setApplication(data.application)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load application details. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApplication()
  }, [id])

  const handleWithdraw = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to withdraw this application?'
    )

    if (!confirmed) return

    try {
      setWithdrawing(true)

      const { data } = await api.patch(
        `/applications/${id}/withdraw`
      )

      setApplication((previous) => ({
        ...previous,
        ...data.application,
      }))

      alert(data.message || 'Application withdrawn successfully.')
    } catch (err) {
      alert(
        err.response?.data?.message ||
          'Unable to withdraw your application.'
      )
    } finally {
      setWithdrawing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <LoaderCircle className="mx-auto animate-spin text-blue-600" size={38} />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading application details...
          </p>
        </div>
      </div>
    )
  }

  if (error || !application) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
            <AlertCircle size={28} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            Application unavailable
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {error || 'We could not find this application.'}
          </p>

          <Link
            to="/my-applications"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <ArrowLeft size={17} />
            Back to My Applications
          </Link>
        </div>
      </div>
    )
  }

  const job =
    application.job && typeof application.job === 'object'
      ? application.job
      : {}

  const status = application.status || 'Pending'

  const statusIndex = progressStages.findIndex(
    (stage) => stage.status === status
  )

  const isTerminal = ['Rejected', 'Withdrawn'].includes(status)

  const canWithdraw = ![
    'Accepted',
    'Rejected',
    'Withdrawn',
  ].includes(status)

  const appliedDate = formatDate(
    application.appliedAt || application.createdAt
  )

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

        {/* Application Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-blue-600">
              <BriefcaseBusiness size={17} />
              Application Details
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              {job.title || 'Job title unavailable'}
            </h1>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
              <span className="flex items-center gap-2">
                <Building2 size={16} />
                {job.company || 'Company unavailable'}
              </span>

              <span className="flex items-center gap-2">
                <MapPin size={16} />
                {job.location || 'Location not specified'}
              </span>

              <span>
                {job.employmentType || 'Employment type not specified'}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-blue-50 px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              Current status
            </p>

            <span
              className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-sm font-bold ${
                statusStyles[status] || 'bg-slate-100 text-slate-700'
              }`}
            >
              {status}
            </span>
          </div>
        </div>

        <div className="grid gap-7 lg:grid-cols-3">

          <div className="space-y-7 lg:col-span-2">

            {/* Application Progress */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-bold text-slate-900">
                Application Progress
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Track the current stage of your recruitment journey.
              </p>

              {isTerminal && (
                <div
                  className={`mt-6 flex items-start gap-3 rounded-2xl p-4 ${
                    status === 'Rejected'
                      ? 'bg-red-50 text-red-700'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {status === 'Rejected' ? (
                    <XCircle size={21} className="mt-0.5 shrink-0" />
                  ) : (
                    <AlertCircle size={21} className="mt-0.5 shrink-0" />
                  )}

                  <div>
                    <p className="font-semibold">
                      {status === 'Rejected'
                        ? 'Application rejected'
                        : 'Application withdrawn'}
                    </p>

                    <p className="mt-1 text-sm">
                      {status === 'Rejected'
                        ? 'The employer has marked this application as rejected.'
                        : 'You have withdrawn this application.'}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-8 space-y-7">
                {progressStages.map((stage, index) => {
                  const completed =
                    !isTerminal && statusIndex >= index

                  const current =
                    !isTerminal && statusIndex === index

                  return (
                    <div
                      key={stage.status}
                      className="relative flex gap-4"
                    >
                      {index !== progressStages.length - 1 && (
                        <div
                          className={`absolute left-[15px] top-9 h-full w-0.5 ${
                            completed && statusIndex > index
                              ? 'bg-green-300'
                              : 'bg-slate-200'
                          }`}
                        />
                      )}

                      <div
                        className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          completed
                            ? 'bg-green-100 text-green-600'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {completed ? (
                          <CheckCircle2 size={19} />
                        ) : (
                          <Clock3 size={18} />
                        )}
                      </div>

                      <div className="flex-1 pb-1">
                        <div className="flex flex-col justify-between gap-1 sm:flex-row">
                          <h3
                            className={`font-semibold ${
                              current
                                ? 'text-blue-700'
                                : 'text-slate-800'
                            }`}
                          >
                            {stage.title}
                            {current && ' (Current stage)'}
                          </h3>

                          {index === 0 && (
                            <span className="text-xs text-slate-400">
                              {appliedDate}
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                          {stage.description}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <p className="mt-7 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-500">
                This progress indicator reflects your application's current
                status. Individual stage dates are not available in the
                current application records.
              </p>
            </section>

            {/* Submitted Cover Letter */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                  <MessageSquare size={21} />
                </div>

                <h2 className="text-xl font-bold text-slate-900">
                  Your Cover Letter
                </h2>
              </div>

              {application.coverLetter?.trim() ? (
                <p className="mt-5 whitespace-pre-wrap leading-7 text-slate-600">
                  {application.coverLetter}
                </p>
              ) : (
                <p className="mt-5 text-sm text-slate-500">
                  No cover letter was submitted with this application.
                </p>
              )}
            </section>

            {/* Resume */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <FileText size={22} />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Submitted Resume
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Resume attached to your application
                    </p>
                  </div>
                </div>

                {application.resumeUrl ? (
                  <a
                    href={application.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    View Resume
                    <ExternalLink size={16} />
                  </a>
                ) : (
                  <span className="text-sm text-slate-400">
                    No resume attached
                  </span>
                )}
              </div>
            </section>
          </div>

          {/* Application Summary */}
          <aside>
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Application Summary
              </h2>

              <div className="mt-6 space-y-5">
                <div>
                  <p className="text-xs text-slate-400">
                    Application ID
                  </p>

                  <p className="mt-1 break-all font-semibold text-slate-800">
                    {application._id}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Applied on
                  </p>

                  <p className="mt-1 flex items-center gap-2 font-semibold text-slate-800">
                    <CalendarDays size={16} />
                    {appliedDate}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Salary
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {job.salary || 'Not disclosed'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Experience level
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {job.experienceLevel || 'Not specified'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Work mode
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {job.workMode || 'Not specified'}
                  </p>
                </div>
              </div>

              <div className="my-6 border-t border-slate-100" />

              <div className="flex items-center gap-3 text-sm text-slate-600">
                <FileText size={18} className="shrink-0 text-blue-600" />
                Application submitted successfully
              </div>

              {canWithdraw && (
                <button
                  type="button"
                  onClick={handleWithdraw}
                  disabled={withdrawing}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {withdrawing ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Withdrawing...
                    </>
                  ) : (
                    'Withdraw Application'
                  )}
                </button>
              )}

              <Link
                to="/my-applications"
                className="mt-4 flex w-full items-center justify-center rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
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
