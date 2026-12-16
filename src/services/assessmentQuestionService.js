import API from "../api/axiosInstance";

export const getQuestionsByAssessment = async (assessmentId) => {
  const response = await API.get(
    `/assessment-questions/assessment/${assessmentId}`
  );
  return response.data;
};

export const assessmentQuestionService = {
  getQuestionsByAssessment
};

export default assessmentQuestionService;
