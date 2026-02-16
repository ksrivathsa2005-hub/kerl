import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './src/context/ThemeContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './src/components/Navbar';
import LandingPage from './src/pages/Home/LandingPage';
import Login from './src/pages/Auth/Login';
import RecruiterRegister from './src/pages/Auth/RecruiterRegister';
import ApplicantRegister from './src/pages/Auth/ApplicantRegister';
import AdminLayout from './src/pages/Admin/AdminLayout';
import AdminDashboard from './src/pages/Admin/Dashboard';
import AdminRecruiters from './src/pages/Admin/Recruiters';
import AdminApplicants from './src/pages/Admin/Applicants';
import AdminJobPostings from './src/pages/Admin/JobPostings';
import AdminVerifications from './src/pages/Admin/Verifications';
import AdminSettings from './src/pages/Admin/Settings';
import AdminSupport from './src/pages/Admin/Support';
import MockSessions from './src/pages/Admin/MockSessions';
import MockSessionDetail from './src/pages/Admin/MockSessionDetail';
import QuizManager from './src/pages/Admin/QuizManager';
import RecruiterDashboard from './src/pages/Recruiter/Dashboard';
import JobApplicants from './src/pages/Recruiter/JobApplicants';
import ApplicantDashboard from './src/pages/Applicant/Dashboard';
import JobSearch from './src/pages/Applicant/JobSearch';
import JobDetail from './src/pages/Applicant/JobDetail';
import RecruiterProfile from './src/pages/Recruiter/Profile';
import ApplicantProfile from './src/pages/Applicant/ApplicantProfile';
import TopicSelection from './src/pages/Applicant/MockInterview/TopicSelection';
import QuizPage from './src/pages/Applicant/MockInterview/QuizPage';
import VideoInterview from './src/pages/Applicant/MockInterview/VideoInterview';
import SessionResults from './src/pages/Applicant/MockInterview/SessionResults';
import MyMockSessions from './src/pages/Applicant/MockInterview/MyMockSessions';
import MockResults from './src/pages/Applicant/MockInterview/MockResults';

const ProtectedRoute = ({ children, role }: { children: React.ReactNode, role: string }) => {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');

  if (!token) return <Navigate to="/login" />;
  if (role && userRole !== role) return <Navigate to="/" />;

  return <>{children}</>;
};

const AuthRequired = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" />;
  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <Router>
        <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-white transition-colors">
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
            aria-label="Notifications"
          />
          <Routes>
            {/* Admin Routes - No Navbar, has its own layout */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="Admin">
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="recruiters" element={<AdminRecruiters />} />
              <Route path="applicants" element={<AdminApplicants />} />
              <Route path="jobs" element={<AdminJobPostings />} />
              <Route path="verifications" element={<AdminVerifications />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="support" element={<AdminSupport />} />
              <Route path="mock-sessions" element={<MockSessions />} />
              <Route path="mock-sessions/:id" element={<MockSessionDetail />} />
              <Route path="quiz-manager" element={<QuizManager />} />
            </Route>

            {/* All other routes get Navbar */}
            <Route path="*" element={
              <>
                <Navbar />
                <div>
                  <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register-recruiter" element={<RecruiterRegister />} />
                    <Route path="/register-applicant" element={<ApplicantRegister />} />

                    {/* Recruiter Routes */}
                    <Route path="/recruiter" element={<Navigate to="/recruiter/dashboard" replace />} />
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
                      path="/applicant/profile"
                      element={
                        <ProtectedRoute role="Applicant">
                          <ApplicantProfile />
                        </ProtectedRoute>
                      }
                    />

                    {/* Mock Interview Routes */}
                    <Route
                      path="/applicant/mock"
                      element={
                        <ProtectedRoute role="Applicant">
                          <TopicSelection />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/applicant/mock/results"
                      element={
                        <ProtectedRoute role="Applicant">
                          <MockResults />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/applicant/mock/quiz/:quizId"
                      element={
                        <ProtectedRoute role="Applicant">
                          <QuizPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/applicant/mock/video/:sessionId"
                      element={
                        <ProtectedRoute role="Applicant">
                          <VideoInterview />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/applicant/mock/session/:sessionId"
                      element={
                        <ProtectedRoute role="Applicant">
                          <SessionResults />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/applicant/mock/sessions"
                      element={
                        <ProtectedRoute role="Applicant">
                          <MyMockSessions />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/applicant/*"
                      element={
                        <ProtectedRoute role="Applicant">
                          <ApplicantDashboard />
                        </ProtectedRoute>
                      }
                    />

                    {/* Job routes - require auth */}
                    <Route path="/jobs" element={<AuthRequired><JobSearch /></AuthRequired>} />
                    <Route path="/jobs/:id" element={<AuthRequired><JobDetail /></AuthRequired>} />
                  </Routes>
                </div>
              </>
            } />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
};

export default App;
