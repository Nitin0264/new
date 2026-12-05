
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Plus,
  Search,
  MapPin,
  Pencil,
  Trash2,
  Eye,
  Clock,
  Users,
  Building2,
  Filter,
} from "lucide-react";

const demoJobs = [
  {
    _id: "1",
    title: "MERN Stack Developer",
    company: "TechNova Solutions",
    location: "Remote",
    employmentType: "Full-time",
    applicants: 24,
    status: "Active",
    postedDate: "Dec 02, 2026",
  },
  {
    _id: "2",
    title: "Frontend React Developer",
    company: "PixelCraft Technologies",
    location: "Bengaluru",
    employmentType: "Full-time",
    applicants: 18,
    status: "Active",
    postedDate: "Nov 28, 2026",
  },
  {
    _id: "3",
    title: "Junior Backend Developer",
    company: "CloudBridge",
    location: "Hybrid",
    employmentType: "Internship",
    applicants: 12,
    status: "Closed",
    postedDate: "Nov 20, 2026",
  },
];

export default function ManageJobs() {
  const [jobs, setJobs] = useState(demoJobs);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(search.toLowerCase()) ||
      job.company.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || job.status === filter;

    return matchesSearch && matchesFilter;
  });

  const deleteJob = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job?"
    );

    if (!confirmed) return;

    setJobs((prev) => prev.filter((job) => job._id !== id));
  };

  const toggleStatus = (id) => {
    setJobs((prev) =>
      prev.map((job) =>
        job._id === id
          ? {
              ...job,
              status: job.status === "Active" ? "Closed" : "Active",
            }
          : job
      )
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 md:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold text-blue-600">
              Recruiter Workspace
            </p>
            <h1 className="text-3xl font-bold text-slate-900">
              Manage Jobs
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage your job postings and track their performance.
            </p>
          </div>

          <Link
            to="/recruiter/create-job"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={19} />
            Post a New Job
          </Link>
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <StatCard
            title="Total Jobs"
            value={jobs.length}
            icon={<BriefcaseBusiness size={22} />}
          />

          <StatCard
            title="Active Jobs"
            value={jobs.filter((job) => job.status === "Active").length}
            icon={<Building2 size={22} />}
          />

          <StatCard
            title="Total Applicants"
            value={jobs.reduce((total, job) => total + job.applicants, 0)}
            icon={<Users size={22} />}
          />
        </div>

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-md">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs or companies..."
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
              <option value="All">All Jobs</option>
              <option value="Active">Active</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>

        {/* Job Listings */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-bold text-slate-900">
              Your Job Postings
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {filteredJobs.length} jobs found
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <div
                  key={job._id}
                  className="flex flex-col gap-5 p-5 transition hover:bg-slate-50 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <BriefcaseBusiness size={23} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900">
                        {job.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {job.company}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <MapPin size={14} />
                          {job.location}
                        </span>

                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {job.employmentType}
                        </span>

                        <span className="flex items-center gap-1">
                          <Users size={14} />
                          {job.applicants} Applicants
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        job.status === "Active"
                          ? "bg-green-50 text-green-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {job.status}
                    </span>

                    <button
                      onClick={() => toggleStatus(job._id)}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                      {job.status === "Active" ? "Close Job" : "Activate"}
                    </button>

                    <button
                      title="View Job"
                      className="rounded-lg border border-slate-200 p-2.5 text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Eye size={17} />
                    </button>

                    <button
                      title="Edit Job"
                      className="rounded-lg border border-slate-200 p-2.5 text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      title="Delete Job"
                      onClick={() => deleteJob(job._id)}
                      className="rounded-lg border border-slate-200 p-2.5 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-5 py-16 text-center">
                <BriefcaseBusiness
                  size={40}
                  className="mx-auto mb-4 text-slate-300"
                />
                <h3 className="font-bold text-slate-800">
                  No jobs found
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

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        {icon}
      </div>

      <p className="text-sm text-slate-500">{title}</p>

      <h2 className="mt-2 text-3xl font-bold text-slate-900">
        {value}
      </h2>
    </div>
  );
}
