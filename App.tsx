import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './src/context/ThemeContext';
import Navbar from './src/components/Navbar';
import LandingPage from './src/pages/Home/LandingPage';
import Login from './src/pages/Auth/Login';
import RecruiterRegister from './src/pages/Auth/RecruiterRegister';
import ApplicantRegister from './src/pages/Auth/ApplicantRegister';
import AdminDashboard from './src/pages/Admin/Dashboard';
import RecruiterDashboard from './src/pages/Recruiter/Dashboard';
import JobApplicants from './src/pages/Recruiter/JobApplicants';
import ApplicantDashboard from './src/pages/Applicant/Dashboard';
import JobSearch from './src/pages/Applicant/JobSearch';
import JobDetail from './src/pages/Applicant/JobDetail';
import RecruiterProfile from './src/pages/Recruiter/Profile';
import ApplicantProfile from './src/pages/Applicant/ApplicantProfile';

const ProtectedRoute = ({ children, role }: { children: React.ReactNode, role: string }) => {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');

  if (!token) return <Navigate to="/login" />;
  if (role && userRole !== role) return <Navigate to="/" />;

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <Router>
        <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-white transition-colors">
          <Navbar />
          <div>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register-recruiter" element={<RecruiterRegister />} />
              <Route path="/register-applicant" element={<ApplicantRegister />} />

              {/* Admin Routes */}
              <Route
                path="/admin/*"
                element={
                  <ProtectedRoute role="Admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Recruiter Routes */}
              <Route
                path="/recruiter/dashboard"
                element={
                  <ProtectedRoute role="Recruiter">
                    <RecruiterDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/recruiter/job-applicants/:jobId"
                element={
                  <ProtectedRoute role="Recruiter">
                    <JobApplicants />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/recruiter/profile"
                element={
                  <ProtectedRoute role="Recruiter">
                    <RecruiterProfile />
                  </ProtectedRoute>
                }
              />

              {/* Applicant Routes */}
              <Route
                path="/applicant/*"
                element={
                  <ProtectedRoute role="Applicant">
                    <ApplicantDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/applicant/profile"
                element={
                  <ProtectedRoute role="Applicant">
                    <ApplicantProfile />
                  </ProtectedRoute>
                }
              />
              <Route path="/jobs" element={<JobSearch />} />
              <Route path="/jobs/:id" element={<JobDetail />} />
            </Routes>
          </div>
        </div>
      </Router>
    </ThemeProvider>
  );
};

export default App;
