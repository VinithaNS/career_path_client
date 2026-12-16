import API from "../api/axiosInstance";

export const getAllCareers = async () => {
  const response = await API.get("/careers/all");
  return response.data;
};

export const searchCareers = async (query = "") => {
  const response = await API.get(
    `/careers/search?search=${encodeURIComponent(query)}`
  );
  return response.data;
};

export const getCareerById = async (idOrName) => {
  // If it's a string name like "Doctor", search it first to get its real MongoDB _id
  if (idOrName.length !== 24) {
    const res = await API.get(
      `/careers/search?search=${encodeURIComponent(idOrName)}`
    );
    const list = res.data?.data || res.data || [];
    const match =
      list.find((c) => c.careerName.toLowerCase() === idOrName.toLowerCase()) ||
      list[0];
    if (match) {
      return match;
    }
  }
  const response = await API.get(`/careers/${idOrName}`);
  return response.data;
};

export const getRoadmapByCareerId = async (careerId) => {
  try {
    const response = await API.get(`/career-roadmaps/career/${careerId}`);
    return response.data;
  } catch {
    // Fallback search if direct careerId lookup fails
    const allRoadmaps = await API.get("/career-roadmaps/all");
    const list = allRoadmaps.data?.data || allRoadmaps.data || [];
    return list.find((r) => r.careerId === careerId) || list[0];
  }
};

export const careerService = {
  getAllCareers,
  searchCareers,
  getCareerById,
  getRoadmapByCareerId
};

export default careerService;
