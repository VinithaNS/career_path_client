import API from "../api/axiosInstance";

// 1. Define named functions directly
export const getLatestByStudent = async (studentId) => {
  const response = await API.get(
    `/ai-recommendations/student/${studentId}/latest`
  );
  return response.data;
};

export const getLatestRecommendation = async (studentId) => {
  const response = await API.get(
    `/ai-recommendations/student/${studentId}/latest`
  );
  return response.data;
};

export const getStudentRecommendations = async (studentId) => {
  const response = await API.get(`/ai-recommendations/student/${studentId}`);
  return response.data;
};

export const createRecommendation = async (data) => {
  const response = await API.post("/ai-recommendations/create", data);
  return response.data;
};

// 2. Default object export (optional fallback)
export const aiRecommendationService = {
  getLatestByStudent,
  getLatestRecommendation,
  getStudentRecommendations,
  createRecommendation
};

export default aiRecommendationService;
