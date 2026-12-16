import API from "../api/axiosInstance";

export const getAdminDashboard = async () => {
  const res = await API.get("/dashboard/admin", { cache: false });
  return res.data;
};

export const getStudentDashboard = async () => {
  const res = await API.get("/dashboard/student", { cache: false });
  return res.data;
};

export const getParentDashboard = async () => {
  const res = await API.get("/dashboard/parent", { cache: false });
  return res.data;
};

export const getTeacherDashboard = async () => {
  const res = await API.get("/dashboard/teacher", { cache: false });
  return res.data;
};

export const getCounselorDashboard = async () => {
  const res = await API.get("/dashboard/counselor", { cache: false });
  return res.data;
};

export const createDashboardTask = async (payload) => {
  const res = await API.post("/dashboard/tasks", payload);
  return res.data;
};

export const toggleDashboardTask = async (taskId) => {
  const res = await API.patch(`/dashboard/tasks/${taskId}/toggle`);
  return res.data;
};

export const createCounselingSession = async (payload) => {
  const res = await API.post("/dashboard/sessions", payload);
  return res.data;
};
