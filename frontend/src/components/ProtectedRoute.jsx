import { Navigate } from 'react-router-dom';
import { authUtils } from '../utils/auth';

export default function ProtectedRoute({ children }) {
  if (!authUtils.isAuthenticated()) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

