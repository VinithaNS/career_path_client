import api from "./api";

const normalizeRoadmapLabel = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/\b(career|roadmap|path|guide|complete)\b/g, " ")
    .replace(/\b(developer|development)\b/g, "dev")
    .replace(/\b(engineer|engineering)\b/g, "eng")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const scoreRoadmapByTitle = (roadmap, targetTitle) => {
  const targetNorm = normalizeRoadmapLabel(targetTitle);
  if (!targetNorm) return 0;

  const rawTitle = String(roadmap?.title || "").toLowerCase();
  const titleNorm = normalizeRoadmapLabel(roadmap?.title);
  const slugNorm = normalizeRoadmapLabel(roadmap?.slug);
  const rawTarget = String(targetTitle || "").trim().toLowerCase();

  if (titleNorm === targetNorm || slugNorm === targetNorm) return 100;
  if (rawTitle.includes(rawTarget) || titleNorm.includes(targetNorm)) return 75;

  const targetTokens = targetNorm.split(" ").filter((t) => t.length >= 2);
  const titleTokens = new Set(titleNorm.split(" ").filter(Boolean));
  if (
    targetTokens.length > 0 &&
    targetTokens.every((token) => titleTokens.has(token))
  ) {
    return 60;
  }

  return 0;
};

// Title-to-ID resolver for Role clicks across Education & Department pages
export const getRoadmapByTitle = async (title, signal) => {
  const cleanTitle = String(title || "").trim();
  if (!cleanTitle) return { success: false, data: null };

  try {
    const response = await api.get(
      `/career-roadmaps/by-title?title=${encodeURIComponent(cleanTitle)}`,
      { signal }
    );
    const matched = response?.data?.data || response?.data;
    if (matched?._id) {
      return { success: true, data: matched };
    }
  } catch (err) {
    if (err?.code === "ERR_CANCELED") throw err;
    // Fallback below if /by-title is unavailable (e.g. un-updated remote server)
  }

  const allRes = await api.get("/career-roadmaps/all", { signal });
  const list = Array.isArray(allRes.data)
    ? allRes.data
    : allRes.data?.data || [];

  let bestMatch = null;
  let bestScore = 0;

  for (const rm of list) {
    const score = scoreRoadmapByTitle(rm, cleanTitle);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = rm;
    }
  }

  if (bestMatch && bestScore >= 60) {
    return { success: true, data: bestMatch };
  }

  // Secondary fallback: find Career matching title/jobRole and match by its careerId
  try {
    const careerRes = await api.get(
      `/careers/search?search=${encodeURIComponent(cleanTitle)}`,
      { signal }
    );
    const careers = careerRes?.data?.data || careerRes?.data || [];
    const matchedCareer = Array.isArray(careers) ? careers[0] : null;
    if (matchedCareer?._id) {
      const byCareer = list.find(
        (r) => String(r?.careerId?._id || r?.careerId || "") === String(matchedCareer._id)
      );
      if (byCareer) {
        return { success: true, data: byCareer };
      }
    }
  } catch {
    // Ignore secondary search failure
  }

  return { success: false, data: null };
};

export const getCareerRoadmapById = async (id, signal) => {
  const response = await api.get(`/career-roadmaps/${id}`, { signal });
  return response.data;
};

export const getCareerRoadmaps = async (signal) => {
  const response = await api.get("/career-roadmaps/all", { signal });
  return response.data;
};
