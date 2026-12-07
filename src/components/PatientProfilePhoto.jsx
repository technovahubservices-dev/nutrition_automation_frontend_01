import { useEffect, useRef, useState } from "react";
import {
  deletePatientProfilePhoto,
  getPatientProfilePhoto,
  uploadPatientProfilePhoto,
} from "../api/patientDocuments";
import AppIcon from "./AppIcon";
import { useAutomationFeedback } from "./useAutomationFeedback.js";
import "./PatientProfilePhoto.css";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = new Map([["image/jpeg", [".jpg", ".jpeg"]], ["image/png", [".png"]], ["image/webp", [".webp"]]]);
const message = (error, fallback) => error.response?.data?.message || fallback;

export default function PatientProfilePhoto({ patientId, patientName, compact = false }) {
  const input = useRef(null);
  const { confirmDelete, setNotice } = useAutomationFeedback();
  const [url, setUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { let active = true; getPatientProfilePhoto(patientId).then(blob => { if (active) setUrl(URL.createObjectURL(blob)); }).catch(requestError => { if (active && requestError.response?.status !== 404) setError(message(requestError, "Could not load profile photo.")); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [patientId]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const upload = async event => {
    const file = event.target.files?.[0]; if (!file) return;
    const extension = `.${file.name.split(".").pop()?.toLowerCase()}`;
    if (!TYPES.has(file.type) || !TYPES.get(file.type).includes(extension)) { setError("Choose a JPEG, PNG, or WebP image."); event.target.value = ""; return; }
    if (file.size > MAX_BYTES) { setError("Profile photos must be 5 MiB or less."); event.target.value = ""; return; }
    setBusy(true); setError("");
    try { const photo = await uploadPatientProfilePhoto(patientId, file); const blob = await getPatientProfilePhoto(patientId); setUrl(URL.createObjectURL(blob)); setNotice({ message: "Profile photo updated." }); void photo; }
    catch (requestError) { setError(message(requestError, "Could not upload profile photo.")); }
    finally { setBusy(false); event.target.value = ""; }
  };
  const remove = async () => {
    if (!await confirmDelete("Remove profile photo", `Remove ${patientName || "this patient's"} profile photo?`)) return;
    setBusy(true); setError("");
    try { await deletePatientProfilePhoto(patientId); setUrl(null); setNotice({ message: "Profile photo removed." }); }
    catch (requestError) { setError(message(requestError, "Could not remove profile photo.")); }
    finally { setBusy(false); }
  };

  return <div className={`patient-profile-photo ${compact ? "patient-profile-photo-compact" : ""}`}>
    <div className="patient-profile-photo-frame">{url ? <img src={url} alt={`${patientName || "Patient"} profile`} /> : <span>{(patientName || "P").charAt(0).toUpperCase()}</span>}{loading && <span className="patient-profile-photo-loading" aria-hidden="true" />}</div>
    {!compact && <div className="patient-profile-photo-controls"><input ref={input} type="file" accept=".jpg,.jpeg,.png,.webp" onChange={upload} disabled={busy} /><button type="button" onClick={() => input.current?.click()} disabled={busy}><AppIcon name="upload" /> {url ? "Change photo" : "Upload photo"}</button>{url && <button type="button" className="patient-profile-photo-remove" onClick={remove} disabled={busy}>Remove</button>}{error && <p role="alert">{error}</p>}</div>}
  </div>;
}
