
import { useState } from "react";
import {
  Search,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  BriefcaseBusiness,
  Filter,
  UserRound,
} from "lucide-react";

const demoApplications = [
  {
    _id: "1",
    name: "Rahul Sharma",
    email: "rahul@example.com",
    jobTitle: "MERN Stack Developer",
    experience: "1 Year Experience",
    location: "Delhi, India",
    appliedDate: "Dec 05, 2026",
    status: "Pending",
  },
  {
    _id: "2",
    name: "Priya Verma",
    email: "priya@example.com",
    jobTitle: "Frontend React Developer",
    experience: "Fresher",
    location: "Bengaluru, India",
    appliedDate: "Dec 04, 2026",
    status: "Shortlisted",
  },
  {
    _id: "3",
    name: "Aman Kumar",
    email: "aman@example.com",
    jobTitle: "MERN Stack Developer",
    experience: "2 Years Experience",
    location: "Noida, India",
    appliedDate: "Dec 03, 2026",
    status: "Reviewed",
  },
  {
    _id: "4",
    name: "Sneha Gupta",
    email: "sneha@example.com",
    jobTitle: "Junior Backend Developer",
    experience: "Fresher",
    location: "Pune, India",
    appliedDate: "Dec 02, 2026",
    status: "Rejected",
  },
];

export default function RecruiterApplications() {
  const [applications, setApplications] = useState(demoApplications);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const updateStatus = (id, status) => {
    setApplications((prev) =>
      prev.map((application) =>
        application._id === id
          ? { ...application, status }
          : application
      )
    );
  };

  const filteredApplications = applications.filter((application) => {
    const matchesSearch =
      application.name.toLowerCase().includes(search.toLowerCase()) ||
      application.jobTitle.toLowerCase().includes(search.toLowerCase()) ||
      application.email.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || application.status === filter;

    return matchesSearch && matchesFilter;
  });

  const stats = [
    {
      title: "Total Applications",
      value: applications.length,
      icon: <Users size={22} />,
    },
    {
      title: "Pending",
      value: applications.filter((a) => a.status === "Pending").length,
      icon: <Clock size={22} />,
    },
    {
      title: "Shortlisted",
      value: applications.filter((a) => a.status === "Shortlisted").length,
      icon: <CheckCircle2 size={22} />,
    },
    {
      title: "Rejected",
      value: applications.filter((a) => a.status === "Rejected").length,
      icon: <XCircle size={22} />,
    },
  ];

  const statusStyle = {
    Pending: "bg-amber-50 text-amber-700",
    Reviewed: "bg-blue-50 text-blue-700",
    Shortlisted: "bg-green-50 text-green-700",
    Rejected: "bg-red-50 text-red-700",
  };

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 md:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold text-blue-600">
            Recruiter Workspace
          </p>

          <h1 className="text-3xl font-bold text-slate-900">
            Applications
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Review candidates and manage your recruitment pipeline.
          </p>
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                {stat.icon}
              </div>

              <p className="text-sm text-slate-500">{stat.title}</p>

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
              placeholder="Search candidate or job..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <Filter size={18} className="text-slate-500" />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="All">All Applications</option>
              <option value="Pending">Pending</option>
              <option value="Reviewed">Reviewed</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Applications */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-900">
              Candidate Applications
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
                  className="flex flex-col gap-5 p-5 transition hover:bg-slate-50 xl:flex-row xl:items-center xl:justify-between"
                >
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                      <UserRound size={24} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900">
                        {application.name}
                      </h3>

                      <p className="text-sm text-slate-500">
                        {application.email}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <BriefcaseBusiness size={14} />
                          {application.jobTitle}
                        </span>

                        <span>{application.experience}</span>

                        <span>{application.location}</span>

                        <span>
                          Applied: {application.appliedDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        statusStyle[application.status]
                      }`}
                    >
                      {application.status}
                    </span>

                    <select
                      value={application.status}
                      onChange={(e) =>
                        updateStatus(application._id, e.target.value)
                      }
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-blue-500"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Reviewed">Reviewed</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Rejected">Rejected</option>
                    </select>

                    <button
                      title="View Candidate"
                      className="rounded-lg border border-slate-200 p-2.5 text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Eye size={17} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-5 py-16 text-center">
                <Users
                  size={40}
                  className="mx-auto mb-4 text-slate-300"
                />

                <h3 className="font-bold text-slate-800">
                  No applications found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Try changing your search or filter.
                </p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
