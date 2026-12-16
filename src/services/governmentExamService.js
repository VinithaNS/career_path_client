import API from "../api/axiosInstance";

export const getAllExams = async () => {
  const response = await API.get("/government-exams/all");
  return response.data;
};

export const getActiveGovernmentExams = async () => {
  const response = await API.get("/government-exams/active");
  return response.data;
};

export const searchExams = async (query) => {
  const response = await API.get(
    `/government-exams/search?search=${encodeURIComponent(query)}`
  );
  return response.data;
};

export const searchGovernmentExams = async (query) => {
  const response = await API.get(
    `/government-exams/search?search=${encodeURIComponent(query)}`
  );
  return response.data;
};

export const getExamById = async (id) => {
  const response = await API.get(`/government-exams/${id}`);
  return response.data;
};

// Add this method to satisfy ExamDetails.jsx
export const getGovernmentExamById = async (id) => {
  const response = await API.get(`/government-exams/${id}`);
  return response.data;
};

export const governmentExamService = {
  getAllExams,
  getActiveGovernmentExams,
  searchExams,
  searchGovernmentExams,
  getExamById,
  getGovernmentExamById
};

export default governmentExamService;
