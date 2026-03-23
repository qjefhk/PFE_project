import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// usage: <ProtectedRoute roles={["recruteur"]}><MyComponent/></ProtectedRoute>
export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Chargement...</div>;
  }

  // If no user → redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If roles are specified and user doesn't have any of them → redirect to home
  if (roles && roles.length > 0 && !roles.includes(user.type)) {
    return <Navigate to="/" replace />;
  }

  // Otherwise → allow access
  return <>{children}</>;
}

