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
  const response = await API.get("/students/me");
  return response.data;
};

export const updateUserProfile = async (profileData) => {
  const response = await API.put("/students/update", profileData);
  return response.data;
};

// Add this method to satisfy MyProfile.jsx
export const uploadAvatar = async (formData) => {
  const response = await API.post("/students/upload-avatar", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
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
