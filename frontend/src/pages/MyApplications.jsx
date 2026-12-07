
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  FileText,
  Hourglass,
} from "lucide-react";

const demoApplications = [
  {
    _id: "1",
    jobId: "101",
    title: "MERN Stack Developer",
    company: "TechNova Solutions",
    location: "Remote",
    employmentType: "Full-time",
    appliedDate: "Dec 05, 2026",
    status: "Under Review",
  },
  {
    _id: "2",
    jobId: "102",
    title: "Frontend React Developer",
    company: "PixelCraft Technologies",
    location: "Bengaluru",
    employmentType: "Full-time",
    appliedDate: "Dec 03, 2026",
    status: "Shortlisted",
  },
  {
    _id: "3",
    jobId: "103",
    title: "Junior Backend Developer",
    company: "CloudBridge",
    location: "Remote",
    employmentType: "Internship",
    appliedDate: "Nov 28, 2026",
    status: "Rejected",
  },
  {
    _id: "4",
    jobId: "104",
    title: "Full Stack Developer",
    company: "WebSolutions",
    location: "Hyderabad",
    employmentType: "Full-time",
    appliedDate: "Nov 25, 2026",
    status: "Applied",
  },
];

export default function MyApplications() {
  const [applications] = useState(demoApplications);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const statusStyles = {
    Applied: "bg-blue-50 text-blue-700",
    "Under Review": "bg-amber-50 text-amber-700",
    Shortlisted: "bg-green-50 text-green-700",
    Rejected: "bg-red-50 text-red-700",
    Interview: "bg-purple-50 text-purple-700",
    Hired: "bg-emerald-50 text-emerald-700",
  };

  const filteredApplications = applications.filter((application) => {
    const matchesSearch =
      application.title.toLowerCase().includes(search.toLowerCase()) ||
      application.company.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || application.status === filter;

    return matchesSearch && matchesFilter;
  });

  const stats = [
    {
      title: "Total Applications",
      value: applications.length,
      icon: <BriefcaseBusiness size={22} />,
      color: "text-blue-600 bg-blue-50",
    },
    {
      title: "Under Review",
      value: applications.filter(
        (a) => a.status === "Under Review"
      ).length,
      icon: <Hourglass size={22} />,
      color: "text-amber-600 bg-amber-50",
    },
    {
      title: "Shortlisted",
      value: applications.filter(
        (a) => a.status === "Shortlisted"
      ).length,
      icon: <CheckCircle2 size={22} />,
      color: "text-green-600 bg-green-50",
    },
    {
      title: "Rejected",
      value: applications.filter(
        (a) => a.status === "Rejected"
      ).length,
      icon: <XCircle size={22} />,
      color: "text-red-600 bg-red-50",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 md:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold text-blue-600">
            Job Seeker Workspace
          </p>

          <h1 className="text-3xl font-bold text-slate-900">
            My Applications
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Track your job applications and stay updated on your progress.
          </p>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div
                className={`mb-5 flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
              >
                {stat.icon}
              </div>

              <p className="text-sm text-slate-500">
                {stat.title}
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {stat.value}
              </h2>
            </div>
          ))}
        </div>

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-md">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs or companies..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
          >
            <option value="All">All Applications</option>
            <option value="Applied">Applied</option>
            <option value="Under Review">Under Review</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Interview">Interview</option>
            <option value="Hired">Hired</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {/* Applications List */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

          <div className="border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-900">
              Application History
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {filteredApplications.length} applications found
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredApplications.length > 0 ? (
              filteredApplications.map((application) => (
                <div
                  key={application._id}
                  className="flex flex-col gap-5 p-5 transition hover:bg-slate-50 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <BriefcaseBusiness size={26} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900">
                        {application.title}
                      </h3>

                      <p className="mt-1 text-sm font-medium text-slate-600">
                        {application.company}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <MapPin size={14} />
                          {application.location}
                        </span>

                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {application.employmentType}
                        </span>

                        <span className="flex items-center gap-1">
                          <CalendarDays size={14} />
                          {application.appliedDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-2 text-xs font-semibold ${
                        statusStyles[application.status] ||
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {application.status}
                    </span>

                    {/* View Application Details */}
                    <Link
                      to={`/my-applications/${application._id}`}
                      className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      <FileText size={16} />
                      View Details
                    </Link>

                    {/* View Original Job */}
                    <Link
                      to={`/jobs/${application.jobId}`}
                      className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Eye size={16} />
                      View Job
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-5 py-16 text-center">
                <FileText
                  size={42}
                  className="mx-auto mb-4 text-slate-300"
                />

                <h3 className="font-bold text-slate-800">
                  No applications found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Try changing your search or filter.
                </p>

                <Link
                  to="/jobs"
                  className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Explore Jobs
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50 p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-blue-900">
              Looking for more opportunities?
            </h3>

            <p className="mt-1 text-sm text-blue-700">
              Discover new jobs that match your skills and career goals.
            </p>
          </div>

          <Link
            to="/jobs"
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Find Jobs
          </Link>
        </div>

      </div>
    </div>
  );
}
