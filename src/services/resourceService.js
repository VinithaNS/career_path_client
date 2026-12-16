import API from "../api/axiosInstance";

export const getAllResources = async () => {
  const response = await API.get("/resources/all");
  return response.data;
};

// Add this method to satisfy Resources.jsx
export const getActiveResources = async () => {
  const response = await API.get("/resources/active");
  return response.data;
};

export const getResourceById = async (id) => {
  const response = await API.get(`/resources/${id}`);
  return response.data;
};

export const resourceService = {
  getAllResources,
  getActiveResources,
  getResourceById
};

export default resourceService;
