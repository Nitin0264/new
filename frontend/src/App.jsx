
import { Routes, Route } from "react-router-dom";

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

function App() {
  return (
    <Routes>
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
      <Route path="/recruiter/jobs/create" element={<CreateJob />} />
      <Route path="/recruiter/jobs" element={<ManageJobs />} />
      <Route
        path="/recruiter/jobs/:jobId/applications"
        element={<RecruiterApplications />}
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
        path="/recruiter/applications/:id"
        element={<CandidateDetails />}
      />
      <Route
        path="/recruiter/interviews"
        element={<RecruiterInterviews />}
      />

      <Route path="/notifications" element={<Notifications />} />

      <Route
        path="/recruiter/jobs/:jobId/edit"
        element={<EditJob />}
      />
    </Routes>
  );
}

export default App;
