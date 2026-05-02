import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

import LandingPage     from './pages/LandingPage';
import LoginPage       from './pages/LoginPage';
import RegisterPage    from './pages/RegisterPage';
import DashboardLayout from './components/dashboard/DashboardLayout';
import DashboardHome   from './pages/DashboardHome';
import JobsPage        from './pages/JobsPage';
import ResumePage      from './pages/ResumePage';
import CommunityPage   from './pages/CommunityPage';
import PricingPage     from './pages/PricingPage';
import ProfilePage     from './pages/ProfilePage';
import NotFoundPage    from './pages/NotFoundPage';

const Loader = () => (
  <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
    <div className="spinner" style={{ width: 36, height: 36 }} />
  </div>
);

const Private = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  return user ? children : <Navigate to="/login" replace />;
};

const Public = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  return user ? <Navigate to="/dashboard" replace /> : children;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/"         element={<Public><LandingPage /></Public>} />
    <Route path="/login"    element={<Public><LoginPage /></Public>} />
    <Route path="/register" element={<Public><RegisterPage /></Public>} />
    <Route path="/dashboard" element={<Private><DashboardLayout /></Private>}>
      <Route index                element={<DashboardHome />} />
      <Route path="jobs"          element={<JobsPage />} />
      <Route path="resume"        element={<ResumePage />} />
      <Route path="community"     element={<CommunityPage />} />
      <Route path="pricing"       element={<PricingPage />} />
      <Route path="profile"       element={<ProfilePage />} />
    </Route>
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#1a1a26', border: '1px solid rgba(255,255,255,.1)', color: '#f0f0f8', fontSize: 14 },
            success: { iconTheme: { primary: '#22d3a0', secondary: '#1a1a26' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#1a1a26' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
