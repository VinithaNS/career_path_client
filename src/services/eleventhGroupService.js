import API from "../api/axiosInstance";

export const getAllGroups = async () => {
  const response = await API.get("/eleventh-groups/all");
  return response.data;
};

export const getActiveEleventhGroups = async () => {
  const response = await API.get("/eleventh-groups/active");
  return response.data;
};

export const getGroupById = async (id) => {
  const response = await API.get(`/eleventh-groups/${id}`);
  return response.data;
};

export const getEleventhGroupById = async (id) => {
  const response = await API.get(`/eleventh-groups/${id}`);
  return response.data;
};

export const eleventhGroupService = {
  getAllGroups,
  getActiveEleventhGroups,
  getGroupById,
  getEleventhGroupById
};

export default eleventhGroupService;
