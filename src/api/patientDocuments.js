import api from "./api";

export async function listPatientDocuments(patientId) {
  const response = await api.get(`/customers/${patientId}/documents`);
  return response.data.documents || [];
}

export async function uploadPatientDocument(patientId, file) {
  const form = new FormData();
  form.append("file", file);
  const response = await api.post(`/customers/${patientId}/documents`, form);
  return response.data.document || response.data.file;
}

export async function viewPatientDocument(patientId, documentId) {
  const response = await api.get(
    `/customers/${patientId}/documents/${documentId}/content`,
    { responseType: "blob" },
  );
  return response.data;
}

export async function downloadPatientDocument(patientId, documentId) {
  const response = await api.get(
    `/customers/${patientId}/documents/${documentId}/download`,
    { responseType: "blob" },
  );
  return response.data;
}

export async function deletePatientDocument(patientId, documentId) {
  await api.delete(`/customers/${patientId}/documents/${documentId}`);
}

export async function getPatientProfilePhoto(patientId) {
  const response = await api.get(`/customers/${patientId}/profile-photo/content`, { responseType: "blob" });
  return response.data;
}

export async function uploadPatientProfilePhoto(patientId, file) {
  const form = new FormData();
  form.append("file", file);
  const response = await api.post(`/customers/${patientId}/profile-photo`, form);
  return response.data.photo || response.data.file;
}

export async function deletePatientProfilePhoto(patientId) {
  await api.delete(`/customers/${patientId}/profile-photo`);
}
