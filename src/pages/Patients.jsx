import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import Modal from "../components/Modal";
import { useAutomationFeedback } from "../components/useAutomationFeedback.js";
import AppIcon from "../components/AppIcon";
import HealthAssessmentForm from "../components/HealthAssessmentForm";
import PatientProfilePhoto from "../components/PatientProfilePhoto";
import { createHealthAssessment, hasHealthAssessmentAnswers, serializeHealthAssessment, updateHealthAssessmentAnswer } from "../forms/healthAssessment";
import "./Patients.css";

function Patients() {
  const { confirmDelete, setNotice } = useAutomationFeedback();
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [savingPatient, setSavingPatient] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [healthAssessment, setHealthAssessment] = useState(() => createHealthAssessment());

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    whatsappNumber: "",
    whatsappOptIn: false,
    timezone: "Asia/Kolkata",
    active: true
  });

  const logout = useCallback(() => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    navigate("/login");
  }, [navigate]);

  const fetchPatients = useCallback(() => api.get("/customers"), []);
  const applyPatientResponse = useCallback((response) => {
    setError("");
    setPatients(response.data || []);
  }, []);
  const handlePatientLoadError = useCallback((err) => {
    if (err.response?.status === 401) {
      logout();
      return;
    }
    setError(err.response?.data?.message || "Failed to load patients");
  }, [logout]);

  const loadPatients = useCallback(async () => {
    setLoading(true);
    try {
      applyPatientResponse(await fetchPatients());
    } catch (err) {
      handlePatientLoadError(err);
    } finally {
      setLoading(false);
    }
  }, [applyPatientResponse, fetchPatients, handlePatientLoadError]);

  useEffect(() => {
    let current = true;
    fetchPatients()
      .then((response) => { if (current) applyPatientResponse(response); })
      .catch((err) => { if (current) handlePatientLoadError(err); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [applyPatientResponse, fetchPatients, handlePatientLoadError]);

  const resetForm = () => {
    setForm({
      name: "",
      phone: "",
      email: "",
      whatsappNumber: "",
      whatsappOptIn: false,
      timezone: "Asia/Kolkata",
      active: true
    });
    setHealthAssessment(createHealthAssessment());

    setEditingPatient(null);
  };

  const openAddForm = () => {
    resetForm();
    setError("");
    setShowForm(true);
  };

  const openEditForm = (patient) => {
    setError("");
    setEditingPatient(patient);

    setForm({
      name: patient.name || "",
      phone: patient.phone || "",
      email: patient.email || "",
      whatsappNumber:
        patient.whatsappNumber || "",
      whatsappOptIn: patient.whatsappOptIn === true,
      timezone:
        patient.timezone || "Asia/Kolkata",
      active: patient.active !== false
    });
    setHealthAssessment(createHealthAssessment(patient.healthAssessment));

    setShowForm(true);
  };

  const closeForm = () => {
    setError("");
    setShowForm(false);
    resetForm();
  };

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked
    } = event.target;

    setForm((previous) => ({
      ...previous,
      ...(name === "whatsappNumber" && value !== previous.whatsappNumber
        ? { whatsappOptIn: false }
        : {}),
      [name]:
        type === "checkbox"
          ? checked
          : value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (savingPatient) return;

    try {
      setSavingPatient(true);
      setError("");
      const payload = { ...form };

      if (editingPatient) {
        await api.put(
          `/customers/${editingPatient._id}`,
          payload
        );
      } else {
        if (hasHealthAssessmentAnswers(healthAssessment)) {
          payload.healthAssessment = serializeHealthAssessment(healthAssessment);
        }
        await api.post(
          "/customers",
          payload
        );
      }

      closeForm();
      setNotice({ message: editingPatient ? "Patient changes saved." : "Patient added." });
      await loadPatients();
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }

      setError(
        err.response?.data?.message ||
        "Failed to save patient"
      );
    } finally {
      setSavingPatient(false);
    }
  };

  const handleDelete = async (patient) => {
    const confirmed = await confirmDelete("Delete patient", `Delete ${patient.name}?`);

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      const response = await api.delete(
        `/customers/${patient._id}`
      );

      setNotice({
        message: response.status === 202
          ? "Patient deletion queued; private document cleanup will continue."
          : "Patient deleted."
      });
      await loadPatients();
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }

      setError(
        err.response?.data?.message ||
        "Failed to delete patient"
      );
    }
  };

  const filteredPatients = patients.filter(
    (patient) => {
      const searchValue =
        search.toLowerCase().trim();

      if (!searchValue) {
        return true;
      }

      return (
        patient.name
          ?.toLowerCase()
          .includes(searchValue) ||
        patient.phone
          ?.toLowerCase()
          .includes(searchValue) ||
        patient.email
          ?.toLowerCase()
          .includes(searchValue) ||
        patient.whatsappNumber
          ?.toLowerCase()
          .includes(searchValue)
      );
    }
  );

  return (
    <>
      <main className="patients-main">

        <header className="page-header">

          <div>

            <h1>Patients</h1>

            <p className="page-description">
              Manage patient information and
              nutrition plans.
            </p>

          </div>

          <button
            className="add-patient-button"
            onClick={openAddForm}
          >
            + Add Patient
          </button>

        </header>

        {error && !showForm && (
          <div className="patients-error" role="alert">
            {error}
          </div>
        )}

        <section className="patients-card">

          <div className="patients-toolbar">

            <div>
              <h2>
                All Patients
              </h2>

              <span>
                {filteredPatients.length} patient
                {filteredPatients.length !== 1
                  ? "s"
                  : ""}
              </span>
            </div>

            <div className="search-box">
                <AppIcon name="search" />

              <input
                type="text"
                placeholder="Search patients..."
                aria-label="Search patients"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

            </div>

          </div>

          {loading ? (

            <div className="patients-loading" role="status">
              <div className="patients-spinner"></div>
              <p>Loading patients...</p>
            </div>

          ) : filteredPatients.length === 0 ? (

            <div className="patients-empty">

              <div className="empty-patient-icon"><AppIcon name="patients" /></div>

              <h3>
                No patients found
              </h3>

              <p>
                {search
                  ? "Try a different search."
                  : "Add your first patient to get started."}
              </p>

              {!search && (
                <button
                  onClick={openAddForm}
                  className="empty-add-button"
                >
                  + Add Patient
                </button>
              )}

            </div>

          ) : (

            <div className="patients-table-wrapper" tabIndex={0} role="region" aria-label="Patients table">

              <table className="patients-table">

                <colgroup>
                  <col className="patients-column-patient" />
                  <col className="patients-column-phone" />
                  <col className="patients-column-whatsapp" />
                  <col className="patients-column-email" />
                  <col className="patients-column-status" />
                  <col className="patients-column-actions" />
                </colgroup>

                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Phone</th>
                    <th>WhatsApp</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredPatients.map(
                    (patient) => (

                      <tr key={patient._id}>

                        <td>

                          <div className="patient-cell">

                            <PatientProfilePhoto patientId={patient._id} patientName={patient.name} compact />

                            <div>
                              <strong>
                                {patient.name}
                              </strong>

                              <span>
                                {patient.timezone ||
                                  "Asia/Kolkata"}
                              </span>
                            </div>

                          </div>

                        </td>

                        <td>
                          {patient.phone || "-"}
                        </td>

                        <td>
                          {patient.whatsappNumber ||
                            "-"}
                        </td>

                        <td>
                          {patient.email || "-"}
                        </td>

                        <td>

                          <span
                            className={
                              patient.active
                                ? "patient-active"
                                : "patient-inactive"
                            }
                          >
                            {patient.active
                              ? "Active"
                              : "Inactive"}
                          </span>

                        </td>

                        <td>

                          <div className="patient-actions">

                            <button
                              className="view-button"
                              onClick={() =>
                                navigate(
                                  `/patients/${patient._id}`
                                )
                              }
                            >
                              View
                            </button>

                            <button
                              className="edit-button"
                              onClick={() =>
                                openEditForm(
                                  patient
                                )
                              }
                            >
                              Edit
                            </button>

                            <button
                              className="delete-button"
                              onClick={() =>
                                handleDelete(
                                  patient
                                )
                              }
                            >
                              Delete
                            </button>

                          </div>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </main>

      {showForm && (

        <Modal labelId="patient-dialog-title" onClose={() => !savingPatient && closeForm()}>

          <div className="patient-modal">

            <div className="modal-header">

              <div>
                <h2 id="patient-dialog-title">
                  {editingPatient
                    ? "Edit Patient"
                    : "Add Patient"}
                </h2>
              </div>

              <button
                className="modal-close"
                type="button"
                aria-label="Close patient form"
                onClick={closeForm}
                disabled={savingPatient}
              >
                <AppIcon name="close" />
              </button>

            </div>

            <form
              className="patient-form"
              onSubmit={handleSubmit}
              aria-busy={savingPatient}
            >
              {error && <div className="patients-error" role="alert">{error}</div>}

              <div className="form-grid">

                <div className="field">
                  <label htmlFor="patient-name">Patient Name *</label>

                  <input
                    id="patient-name"
                    data-initial-focus
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter patient name"
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="patient-phone">Phone *</label>

                  <input
                    id="patient-phone"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="patient-email">Email</label>

                  <input
                    type="email"
                    id="patient-email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="patient@example.com"
                  />
                </div>

                <div className="field">
                  <label htmlFor="patient-whatsappNumber">WhatsApp Number *</label>

                  <input
                    id="patient-whatsappNumber"
                    name="whatsappNumber"
                    value={form.whatsappNumber}
                    onChange={handleChange}
                    placeholder="919876543210"
                    required
                  />
                </div>

                <div className="field full-width">
                  <label htmlFor="patient-timezone">Timezone</label>

                  <select
                    id="patient-timezone"
                    name="timezone"
                    value={form.timezone}
                    onChange={handleChange}
                  >
                    <option value="Asia/Kolkata">
                      India — Asia/Kolkata
                    </option>

                    <option value="Asia/Dubai">
                      UAE — Asia/Dubai
                    </option>

                    <option value="Asia/Singapore">
                      Singapore — Asia/Singapore
                    </option>

                    <option value="Europe/London">
                      UK — Europe/London
                    </option>

                    <option value="America/New_York">
                      USA — America/New_York
                    </option>
                  </select>
                </div>

                <div className="active-field full-width">
                  <label className="toggle-label">
                    <input
                      type="checkbox"
                      name="whatsappOptIn"
                      checked={form.whatsappOptIn}
                      onChange={handleChange}
                    />
                    <span className="toggle"></span>
                    <span>Patient opted in to WhatsApp messages and reminders</span>
                  </label>
                </div>

                <div className="active-field full-width">

                  <label className="toggle-label">

                    <input
                      type="checkbox"
                      name="active"
                      checked={form.active}
                      onChange={handleChange}
                    />

                    <span className="toggle"></span>

                    <span>
                      Patient is active
                    </span>

                  </label>

                </div>

              </div>

              {!editingPatient && (
                <HealthAssessmentForm
                  patientName={form.name}
                  value={healthAssessment}
                  submitLabel="Create Patient"
                  isSubmitting={savingPatient}
                  onChange={(name, value) => setHealthAssessment((previous) => updateHealthAssessmentAnswer(previous, name, value))}
                />
              )}

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeForm}
                  disabled={savingPatient}
                >
                  Cancel
                </button>

                {editingPatient && <button
                  type="submit"
                  className="save-patient-button"
                  disabled={savingPatient}
                >
                  {savingPatient ? "Saving..." : editingPatient
                    ? "Save Changes"
                    : "Create Patient"}
                </button>}

              </div>

            </form>

          </div>

        </Modal>

      )}

    </>
  );
}

export default Patients;
