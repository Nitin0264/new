
import { Routes, Route, Link } from "react-router-dom";

// Public pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Job seeker pages
import ProfileSetup from "./pages/ProfileSetup";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import SavedJobs from "./pages/SavedJobs";
import Dashboard from "./pages/Dashboard";
import ResumeBuilder from "./pages/ResumeBuilder";
import ResumeEnhancer from "./pages/ResumeEnhancer";
import Profile from "./pages/Profile";
import MyApplications from "./pages/MyApplications";
import JobApplication from "./pages/JobApplication";
import ApplicationDetails from "./pages/ApplicationDetails";

// Recruiter pages
import RecruiterDashboard from "./pages/RecruiterDashboard";
import CreateJob from "./pages/CreateJob";
import ManageJobs from "./pages/ManageJobs";
import RecruiterAnalytics from "./pages/RecruiterAnalytics";
import RecruiterSettings from "./pages/RecruiterSettings";
import RecruiterApplications from "./pages/RecruiterApplications";
import CandidateDetails from "./pages/CandidateDetails";
import RecruiterInterviews from "./pages/RecruiterInterviews";
import EditJob from "./pages/EditJob";

// Shared pages
import Notifications from "./pages/Notifications";

// Protected route
import ProtectedRoute from "./components/profile/ProtectedRoute";

// User roles
const jobSeekerRoles = ["job_seeker"];
const recruiterRoles = ["recruiter", "admin"];
const allRoles = ["job_seeker", "recruiter", "admin"];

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

      <Link
        to="/"
        className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
      >
        Back to Home
      </Link>
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* ================= PUBLIC ROUTES ================= */}

      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ================= PUBLIC JOB ROUTES ================= */}

      <Route path="/jobs" element={<Jobs />} />

      {/* Keep the more specific application route before job details */}
      <Route
        path="/jobs/:id/apply"
        element={
          <ProtectedRoute allowedRoles={jobSeekerRoles}>
            <JobApplication />
          </ProtectedRoute>
        }
      />

      <Route path="/jobs/:id" element={<JobDetails />} />

      {/* ================= JOB SEEKER ROUTES ================= */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowedRoles={jobSeekerRoles}>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile-setup"
        element={
          <ProtectedRoute allowedRoles={jobSeekerRoles}>
            <ProfileSetup />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute allowedRoles={allRoles}>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/saved-jobs"
        element={
          <ProtectedRoute allowedRoles={jobSeekerRoles}>
            <SavedJobs />
          </ProtectedRoute>
        }
      />

      {/* ================= RESUME ROUTES ================= */}

      <Route
        path="/resume-builder"
        element={
          <ProtectedRoute allowedRoles={jobSeekerRoles}>
            <ResumeBuilder />
          </ProtectedRoute>
        }
      />

      <Route
        path="/resume-enhancer"
        element={
          <ProtectedRoute allowedRoles={jobSeekerRoles}>
            <ResumeEnhancer />
          </ProtectedRoute>
        }
      />

      {/* ================= APPLICATION ROUTES ================= */}

      <Route
        path="/my-applications"
        element={
          <ProtectedRoute allowedRoles={jobSeekerRoles}>
            <MyApplications />
          </ProtectedRoute>
        }
      />

      <Route
        path="/applications/:id"
        element={
          <ProtectedRoute allowedRoles={jobSeekerRoles}>
            <ApplicationDetails />
          </ProtectedRoute>
        }
      />

      {/* ================= RECRUITER ROUTES ================= */}

      <Route
        path="/recruiter-dashboard"
        element={
          <ProtectedRoute allowedRoles={recruiterRoles}>
            <RecruiterDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/recruiter/jobs"
        element={
          <ProtectedRoute allowedRoles={recruiterRoles}>
            <ManageJobs />
          </ProtectedRoute>
        }
      />

      <Route
        path="/recruiter/jobs/create"
        element={
          <ProtectedRoute allowedRoles={recruiterRoles}>
            <CreateJob />
          </ProtectedRoute>
        }
      />

      <Route
        path="/recruiter/jobs/:jobId/edit"
        element={
          <ProtectedRoute allowedRoles={recruiterRoles}>
            <EditJob />
          </ProtectedRoute>
        }
      />

      <Route
        path="/recruiter/jobs/:jobId/applications"
        element={
          <ProtectedRoute allowedRoles={recruiterRoles}>
            <RecruiterApplications />
          </ProtectedRoute>
        }
      />

      <Route
        path="/recruiter/applications/:id"
        element={
          <ProtectedRoute allowedRoles={recruiterRoles}>
            <CandidateDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/recruiter/analytics"
        element={
          <ProtectedRoute allowedRoles={recruiterRoles}>
            <RecruiterAnalytics />
          </ProtectedRoute>
        }
      />

      <Route
        path="/recruiter/settings"
        element={
          <ProtectedRoute allowedRoles={recruiterRoles}>
            <RecruiterSettings />
          </ProtectedRoute>
        }
      />

      <Route
        path="/recruiter/interviews"
        element={
          <ProtectedRoute allowedRoles={recruiterRoles}>
            <RecruiterInterviews />
          </ProtectedRoute>
        }
      />

      {/* ================= SHARED ROUTES ================= */}

      <Route
        path="/notifications"
        element={
          <ProtectedRoute allowedRoles={allRoles}>
            <Notifications />
          </ProtectedRoute>
        }
      />

      {/* ================= 404 ROUTE ================= */}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
