import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthProvider } from './contexts/AdminAuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { AdminLayout } from './layouts/AdminLayout';

// Pages
import { Login } from './pages/Login';
import { AccessDenied } from './pages/AccessDenied';
import { Overview } from './pages/Overview';
import { UserManagement } from './pages/UserManagement';
import { LoginAnalytics } from './pages/LoginAnalytics';
import { ResumeManagement } from './pages/ResumeManagement';
import { ResumeScreening } from './pages/ResumeScreening';
import { AIInterviewManagement } from './pages/AIInterviewManagement';
import { QuestionGeneratorManagement } from './pages/QuestionGeneratorManagement';
import { AIUsageMonitoring } from './pages/AIUsageMonitoring';
import { PaymentsTransactions } from './pages/PaymentsTransactions';
import { AnalyticsReports } from './pages/AnalyticsReports';
import { SupportFeedback } from './pages/SupportFeedback';
import { AuditLogsSecurity } from './pages/AuditLogsSecurity';
import { AdminRoleManagement } from './pages/AdminRoleManagement';
import { SystemSettings } from './pages/SystemSettings';

export function App() {
  return (
    <ThemeProvider>
      <AdminAuthProvider>
        <Router>
          <Routes>
            {/* Public Entry Gate */}
            <Route path="/login" element={<Login />} />
            <Route path="/access-denied" element={<AccessDenied />} />

            {/* Protected Mission Control Layout */}
            <Route element={<AdminLayout />}>
              <Route path="/" element={<Overview />} />
              <Route path="/users" element={<UserManagement />} />
              <Route path="/login-analytics" element={<LoginAnalytics />} />
              <Route path="/resumes" element={<ResumeManagement />} />
              <Route path="/screenings" element={<ResumeScreening />} />
              <Route path="/interviews" element={<AIInterviewManagement />} />
              <Route path="/question-generator" element={<QuestionGeneratorManagement />} />
              <Route path="/ai-monitoring" element={<AIUsageMonitoring />} />
              <Route path="/payments" element={<PaymentsTransactions />} />
              <Route path="/analytics" element={<AnalyticsReports />} />
              <Route path="/support" element={<SupportFeedback />} />
              <Route path="/audit-logs" element={<AuditLogsSecurity />} />
              <Route path="/roles" element={<AdminRoleManagement />} />
              <Route path="/settings" element={<SystemSettings />} />
            </Route>

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AdminAuthProvider>
    </ThemeProvider>
  );
}

export default App;
