import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from './lib/queryClient.js'
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx'
import { ThemeProvider } from './contexts/ThemeContext.jsx'
import { CreditProvider } from './contexts/CreditContext.jsx'
import { SidebarProvider } from './contexts/SidebarContext.jsx'
import AppLayout from './components/AppLayout.jsx'
import Login from './components/Login.jsx'
import Register from './components/Register.jsx'
import ResetPassword from './components/ResetPassword.jsx'
import Onboarding from './components/Onboarding.jsx'
import LandingPage from './components/LandingPage.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import MaintenanceScreen from './components/MaintenanceScreen.jsx'
import AccountAlreadyActive from './components/AccountAlreadyActive.jsx'
import PageLoadingSkeleton from './components/PageLoadingSkeleton.jsx'
import { subscribeToSystemSettings, fetchPublicSystemSettings } from './services/systemSettingsService.js'
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs'
import pdfWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import { registerPdfJs } from './utils/resumeValidator.js'
import './index.css'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl
registerPdfJs(pdfjsLib)

// Protected Route Component (Requires auth and completed onboarding)
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) {
    return <PageLoadingSkeleton variant="workspace" />;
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
    return <PageLoadingSkeleton variant="onboarding" />;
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
  const { isAuthenticated, isLoading, authEvent } = useAuth();
  if (isLoading) {
    return <PageLoadingSkeleton variant="auth" />;
  }
  if (authEvent === 'PASSWORD_RECOVERY') {
    return <Navigate to="/reset-password" replace />;
  }
  return isAuthenticated ? <Navigate to="/" replace /> : children;
};

// Home Route Component: renders LandingPage for guests, AppLayout for authenticated users with completed onboarding
const HomeRoute = () => {
  const { isAuthenticated, isLoading, user, authEvent } = useAuth();
  if (isLoading) {
    return <PageLoadingSkeleton variant="workspace" />;
  }

  if (authEvent === 'PASSWORD_RECOVERY') {
    return <Navigate to="/reset-password" replace />;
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
import AboutPage from './components/pages/AboutPage.jsx'
import FAQPage from './components/pages/FAQPage.jsx'
import PrivacyPolicyPage from './components/pages/PrivacyPolicyPage.jsx'
import TermsOfServicePage from './components/pages/TermsOfServicePage.jsx'
import RefundPolicyPage from './components/pages/RefundPolicyPage.jsx'

// Direct Demo Access Route (instantly authenticates as demo guest without credentials)
const DemoRoute = () => {
  const { loginAsDemo, isAuthenticated } = useAuth();
  React.useEffect(() => {
    loginAsDemo();
  }, [loginAsDemo]);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <PageLoadingSkeleton variant="workspace" />;
};

// Main App component with routing & live admin system-settings enforcement
const App = () => {
  const { blockedSessionInfo, retryBlockedLogin, clearBlockedSession } = useAuth();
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

  if (blockedSessionInfo) {
    return (
      <Router>
        <AccountAlreadyActive
          activeSession={blockedSessionInfo.activeSession}
          email={blockedSessionInfo.email}
          onTryAgain={retryBlockedLogin}
          onBackToLogin={clearBlockedSession}
        />
      </Router>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage defaultSection="about" />} />
        <Route path="/mission" element={<AboutPage defaultSection="mission" />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsOfServicePage />} />
        <Route path="/refund-policy" element={<RefundPolicyPage />} />
        <Route path="/demo" element={<DemoRoute />} />
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/reset-password" element={<ResetPassword />} />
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
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ThemeProvider>
            <CreditProvider>
              <SidebarProvider>
                <App />
              </SidebarProvider>
            </CreditProvider>
          </ThemeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  </React.StrictMode>,
)
