import { useEffect, useRef, useState } from "react";
import {
  deletePatientDocument,
  downloadPatientDocument,
  listPatientDocuments,
  uploadPatientDocument,
  viewPatientDocument,
} from "../api/patientDocuments";
import AppIcon from "./AppIcon";
import Modal from "./Modal";
import { useAutomationFeedback } from "./useAutomationFeedback.js";
import "./PatientDocuments.css";

const MAX_FILE_BYTES = 15 * 1024 * 1024;
const ACCEPTED = new Map([["application/pdf", [".pdf"]], ["image/jpeg", [".jpg", ".jpeg"]], ["image/png", [".png"]], ["image/webp", [".webp"]]]);

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
function responseMessage(error, fallback) { return error.response?.data?.message || fallback; }
function fileIcon(mimeType) { return mimeType === "application/pdf" ? "PDF" : "IMG"; }

export default function PatientDocuments({ patientId }) {
  const { confirmDelete, setNotice } = useAutomationFeedback();
  const fileInput = useRef(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [viewingId, setViewingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    let current = true;
    listPatientDocuments(patientId).then(items => { if (current) setDocuments(items); })
      .catch(requestError => { if (current) setError(responseMessage(requestError, "Could not load documents.")); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [patientId]);

  useEffect(() => () => { if (preview?.url) URL.revokeObjectURL(preview.url); }, [preview?.url]);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    const extension = `.${file.name.split(".").pop()?.toLowerCase()}`;
    if (!ACCEPTED.has(file.type) || !ACCEPTED.get(file.type).includes(extension)) {
      setError("Choose a PDF, JPEG, PNG, or WebP file."); event.target.value = ""; return;
    }
    if (file.size > MAX_FILE_BYTES) { setError("Files must be 15 MiB or less."); event.target.value = ""; return; }
    setUploading(true);
    try {
      const document = await uploadPatientDocument(patientId, file);
      setDocuments(previous => [document, ...previous]);
      setNotice({ message: "Patient file uploaded." });
    } catch (requestError) { setError(responseMessage(requestError, "Could not upload this file.")); }
    finally { setUploading(false); event.target.value = ""; }
  };

  const handleView = async (document) => {
    setError(""); setViewingId(document._id);
    try {
      const blob = await viewPatientDocument(patientId, document._id);
      setPreview({ title: document.originalFilename, url: URL.createObjectURL(blob), image: document.mimeType.startsWith("image/") });
    } catch (requestError) { setError(responseMessage(requestError, "Could not open this file.")); }
    finally { setViewingId(null); }
  };

  const handleDownload = async (document) => {
    setError(""); setDownloadingId(document._id);
    try {
      const blob = await downloadPatientDocument(patientId, document._id);
      const url = URL.createObjectURL(blob); const link = window.document.createElement("a");
      link.href = url; link.download = document.originalFilename; link.click(); URL.revokeObjectURL(url);
    } catch (requestError) { setError(responseMessage(requestError, "Could not download this file.")); }
    finally { setDownloadingId(null); }
  };

  const handleDelete = async (document) => {
    if (!await confirmDelete("Delete patient file", `Delete “${document.originalFilename}”? This removes the private file.`)) return;
    setError(""); setDeletingId(document._id);
    try { await deletePatientDocument(patientId, document._id); setDocuments(previous => previous.filter(item => item._id !== document._id)); setNotice({ message: "Patient file deleted." }); }
    catch (requestError) { setError(responseMessage(requestError, "Could not delete this file.")); }
    finally { setDeletingId(null); }
  };

  return <section className="details-card documents-card" aria-labelledby="patient-documents-title">
    <div className="documents-heading"><div><div className="card-section-title"><span>DOCUMENTS</span></div><h2 id="patient-documents-title">Patient Documents</h2><p className="documents-description">Private files stored in the Holistic Healthnook Drive.</p></div><div>
      <input ref={fileInput} className="documents-file-input" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" aria-label="Choose a patient file" onChange={handleUpload} disabled={uploading} />
      <button type="button" className="primary-button documents-upload-button" onClick={() => fileInput.current?.click()} disabled={uploading}><AppIcon name="upload" />{uploading ? "Uploading…" : "Upload file"}</button>
    </div></div>
    {error && <p className="documents-error" role="alert">{error}</p>}
    {loading ? <p className="documents-state" role="status">Loading documents…</p> : documents.length === 0 ? <div className="documents-empty"><span className="documents-empty-icon"><AppIcon name="plans" /></span><div><strong>No documents uploaded</strong><p>Upload a PDF or image to keep patient records together.</p></div></div> : <ul className="patient-document-list">
      {documents.map(document => <li className="patient-document-row" key={document._id}><span className="patient-document-icon">{fileIcon(document.mimeType)}</span><div className="patient-document-info"><strong title={document.originalFilename}>{document.originalFilename}</strong><span>{document.mimeType} · {formatFileSize(document.fileSize)}{document.uploadedAt && ` · ${new Date(document.uploadedAt).toLocaleDateString()}`}</span></div><div className="patient-document-actions"><button type="button" className="document-view-button" onClick={() => handleView(document)} disabled={viewingId === document._id}>{viewingId === document._id ? "Opening…" : "View"}</button><button type="button" className="document-download-button" onClick={() => handleDownload(document)} disabled={downloadingId === document._id}>{downloadingId === document._id ? "Downloading…" : "Download"}</button><button type="button" className="document-delete-button" onClick={() => handleDelete(document)} disabled={deletingId === document._id}>{deletingId === document._id ? "Deleting…" : "Delete"}</button></div></li>)}
    </ul>}
    {preview && <Modal labelId="patient-document-preview-title" onClose={() => setPreview(null)}><div className="patient-document-preview-dialog"><div className="patient-document-preview-header"><h2 id="patient-document-preview-title">{preview.title}</h2><button type="button" className="modal-close" aria-label="Close file preview" onClick={() => setPreview(null)}>×</button></div>{preview.image ? <img className="patient-document-preview-image" src={preview.url} alt={preview.title} /> : <iframe className="patient-document-preview-frame" src={preview.url} title={`PDF preview: ${preview.title}`} />}</div></Modal>}
  </section>;
}
