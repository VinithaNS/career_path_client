import API from "../api/axiosInstance";

export const createAssessmentResult = async (resultData) => {
  const payload =
    typeof resultData === "string" ? { attemptId: resultData } : resultData;
  const response = await API.post("/assessment-results/create", payload);
  return response.data;
};

export const getAssessmentResultById = async (id) => {
  const response = await API.get(`/assessment-results/${id}`);
  return response.data;
};

export const getResultById = async (id) => {
  const response = await API.get(`/assessment-results/${id}`);
  return response.data;
};

export const assessmentResultService = {
  createAssessmentResult,
  getAssessmentResultById,
  getResultById
};

export default assessmentResultService;
