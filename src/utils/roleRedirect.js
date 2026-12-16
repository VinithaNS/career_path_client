export const ROLE_DASHBOARD_PATHS = {
  admin: "/admin-dashboard",
  student: "/student-dashboard",
  parent: "/parent-dashboard",
  teacher: "/teacher-dashboard",
  counselor: "/counselor-dashboard"
};

export const getDashboardPathForRole = (role) => {
  return ROLE_DASHBOARD_PATHS[String(role || "").toLowerCase()] || "/";
};
