import API from "../api/axiosInstance";

export const startAssessment = async (assessmentId) => {
  const response = await API.post("/assessment-attempts/start", {
    assessmentId
  });
  return response.data;
};

export const submitAnswer = async (attemptId, questionId, selectedAnswer) => {
  const response = await API.post(`/assessment-attempts/answer/${attemptId}`, {
    questionId,
    selectedAnswer
  });
  return response.data;
};

export const completeAttempt = async (attemptId) => {
  const response = await API.post(`/assessment-attempts/complete/${attemptId}`);
  return response.data;
};

export const getAttemptById = async (attemptId) => {
  const response = await API.get(`/assessment-attempts/${attemptId}`);
  return response.data;
};

export const assessmentAttemptService = {
  startAssessment,
  submitAnswer,
  completeAttempt,
  getAttemptById
};

export default assessmentAttemptService;
