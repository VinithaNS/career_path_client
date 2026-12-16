import API from "../api/axiosInstance";

export const getAllAssessments = async () => {
  const response = await API.get("/assessments/all");
  return response.data;
};

export const getActiveAssessments = async () => {
  const response = await API.get("/assessments/active");
  return response.data;
};

export const getAssessmentById = async (id) => {
  const response = await API.get(`/assessments/${id}`);
  return response.data;
};

export const assessmentService = {
  getAllAssessments,
  getActiveAssessments,
  getAssessmentById
};

export default assessmentService;
