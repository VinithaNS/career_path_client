import API from "../api/axiosInstance";

export const getAllCourses = async () => {
  const response = await API.get("/degree-courses/all");
  return response.data;
};

export const searchCourses = async (query = "") => {
  const response = await API.get(
    `/degree-courses/search?search=${encodeURIComponent(query)}`
  );
  return response.data;
};

export const getCourseById = async (id) => {
  const response = await API.get(`/degree-courses/${id}`);
  return response.data;
};

export const getCoursesByCategoryName = async (categoryName) => {
  const target = decodeURIComponent(categoryName || "").trim();
  if (!target) return [];

  try {
    const response = await API.get(
      `/degree-courses/category-name/${encodeURIComponent(target)}`,
      { cache: false, params: { nocache: "true" } }
    );
    const list = Array.isArray(response.data)
      ? response.data
      : response.data?.data || [];
    return list;
  } catch {
    const allCourses = await getAllCourses();
    const coursesArray = Array.isArray(allCourses)
      ? allCourses
      : allCourses?.data || [];
    const normalizedTarget = target.toLowerCase();
    return coursesArray.filter((course) => {
      const cCat = (course.categoryName || "").trim().toLowerCase();
      return cCat === normalizedTarget;
    });
  }
};

export const degreeCourseService = {
  getAllCourses,
  searchCourses,
  getCourseById,
  getCoursesByCategoryName
};

export default degreeCourseService;
