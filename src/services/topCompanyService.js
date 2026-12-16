import api from "./api";

export const getTopCompanies = async (params = {}) => {
  const response = await api.get("/top-companies/all", { params });
  return response.data;
};

export const createCompany = async (companyData) => {
  const response = await api.post("/top-companies/create", companyData);
  return response.data;
};

export const createBulkCompanies = async (companiesArray) => {
  const response = await api.post("/top-companies/bulk", companiesArray);
  return response.data;
};

export const updateCompany = async (id, updateData) => {
  const response = await api.put(`/top-companies/update/${id}`, updateData);
  return response.data;
};

export const deleteCompany = async (id) => {
  const response = await api.delete(`/top-companies/delete/${id}`);
  return response.data;
};
