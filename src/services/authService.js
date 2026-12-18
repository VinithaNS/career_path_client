import API from "../api/axiosInstance";

export const login = async (credentials) => {
  const response = await API.post("/auth/login", credentials);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await API.post("/auth/login", credentials);
  return response.data;
};

export const register = async (userData) => {
  const response = await API.post("/auth/register", userData);
  return response.data;
};

export const registerUser = async (userData) => {
  const response = await API.post("/auth/register", userData);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await API.get("/students/me", { cache: false });
  return response.data;
};

export const updateUserProfile = async (profileData) => {
  const response = await API.put("/students/update", profileData);
  return response.data;
};

export const uploadAvatar = async (fileOrFormData) => {
  let payload = fileOrFormData;
  if (!(fileOrFormData instanceof FormData)) {
    payload = new FormData();
    payload.append("avatar", fileOrFormData);
  }
  const response = await API.post("/students/upload-avatar", payload);
  return response.data;
};

export const authService = {
  login,
  loginUser,
  register,
  registerUser,
  getCurrentUser,
  updateUserProfile,
  uploadAvatar
};

export default authService;
