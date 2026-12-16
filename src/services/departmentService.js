import api from "./api";

const unwrap = (response) => {
  const json = response?.data;
  if (!json || json.success === false) {
    throw new Error(json?.message || "Department request failed");
  }
  return json;
};

export async function fetchAllDepartments() {
  const res = await api.get("/departments/all");
  return unwrap(res).data;
}

export async function fetchDepartmentBySlug(slug) {
  const res = await api.get(`/departments/${encodeURIComponent(slug)}`);
  return unwrap(res).data;
}

export async function createDepartment(payload) {
  const res = await api.post("/departments/create", payload);
  return unwrap(res).data;
}

export async function updateDepartment(id, payload) {
  const res = await api.put(`/departments/update/${id}`, payload);
  return unwrap(res).data;
}

export async function deleteDepartment(id) {
  const res = await api.delete(`/departments/delete/${id}`);
  return unwrap(res);
}
