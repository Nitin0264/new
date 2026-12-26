
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProfileSetup from "./pages/ProfileSetup";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import SavedJobs from "./pages/SavedJobs";
import Dashboard from "./pages/Dashboard";
import ResumeBuilder from "./pages/ResumeBuilder";
import ResumeEnhancer from "./pages/ResumeEnhancer";
import Profile from "./pages/Profile";

// Recruiter pages
import RecruiterDashboard from "./pages/RecruiterDashboard";
import CreateJob from "./pages/CreateJob";
import ManageJobs from "./pages/ManageJobs";
import RecruiterAnalytics from "./pages/RecruiterAnalytics";
import RecruiterSettings from "./pages/RecruiterSettings";
import RecruiterApplications from "./pages/RecruiterApplications";
import MyApplications from "./pages/MyApplications";
import JobApplication from "./pages/JobApplication";
import ApplicationDetails from "./pages/ApplicationDetails";
import Notifications from "./pages/Notifications";
import CandidateDetails from "./pages/CandidateDetails";
import RecruiterInterviews from "./pages/RecruiterInterviews";
import EditJob from "./pages/EditJob";

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center">
      <h1 className="text-7xl font-bold text-indigo-600">404</h1>
      <h2 className="mt-4 text-2xl font-bold text-gray-900">
        Page Not Found
      </h2>
      <p className="mt-2 max-w-md text-sm text-gray-500">
        The page you're looking for doesn't exist or may have been moved.
      </p>
      <a
        href="/"
        className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
      >
        Back to Home
      </a>
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Job seeker */}
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/profile-setup" element={<ProfileSetup />} />
      <Route path="/profile" element={<Profile />} />

      {/* Jobs */}
      <Route path="/jobs" element={<Jobs />} />
      <Route path="/jobs/:id" element={<JobDetails />} />
      <Route path="/saved-jobs" element={<SavedJobs />} />

      {/* Resume */}
      <Route path="/resume-builder" element={<ResumeBuilder />} />
      <Route path="/resume-enhancer" element={<ResumeEnhancer />} />

      {/* Job seeker applications */}
      <Route path="/my-applications" element={<MyApplications />} />
      <Route path="/jobs/:id/apply" element={<JobApplication />} />
      <Route path="/applications/:id" element={<ApplicationDetails />} />

      {/* Recruiter */}
      <Route
        path="/recruiter-dashboard"
        element={<RecruiterDashboard />}
      />
      <Route path="/recruiter/jobs" element={<ManageJobs />} />
      <Route path="/recruiter/jobs/create" element={<CreateJob />} />
      <Route
        path="/recruiter/jobs/:jobId/edit"
        element={<EditJob />}
      />
      <Route
        path="/recruiter/jobs/:jobId/applications"
        element={<RecruiterApplications />}
      />
      <Route
        path="/recruiter/applications/:id"
        element={<CandidateDetails />}
      />
      <Route
        path="/recruiter/analytics"
        element={<RecruiterAnalytics />}
      />
      <Route
        path="/recruiter/settings"
        element={<RecruiterSettings />}
      />
      <Route
        path="/recruiter/interviews"
        element={<RecruiterInterviews />}
      />

      {/* Notifications */}
      <Route path="/notifications" element={<Notifications />} />

      {/* Unknown routes */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
