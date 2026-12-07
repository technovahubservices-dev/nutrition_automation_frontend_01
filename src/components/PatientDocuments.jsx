import { useEffect, useRef, useState } from "react";
import {
  deletePatientDocument,
  listPatientDocuments,
  uploadPatientDocument,
  viewPatientDocument,
} from "../api/patientDocuments";
import AppIcon from "./AppIcon";
import Modal from "./Modal";
import { useAutomationFeedback } from "./useAutomationFeedback.js";
import "./PatientDocuments.css";

const MAX_PDF_BYTES = 15 * 1024 * 1024;

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function responseMessage(error, fallback) {
  return error.response?.data?.message || fallback;
}

export default function PatientDocuments({ patientId }) {
  const { confirmDelete, setNotice } = useAutomationFeedback();
  const fileInput = useRef(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [viewingId, setViewingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    let current = true;
    listPatientDocuments(patientId)
      .then((items) => { if (current) setDocuments(items); })
      .catch((requestError) => {
        if (current) setError(responseMessage(requestError, "Could not load documents."));
      })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [patientId]);

  useEffect(() => () => {
    if (preview?.url) URL.revokeObjectURL(preview.url);
  }, [preview?.url]);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Choose a PDF file to upload.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      setError("PDF files must be 15 MiB or less.");
      event.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const document = await uploadPatientDocument(patientId, file);
      setDocuments((previous) => [document, ...previous]);
      setNotice({ message: "Patient document uploaded." });
    } catch (requestError) {
      setError(responseMessage(requestError, "Could not upload this PDF."));
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleView = async (document) => {
    setError("");
    setViewingId(document._id);
    try {
      const blob = await viewPatientDocument(patientId, document._id);
      if (blob.type !== "application/pdf") throw new Error("Unexpected document format.");
      setPreview({ title: document.originalFilename, url: URL.createObjectURL(blob) });
    } catch (requestError) {
      setError(responseMessage(requestError, "Could not open this PDF."));
    } finally {
      setViewingId(null);
    }
  };

  const handleDelete = async (document) => {
    const confirmed = await confirmDelete(
      "Delete patient document",
      `Delete “${document.originalFilename}”? This removes the stored PDF.`,
    );
    if (!confirmed) return;

    setError("");
    setDeletingId(document._id);
    try {
      await deletePatientDocument(patientId, document._id);
      setDocuments((previous) => previous.filter((item) => item._id !== document._id));
      setNotice({ message: "Patient document deleted." });
    } catch (requestError) {
      setError(responseMessage(requestError, "Could not delete this PDF."));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="details-card documents-card" aria-labelledby="patient-documents-title">
      <div className="documents-heading">
        <div>
          <div className="card-section-title"><span>DOCUMENTS</span></div>
          <h2 id="patient-documents-title">Patient Documents</h2>
          <p className="documents-description">Private PDF records for this patient.</p>
        </div>
        <div>
          <input
            ref={fileInput}
            className="documents-file-input"
            type="file"
            accept="application/pdf,.pdf"
            aria-label="Choose a PDF document"
            onChange={handleUpload}
            disabled={uploading}
          />
          <button
            type="button"
            className="primary-button documents-upload-button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
          >
            <AppIcon name="upload" />
            {uploading ? "Uploading…" : "Upload PDF"}
          </button>
        </div>
      </div>

      {error && <p className="documents-error" role="alert">{error}</p>}
      {loading ? (
        <p className="documents-state" role="status">Loading documents…</p>
      ) : documents.length === 0 ? (
        <div className="documents-empty">
          <span className="documents-empty-icon"><AppIcon name="plans" /></span>
          <div>
            <strong>No documents uploaded</strong>
            <p>Upload a PDF to keep patient records together.</p>
          </div>
        </div>
      ) : (
        <ul className="patient-document-list">
          {documents.map((document) => (
            <li className="patient-document-row" key={document._id}>
              <span className="patient-document-icon"><AppIcon name="plans" /></span>
              <div className="patient-document-info">
                <strong title={document.originalFilename}>{document.originalFilename}</strong>
                <span>
                  {formatFileSize(document.fileSize)}
                  {document.uploadedAt && ` · ${new Date(document.uploadedAt).toLocaleDateString()}`}
                </span>
              </div>
              <div className="patient-document-actions">
                <button type="button" className="document-view-button" onClick={() => handleView(document)} disabled={viewingId === document._id}>
                  {viewingId === document._id ? "Opening…" : "View"}
                </button>
                <button type="button" className="document-delete-button" onClick={() => handleDelete(document)} disabled={deletingId === document._id}>
                  {deletingId === document._id ? "Deleting…" : "Delete"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {preview && (
        <Modal labelId="patient-document-preview-title" onClose={() => setPreview(null)}>
          <div className="patient-document-preview-dialog">
            <div className="patient-document-preview-header">
              <h2 id="patient-document-preview-title">{preview.title}</h2>
              <button type="button" className="modal-close" aria-label="Close PDF preview" onClick={() => setPreview(null)}>×</button>
            </div>
            <iframe className="patient-document-preview-frame" src={preview.url} title={`PDF preview: ${preview.title}`} />
          </div>
        </Modal>
      )}
    </section>
  );
}
