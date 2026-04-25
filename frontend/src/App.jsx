/**
 * App Component — Root of the React Application
 * 
 * Handles routing and authentication state.
 */

import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { isAuthenticated } from './api';

// Pages
import SignupPage from './pages/SignupPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import HistoryPage from './pages/HistoryPage';

// Components
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  // Track auth state to trigger re-renders on login/logout
  const [authState, setAuthState] = useState(isAuthenticated());

  const handleAuth = () => setAuthState(true);
  const handleLogout = () => setAuthState(false);

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/signup"
          element={
            authState ? <Navigate to="/dashboard" replace /> : <SignupPage onAuth={handleAuth} />
          }
        />
        <Route
          path="/login"
          element={
            authState ? <Navigate to="/dashboard" replace /> : <LoginPage onAuth={handleAuth} />
          }
        />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <HistoryPage onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        {/* Default Redirect */}
        <Route
          path="*"
          element={<Navigate to={authState ? '/dashboard' : '/login'} replace />}
        />
      </Routes>
    </Router>
  );
}
