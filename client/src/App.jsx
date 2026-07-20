import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import ResumePage from './pages/ResumePage';
import NewApplicationPage from './pages/NewApplicationPage';
import ApplicationDetailPage from './pages/ApplicationDetailPage';
import InterviewPage from './pages/InterviewPage';
import KanbanPage from './pages/KanbanPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public authentication routes */}
            <Route path="/login"  element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Protected application layout routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <DashboardPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/resume"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ResumePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/applications"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <KanbanPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/applications/new"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <NewApplicationPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/applications/:id"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ApplicationDetailPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/interview/:applicationId"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <InterviewPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Navigation fallbacks */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
