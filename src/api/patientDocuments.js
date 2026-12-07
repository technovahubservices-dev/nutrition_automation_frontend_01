import api from "./api";

export async function listPatientDocuments(patientId) {
  const response = await api.get(`/customers/${patientId}/documents`);
  return response.data.documents || [];
}

export async function uploadPatientDocument(patientId, file) {
  const form = new FormData();
  form.append("file", file);
  const response = await api.post(`/customers/${patientId}/documents`, form);
  return response.data.document;
}

export async function viewPatientDocument(patientId, documentId) {
  const response = await api.get(
    `/customers/${patientId}/documents/${documentId}/content`,
    { responseType: "blob" },
  );
  return response.data;
}

export async function deletePatientDocument(patientId, documentId) {
  await api.delete(`/customers/${patientId}/documents/${documentId}`);
}
