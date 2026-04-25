/**
 * ProtectedRoute Component
 * 
 * Wraps routes that require authentication.
 * Redirects to login if no valid token is found.
 */

import { Navigate } from 'react-router-dom';
import { isAuthenticated } from '../api';

export default function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
