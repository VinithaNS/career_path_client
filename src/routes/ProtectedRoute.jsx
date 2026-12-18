import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, requireProfile = false }) => {
  const { user, studentProfile, loading } = useAuth() || {};
  const location = useLocation();

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse" aria-busy="true">
        <div className="h-8 w-44 bg-slate-200 rounded-xl mb-6" />
        <div className="h-48 w-full bg-slate-200 rounded-3xl" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireProfile && user.role === "student" && !studentProfile) {
    return <Navigate to="/complete-profile" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
