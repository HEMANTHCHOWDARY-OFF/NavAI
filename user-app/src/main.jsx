import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx'
import { ThemeProvider } from './contexts/ThemeContext.jsx'
import { CreditProvider } from './contexts/CreditContext.jsx'
import { SidebarProvider } from './contexts/SidebarContext.jsx'
import AppLayout from './components/AppLayout.jsx'
import Login from './components/Login.jsx'
import Register from './components/Register.jsx'
import Onboarding from './components/Onboarding.jsx'
import LandingPage from './components/LandingPage.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import MaintenanceScreen from './components/MaintenanceScreen.jsx'
import { subscribeToSystemSettings, fetchPublicSystemSettings } from './services/systemSettingsService.js'
import './index.css'

// Protected Route Component (Requires auth and completed onboarding)
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F7F8F3] flex items-center justify-center font-['Inter',sans-serif]">
        <div className="text-center">
          <div className="w-14 h-14 bg-[#D8E8DC] rounded-2xl border border-[#2F6B4F]/20 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="16" cy="16" r="2.5" fill="#E7B65A" />
            </svg>
          </div>
          <p className="text-[#17221B] font-medium text-xs tracking-tight">Initializing Workspace...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If user has not completed onboarding and has not skipped for this session, redirect to /onboarding
  const hasCompletedOnboarding = !!(user?.onboarding_completed ?? user?.onboardingCompleted);
  const hasSkippedOnboarding = sessionStorage.getItem('navai_skip_onboarding') === 'true';

  if (!hasCompletedOnboarding && !hasSkippedOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
};

// Onboarding Route Component (Only for authenticated users who haven't completed onboarding)
const OnboardingRoute = ({ children }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F7F8F3] flex items-center justify-center font-['Inter',sans-serif]">
        <div className="text-center">
          <div className="w-14 h-14 bg-[#D8E8DC] rounded-2xl border border-[#2F6B4F]/20 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="16" cy="16" r="2.5" fill="#E7B65A" />
            </svg>
          </div>
          <p className="text-[#17221B] font-medium text-xs tracking-tight">Loading NavAI...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If user already completed onboarding, take them to main app
  const hasCompletedOnboarding = !!(user?.onboarding_completed ?? user?.onboardingCompleted);
  if (hasCompletedOnboarding) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Public Route Component (redirects to / when already authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F7F8F3] flex items-center justify-center font-['Inter',sans-serif]">
        <div className="text-center">
          <div className="w-14 h-14 bg-[#D8E8DC] rounded-2xl border border-[#2F6B4F]/20 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="16" cy="16" r="2.5" fill="#E7B65A" />
            </svg>
          </div>
          <p className="text-[#17221B] font-medium text-xs tracking-tight">Loading NavAI...</p>
        </div>
      </div>
    );
  }
  return isAuthenticated ? <Navigate to="/" replace /> : children;
};

// Home Route Component: renders LandingPage for guests, AppLayout for authenticated users with completed onboarding
const HomeRoute = () => {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F7F8F3] flex items-center justify-center font-['Inter',sans-serif]">
        <div className="text-center">
          <div className="w-14 h-14 bg-[#D8E8DC] rounded-2xl border border-[#2F6B4F]/20 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.25" strokeLinejoin="round" />
              <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="16" cy="16" r="2.2" fill="#E7B65A" />
            </svg>
          </div>
          <p className="text-[#2F6B4F] font-mono font-medium text-xs">Loading NavAI...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LandingPage />;
  }

  const hasCompletedOnboarding = !!(user?.onboarding_completed ?? user?.onboardingCompleted);
  const hasSkippedOnboarding = sessionStorage.getItem('navai_skip_onboarding') === 'true';

  if (!hasCompletedOnboarding && !hasSkippedOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }

  return <AppLayout />;
};

import StandaloneResumeScreeningReportPage from './components/StandaloneResumeScreeningReportPage.jsx'
import StandaloneInterviewWorkspacePage from './components/StandaloneInterviewWorkspacePage.jsx'

// Direct Demo Access Route (instantly authenticates as demo guest without credentials)
const DemoRoute = () => {
  const { loginAsDemo, isAuthenticated } = useAuth();
  React.useEffect(() => {
    loginAsDemo();
  }, [loginAsDemo]);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-[#F7F8F3] flex items-center justify-center font-['Inter',sans-serif]">
      <div className="text-center">
        <div className="w-14 h-14 bg-[#D8E8DC] rounded-2xl border border-[#2F6B4F]/20 flex items-center justify-center mx-auto mb-4 animate-pulse">
          <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="16" cy="16" r="2.5" fill="#E7B65A" />
          </svg>
        </div>
        <p className="text-[#17221B] font-medium text-xs tracking-tight">Initializing Demo Workspace...</p>
      </div>
    </div>
  );
};

// Main App component with routing & live admin system-settings enforcement
const App = () => {
  const [maintenanceMode, setMaintenanceMode] = React.useState({
    enabled: false,
    notice: 'NavAI is briefly undergoing scheduled database optimization.',
  });

  React.useEffect(() => {
    const unsubscribe = subscribeToSystemSettings((settings) => {
      if (settings?.maintenanceMode) {
        setMaintenanceMode(settings.maintenanceMode);
      }
    });
    return unsubscribe;
  }, []);

  if (maintenanceMode.enabled) {
    return (
      <MaintenanceScreen
        notice={maintenanceMode.notice}
        onRetry={async () => {
          const latest = await fetchPublicSystemSettings();
          if (latest?.maintenanceMode) {
            setMaintenanceMode(latest.maintenanceMode);
          }
        }}
      />
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/demo" element={<DemoRoute />} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/onboarding" element={
          <OnboardingRoute>
            <Onboarding />
          </OnboardingRoute>
        } />
        <Route path="/app" element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        } />
        <Route path="/resume-screener/report/:reportId" element={
          <ProtectedRoute>
            <StandaloneResumeScreeningReportPage />
          </ProtectedRoute>
        } />
        <Route path="/interview/session" element={
          <ProtectedRoute>
            <StandaloneInterviewWorkspacePage />
          </ProtectedRoute>
        } />
        <Route path="/ai-interview/session" element={
          <ProtectedRoute>
            <StandaloneInterviewWorkspacePage />
          </ProtectedRoute>
        } />
        <Route path="/" element={<HomeRoute />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

// Guard against external DOM mutations (e.g., browser extensions, translators)
// causing React 18 commit-phase removeChild/insertBefore NotFoundError crashes.
if (typeof Node === 'function' && Node.prototype) {
  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function (child) {
    if (child && child.parentNode !== this) {
      return child;
    }
    return originalRemoveChild.apply(this, arguments);
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function (newNode, referenceNode) {
    if (referenceNode && referenceNode.parentNode !== this) {
      return newNode;
    }
    return originalInsertBefore.apply(this, arguments);
  };
}

const rootEl = document.getElementById('root');
if (!window.__NAVAI_REACT_ROOT__) {
  rootEl.innerHTML = '';
  window.__NAVAI_REACT_ROOT__ = ReactDOM.createRoot(rootEl);
}

window.__NAVAI_REACT_ROOT__.render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <ThemeProvider>
          <CreditProvider>
            <SidebarProvider>
              <App />
            </SidebarProvider>
          </CreditProvider>
        </ThemeProvider>
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>,
)
