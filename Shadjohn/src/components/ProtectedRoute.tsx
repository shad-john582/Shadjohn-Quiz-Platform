import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../context/Authcontext";
import type { userRole } from "../types/user";

import type { ReactNode } from "react";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRole: userRole | userRole[];
}

export const getDashboardPathForRole = (role: userRole): string => {
  if (role === "admin") return "/admin-dashboard";
  if (role === "teacher") return "/teacher-dashboard";
  return "/student-dashboard";
};

const ProtectedRoute = ({
  children,
  allowedRole,
}: ProtectedRouteProps) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    const redirectTarget = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(redirectTarget)}`}
        replace
      />
    );
  }

  const allowedRoles = Array.isArray(allowedRole) ? allowedRole : [allowedRole];

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
