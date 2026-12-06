import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import Modal from "../components/Modal";
import { useAutomationFeedback } from "../components/useAutomationFeedback.js";
import AppIcon from "../components/AppIcon";
import "./Schedule.css";

function Schedule() {
  const { confirmDelete, setNotice } = useAutomationFeedback();
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    time: "",
    activity: "",
    message: "",
    repeat: "daily",
    whatsappEnabled: true,
    enabled: true
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSchedules();
  }, []);

  const loadSchedules = async () => {
    try {
      setLoading(true);
      setError("");

      const patientResponse = await api.get("/customers");

      const patientList = Array.isArray(patientResponse.data)
        ? patientResponse.data
        : patientResponse.data?.customers || [];

      setPatients(patientList);

      const results = await Promise.all(
        patientList.map(async (patient) => {
          try {
            const response = await api.get(
              `/schedules/customer/${patient._id}`
            );

            const patientSchedules = Array.isArray(response.data)
              ? response.data
              : response.data?.schedules || [];

            return patientSchedules.map((schedule) => ({
              ...schedule,
              patient
            }));
          } catch {
            return [];
          }
        })
      );

      setSchedules(results.flat());
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("admin");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          "Failed to load schedules"
      );
    } finally {
      setLoading(false);
    }
  };

  const convertTimeToMinutes = (time) => {
    const value = String(time)
      .trim()
      .toUpperCase();

    const match = value.match(
      /^(\d{1,2}):?(\d{2})?\s*(AM|PM)$/
    );

    if (!match) {
      return Number.MAX_SAFE_INTEGER;
    }

    let hour = Number(match[1]);
    const minute = Number(match[2] || 0);
    const period = match[3];

    if (period === "AM" && hour === 12) {
      hour = 0;
    }

    if (period === "PM" && hour !== 12) {
      hour += 12;
    }

    return hour * 60 + minute;
  };

  const sortedSchedules = useMemo(() => {
    return [...schedules].sort(
      (a, b) =>
        convertTimeToMinutes(a.time) -
        convertTimeToMinutes(b.time)
    );
  }, [schedules]);

  const formatTime = (time) => {
    const match = String(time || "").match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return time || "—";

    const date = new Date();
    date.setHours(Number(match[1]), Number(match[2]), 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };
  const getRepeatLabel = (repeat) => {
    return repeat === "once" ? "Once" : "Daily";
  };

  const getStatusLabel = (enabled) => {
    return enabled === false ? "Disabled" : "Active";
  };

  const handleToggle = async (schedule) => {
    try {
      await api.put(
        `/schedules/${schedule._id}`,
        {
          enabled: !schedule.enabled
        }
      );

      await loadSchedules();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update schedule"
      );
    }
  };

  const startEdit = (schedule) => {
    setEditingId(schedule._id);

    setEditForm({
      time: schedule.time || "",
      activity: schedule.activity || "",
      message: schedule.message || "",
      repeat: schedule.repeat || "daily",
      whatsappEnabled:
        schedule.whatsappEnabled !== false,
      enabled: schedule.enabled !== false
    });

    setError("");
  };

  const cancelEdit = () => {
    setError("");
    setEditingId(null);

    setEditForm({
      time: "",
      activity: "",
      message: "",
      repeat: "daily",
      whatsappEnabled: true,
      enabled: true
    });
  };

  const updateEditField = (field, value) => {
    setEditForm((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  const saveEdit = async () => {
    if (!editForm.time.trim()) {
      setError("Time is required.");
      return;
    }

    if (!editForm.activity.trim()) {
      setError("Activity is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await api.put(
        `/schedules/${editingId}`,
        {
          time: editForm.time.trim(),
          activity: editForm.activity.trim(),
          message:
            editForm.message.trim() ||
            editForm.activity.trim(),
          repeat: editForm.repeat,
          whatsappEnabled:
            editForm.whatsappEnabled,
          enabled: editForm.enabled
        }
      );

      cancelEdit();
      setNotice({ message: "Schedule changes saved." });
      await loadSchedules();
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("admin");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          "Failed to save schedule"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (schedule) => {
    const confirmed = await confirmDelete(
      "Delete reminder schedule",
      `Delete "${schedule.activity}" at ${formatTime(schedule.time)}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(
        `/schedules/${schedule._id}`
      );

      setNotice({ message: "Schedule deleted." });
      await loadSchedules();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete schedule"
      );
    }
  };

  return (
      <main className="schedule-main">
        <div className="page-header">
          <div>
            <h1>Schedule</h1>

            <p>
              Manage automated nutrition reminders
              for all patients.
            </p>
          </div>

          <button
            className="refresh-button"
            onClick={loadSchedules}
          >
            <AppIcon name="refresh" /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="schedule-state" role="status">
            <div className="loading-spinner"></div>

            <p>
              Loading schedules...
            </p>
          </div>
        ) : error && !editingId ? (
          <div className="schedule-error" role="alert">
            {error}
          </div>
        ) : sortedSchedules.length === 0 ? (
          <div className="empty-schedule">
            <div className="empty-icon"><AppIcon name="schedule" /></div>

            <h2>
              No schedules found
            </h2>

            <p>
              Confirm a nutrition plan to
              generate schedules.
            </p>

            <button
              onClick={() =>
                navigate("/patients")
              }
            >
              Go to Patients
            </button>
          </div>
        ) : (
          <div className="schedule-card">
            <div className="schedule-card-header">
              <div>
                <h2>
                  All Schedules
                </h2>

                <span>
                  {sortedSchedules.length} schedule
                  {sortedSchedules.length !== 1
                    ? "s"
                    : ""}
                </span>
              </div>
            </div>

            <div className="schedule-table-wrapper" tabIndex={0} role="region" aria-label="Reminder schedule table">
              <table className="schedule-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Time</th>
                    <th>Activity</th>
                    <th>Message</th>
                    <th>WhatsApp</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {sortedSchedules.map(
                    (schedule) => (
                      <tr key={schedule._id}>
                        <td>
                          <div className="patient-cell">
                            <div className="patient-avatar">
                              {(schedule.patient?.name ||
                                "P")
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <div>
                              <strong>
                                {schedule.patient?.name ||
                                  "Unknown Patient"}
                              </strong>

                              <span>
                                {schedule.patient?.phone ||
                                  "—"}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="time-value">
                            {formatTime(
                              schedule.time
                            )}
                          </span>
                        </td>

                        <td>
                          <strong className="activity-value">
                            {schedule.activity}
                          </strong>
                        </td>

                        <td>
                          <span
                            className="message-value"
                            title={schedule.message}
                          >
                            {schedule.message}
                          </span>
                        </td>

                        <td>
                          <span
                            className={
                              schedule.whatsappEnabled
                                ? "whatsapp-on"
                                : "whatsapp-off"
                            }
                          >
                            {schedule.whatsappEnabled
                              ? "Enabled"
                              : "Disabled"}
                          </span>
                        </td>

                        <td>
                          <button
                            className={
                              schedule.enabled
                                ? "status-toggle active"
                                : "status-toggle"
                            }
                            aria-pressed={schedule.enabled !== false}
                            onClick={() =>
                              handleToggle(
                                schedule
                              )
                            }
                          >
                            {getStatusLabel(
                              schedule.enabled
                            )}
                          </button>
                        </td>

                        <td>
                          <div className="schedule-actions">
                            <button
                              className="action-view"
                              onClick={() =>
                                navigate(
                                  `/patients/${
                                    schedule.patient?._id ||
                                    schedule.customerId
                                  }`
                                )
                              }
                            >
                              View
                            </button>

                            <button
                              className="action-edit"
                              onClick={() =>
                                startEdit(schedule)
                              }
                            >
                              Edit
                            </button>

                            <button
                              className="action-delete"
                              onClick={() =>
                                handleDelete(
                                  schedule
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
          </div>
        )}

        {editingId && (
          <Modal labelId="schedule-dialog-title" onClose={() => !saving && cancelEdit()}>
            <div className="schedule-edit-modal">
              <div className="schedule-edit-header">
                <div>
                  <p>Edit Schedule</p>
                  <h2 id="schedule-dialog-title">Update Reminder</h2>
                </div>

                <button
                  className="schedule-edit-close"
                  type="button"
                  aria-label="Close schedule editor"
                  onClick={cancelEdit}
                  disabled={saving}
                >
                  <AppIcon name="close" />
                </button>
              </div>

              <div className="schedule-edit-form">
                {error && <div className="schedule-error" role="alert">{error}</div>}
                <label>
                  Time
                  <input
                    data-initial-focus
                    value={editForm.time}
                    onChange={(event) =>
                      updateEditField(
                        "time",
                        event.target.value
                      )
                    }
                    placeholder="08:00 AM"
                  />
                </label>

                <label>
                  Activity
                  <input
                    value={editForm.activity}
                    onChange={(event) =>
                      updateEditField(
                        "activity",
                        event.target.value
                      )
                    }
                    placeholder="Breakfast"
                  />
                </label>

                <label>
                  Message
                  <textarea
                    value={editForm.message}
                    onChange={(event) =>
                      updateEditField(
                        "message",
                        event.target.value
                      )
                    }
                    placeholder="Have your breakfast"
                    rows="3"
                  />
                </label>

                <label>
                  Repeat
                  <select
                    value={editForm.repeat}
                    onChange={(event) =>
                      updateEditField(
                        "repeat",
                        event.target.value
                      )
                    }
                  >
                    <option value="daily">
                      Daily
                    </option>

                    <option value="once">
                      Once
                    </option>
                  </select>
                </label>

                <div className="schedule-edit-checks">
                  <label className="edit-checkbox">
                    <input
                      type="checkbox"
                      checked={
                        editForm.whatsappEnabled
                      }
                      onChange={(event) =>
                        updateEditField(
                          "whatsappEnabled",
                          event.target.checked
                        )
                      }
                    />
                    WhatsApp Enabled
                  </label>

                  <label className="edit-checkbox">
                    <input
                      type="checkbox"
                      checked={
                        editForm.enabled
                      }
                      onChange={(event) =>
                        updateEditField(
                          "enabled",
                          event.target.checked
                        )
                      }
                    />
                    Schedule Enabled
                  </label>
                </div>
              </div>

              <div className="schedule-edit-actions">
                <button
                  className="schedule-edit-cancel"
                  onClick={cancelEdit}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  className="schedule-edit-save"
                  onClick={saveEdit}
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : "Save Changes"}
                </button>
              </div>
            </div>
          </Modal>
        )}
      </main>
  );
}

export default Schedule;
