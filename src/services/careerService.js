import API from "../api/axiosInstance";

const normalizeLabel = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/\b(career|roadmap|path|guide|complete)\b/g, " ")
    .replace(/\b(developer|development)\b/g, "dev")
    .replace(/\b(engineer|engineering)\b/g, "eng")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const scoreRoadmapTitle = (roadmap, targetName) => {
  const targetNorm = normalizeLabel(targetName);
  if (!targetNorm) return 0;

  const titleNorm = normalizeLabel(roadmap?.title);
  const slugNorm = normalizeLabel(roadmap?.slug);
  const rawTitle = String(roadmap?.title || "").toLowerCase();
  const rawTarget = String(targetName || "").trim().toLowerCase();

  if (titleNorm === targetNorm || slugNorm === targetNorm) return 100;
  if (rawTitle.includes(rawTarget) || titleNorm.includes(targetNorm)) return 70;

  const targetTokens = targetNorm.split(" ").filter((t) => t.length >= 2);
  const titleTokens = new Set(titleNorm.split(" ").filter(Boolean));
  if (
    targetTokens.length > 0 &&
    targetTokens.every((token) => titleTokens.has(token))
  ) {
    return 55;
  }
  return 0;
};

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

export const getRoadmapByCareerId = async (careerId, careerName = "") => {
  const query = careerName
    ? `?name=${encodeURIComponent(careerName.trim())}`
    : "";

  try {
    const response = await API.get(`/career-roadmaps/career/${careerId}${query}`);
    if (response?.data) {
      return response.data;
    }
  } catch {
    // Fall through to strict client-side matching only (never return list[0])
  }

  let resolvedName = careerName;
  if (!resolvedName && careerId) {
    try {
      const careerRes = await getCareerById(careerId);
      const careerDoc = careerRes?.data || careerRes;
      resolvedName = careerDoc?.careerName || "";
    } catch {
      resolvedName = "";
    }
  }

  const allRoadmaps = await API.get("/career-roadmaps/all");
  const list = Array.isArray(allRoadmaps.data)
    ? allRoadmaps.data
    : allRoadmaps.data?.data || [];

  const exactIdMatch = list.find((r) => {
    const rCareerId = r?.careerId?._id || r?.careerId;
    return (
      String(rCareerId || "") === String(careerId) ||
      String(r?._id || "") === String(careerId)
    );
  });
  if (exactIdMatch) {
    return exactIdMatch;
  }

  if (resolvedName) {
    let bestMatch = null;
    let bestScore = 0;
    for (const roadmap of list) {
      const score = scoreRoadmapTitle(roadmap, resolvedName);
      if (score > bestScore) {
        bestScore = score;
        bestMatch = roadmap;
      }
    }
    if (bestMatch && bestScore >= 55) {
      return bestMatch;
    }
  }

  return null;
};

export const careerService = {
  getAllCareers,
  searchCareers,
  getCareerById,
  getRoadmapByCareerId
};

export default careerService;
