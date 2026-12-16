import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { getDashboardPathForRole } from "../utils/roleRedirect";

const RoleRoute = ({ allowedRoles = [], children }) => {
  const { user, loading } = useAuth() || {};

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 animate-pulse" aria-busy="true">
        <div className="h-10 w-56 bg-slate-200 rounded-xl mb-6" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
          <div className="h-24 bg-slate-200 rounded-2xl" />
          <div className="h-24 bg-slate-200 rounded-2xl" />
          <div className="h-24 bg-slate-200 rounded-2xl" />
          <div className="h-24 bg-slate-200 rounded-2xl" />
        </div>
        <div className="h-64 bg-slate-200 rounded-3xl" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  return children;
};

export default RoleRoute;
