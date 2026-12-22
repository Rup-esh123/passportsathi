import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Public Pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import HowItWorks from './pages/public/HowItWorks';
import FAQ from './pages/public/FAQ';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import TrackApplication from './pages/public/TrackApplication';

// Applicant Pages
import ApplicantDashboard from './pages/applicant/ApplicantDashboard';
import ApplicationForm from './pages/applicant/ApplicationForm';
import DocumentUpload from './pages/applicant/DocumentUpload';
import AppointmentBooking from './pages/applicant/AppointmentBooking';

// Officer Pages
import OfficerDashboard from './pages/officer/OfficerDashboard';
import ApplicationsQueue from './pages/officer/ApplicationsQueue';
import ApplicationReview from './pages/officer/ApplicationReview';
import OfficerAppointments from './pages/officer/OfficerAppointments';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import OfficerManagement from './pages/admin/OfficerManagement';
import AdminApplications from './pages/admin/AdminApplications';

// Shared Authenticated Pages
import Profile from './pages/shared/Profile';
import Settings from './pages/shared/Settings';
import NotificationsPage from './pages/shared/NotificationsPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-background text-foreground font-sans antialiased selection:bg-secondary selection:text-white">
          <Navbar />
          
          <main className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/track" element={<TrackApplication />} />

              {/* Applicant Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['applicant']}>
                    <ApplicantDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/application/new"
                element={
                  <ProtectedRoute allowedRoles={['applicant']}>
                    <ApplicationForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/documents"
                element={
                  <ProtectedRoute allowedRoles={['applicant']}>
                    <DocumentUpload />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/appointments"
                element={
                  <ProtectedRoute allowedRoles={['applicant']}>
                    <AppointmentBooking />
                  </ProtectedRoute>
                }
              />

              {/* Reference Compatibility Aliases */}
              <Route path="/applicant/dashboard" element={<Navigate to="/dashboard" replace />} />
              <Route path="/applicant/application/new" element={<Navigate to="/application/new" replace />} />
              <Route path="/applicant/documents" element={<Navigate to="/documents" replace />} />
              <Route path="/applicant/appointments" element={<Navigate to="/appointments" replace />} />
              <Route path="/applicant/track" element={<Navigate to="/track" replace />} />
              <Route path="/applicant/profile" element={<Navigate to="/profile" replace />} />
              <Route path="/applicant/notifications" element={<Navigate to="/notifications" replace />} />

              {/* Officer Protected Routes */}
              <Route
                path="/officer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['officer', 'admin']}>
                    <OfficerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/officer/applications"
                element={
                  <ProtectedRoute allowedRoles={['officer', 'admin']}>
                    <ApplicationsQueue />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/officer/applications/:id"
                element={
                  <ProtectedRoute allowedRoles={['officer', 'admin']}>
                    <ApplicationReview />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/officer/appointments"
                element={
                  <ProtectedRoute allowedRoles={['officer', 'admin']}>
                    <OfficerAppointments />
                  </ProtectedRoute>
                }
              />

              {/* Admin Protected Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <UserManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/officers"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <OfficerManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/applications"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminApplications />
                  </ProtectedRoute>
                }
              />

              {/* Shared Authenticated Routes */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute allowedRoles={['applicant', 'officer', 'admin']}>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute allowedRoles={['applicant', 'officer', 'admin']}>
                    <Settings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute allowedRoles={['applicant', 'officer', 'admin']}>
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />

              {/* Fallback Catch-All */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
