import api from "./api";

export const createStudentProfile = async (data) => {
  const response = await api.post("/students/create", data);
  return response.data;
};

export const getMyStudentProfile = async () => {
  const response = await api.get("/students/me", { cache: false });
  return response.data;
};

export const updateStudentProfile = async (id, data) => {
  try {
    const response = await api.put(`/students/update/${id}`, data);
    return response.data;
  } catch (err) {
    if (err?.response?.status === 404) {
      const fallback = await api.put(`/students/${id}`, data);
      return fallback.data;
    }
    throw err;
  }
};
