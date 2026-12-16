import API from "../api/axiosInstance";

export const careerRoadmapService = {
  getAllRoadmaps: async () => {
    const response = await API.get("/career-roadmaps/all");
    return response.data;
  },
  getRoadmapByCareerId: async (careerId) => {
    const response = await API.get(`/career-roadmaps/career/${careerId}`);
    return response.data;
  }
};
