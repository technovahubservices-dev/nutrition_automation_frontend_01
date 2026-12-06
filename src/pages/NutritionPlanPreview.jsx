import { useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../api/api";
import AppIcon from "../components/AppIcon";
import "./NutritionPlanPreview.css";

function NutritionPlanPreview() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const plan = location.state?.plan;
  const initialPreview = location.state?.preview || [];

  const [schedules, setSchedules] = useState(
    initialPreview.map((item) => ({
      time: item.time || "",
      activity: item.activity || "",
      message: item.message || "",
      dayMessages: Array.isArray(item.dayMessages)
        ? item.dayMessages.map((entry) => ({
            day: Number(entry.day),
            message: entry.message || ""
          }))
        : undefined,
      startDate: new Date().toISOString().slice(0, 10),
      durationDays: item.dayMessages?.length
        ? Math.max(...item.dayMessages.map((entry) => Number(entry.day) || 1))
        : 5,
      whatsappEnabled: true,
      enabled: true
    }))
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateRow = (index, field, value) => {
    setSchedules((previous) =>
      previous.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row
      )
    );
  };

  const addRow = () => {
    setSchedules((previous) => [
      ...previous,
      {
        time: "",
        activity: "",
        message: "",
        startDate: new Date().toISOString().slice(0, 10),
        durationDays: 5,
        whatsappEnabled: true,
        enabled: true
      }
    ]);
  };

  const removeRow = (index) => {
    setSchedules((previous) =>
      previous.filter((_, rowIndex) => rowIndex !== index)
    );
  };

  const handleConfirm = async () => {
    const invalidDuration = schedules.find(
      (row) =>
        !row.startDate ||
        !Number.isInteger(Number(row.durationDays)) ||
        Number(row.durationDays) < 1
    );

    if (invalidDuration) {
      setError("Every schedule needs a start date and a duration of at least 1 whole day.");
      return;
    }

    if (!plan?._id) {
      setError("Nutrition plan information is missing. Please upload the file again.");
      return;
    }

    if (!schedules.length) {
      setError("At least one schedule entry is required.");
      return;
    }

    const invalidRow = schedules.find(
      (row) =>
        !row.time.trim() ||
        !row.activity.trim() ||
        !row.message.trim()
    );

    if (invalidRow) {
      setError("Every schedule row must have a time, activity and message.");
      return;
    }

    const invalidDayMessages = schedules.find((row) => {
      if (!Array.isArray(row.dayMessages)) return false;

      const seen = new Set();
      return row.dayMessages.some((entry) => {
        const day = Number(entry.day);
        if (!Number.isInteger(day) || day < 1 || !entry.message?.trim() || seen.has(day)) {
          return true;
        }
        seen.add(day);
        return false;
      });
    });

    if (invalidDayMessages) {
      setError("Each day-specific message must have a unique positive day number and a message.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await api.post(`/nutrition-plans/${plan._id}/confirm`, {
        schedules: schedules.map((row) => ({
          ...row,
          durationDays: Number(row.durationDays),
          ...(Array.isArray(row.dayMessages)
            ? {
                dayMessages: row.dayMessages.map((entry) => ({
                  day: Number(entry.day),
                  message: entry.message
                }))
              }
            : {})
        }))
      });

      navigate(`/patients/${patientId}`);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("admin");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Failed to activate nutrition plan."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!plan) {
    return (
      <main className="nutrition-preview-page">
        <div className="preview-error-card">
          <h2>Preview unavailable</h2>
          <p>The uploaded nutrition plan preview is no longer available on this page.</p>
          <button onClick={() => navigate(`/patients/${patientId}/nutrition-plan`)}>
            Upload Again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="nutrition-preview-page">
      <header className="preview-header">
        <button
          className="preview-back-button"
          onClick={() => navigate(`/patients/${patientId}`)}
        >
          <AppIcon name="back" /> Back to Patient
        </button>

        <p className="preview-eyebrow">REVIEW &amp; VERIFY</p>
        <h1>Nutrition Schedule Preview</h1>
        <p className="preview-description">
          Review the schedule extracted from the uploaded plan. You can edit, add or remove entries before activation.
        </p>
      </header>

      <section className="plan-summary">
        <div>
          <span>FILE</span>
          <strong>{plan.fileName}</strong>
        </div>
        <div>
          <span>TYPE</span>
          <strong>{plan.fileType.toUpperCase()}</strong>
        </div>
        <div>
          <span>ENTRIES</span>
          <strong>{schedules.length}</strong>
        </div>
      </section>

      {error && <div className="preview-error" role="alert">{error}</div>}

      <section className="preview-card">
        <div className="preview-card-header">
          <div>
            <p className="preview-card-eyebrow">EXTRACTED SCHEDULE</p>
            <h2>Verify Before Activation</h2>
          </div>
          <button className="add-schedule-button" onClick={addRow}>
            + Add Schedule
          </button>
        </div>

        <div className="schedule-table-wrapper" tabIndex={0} role="region" aria-label="Extracted schedule editor">
          <table className="preview-table" role="table" aria-label="Extracted schedules">
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col">Time</th>
                <th role="columnheader" scope="col">Activity</th>
                <th role="columnheader" scope="col">Message</th>
                <th role="columnheader" scope="col">Day-specific messages</th>
                <th role="columnheader" scope="col">Start date</th>
                <th role="columnheader" scope="col">Duration (days)</th>
                <th role="columnheader" scope="col">WhatsApp</th>
                <th role="columnheader" scope="col">Actions</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {schedules.length === 0 ? (
                <tr role="row">
                  <td role="cell" colSpan="8" className="empty-preview">
                    No schedule entries. Click "Add Schedule" to add one.
                  </td>
                </tr>
              ) : (
                schedules.map((row, index) => (
                  <tr key={index} role="row">
                    <td role="cell" data-label="Time">
                      <input
                        value={row.time}
                        onChange={(event) => updateRow(index, "time", event.target.value)}
                        placeholder="08:00 AM"
                        aria-label={`Time for schedule ${index + 1}`}
                      />
                    </td>
                    <td role="cell" data-label="Activity">
                      <input
                        value={row.activity}
                        onChange={(event) => updateRow(index, "activity", event.target.value)}
                        placeholder="Breakfast"
                        aria-label={`Activity for schedule ${index + 1}`}
                      />
                    </td>
                    <td role="cell" data-label="Message">
                      <input
                        value={row.message}
                        onChange={(event) => updateRow(index, "message", event.target.value)}
                        placeholder="Have breakfast"
                        aria-label={`Message for schedule ${index + 1}`}
                      />
                    </td>
                    <td role="cell" data-label="Day-specific messages">
                      {Array.isArray(row.dayMessages) && row.dayMessages.length > 0 ? (
                        <details>
                          <summary>{row.dayMessages.length} day entries</summary>
                          {row.dayMessages.map((entry, dayIndex) => (
                            <label key={entry.day} className="preview-day-message">
                              <span>Day {entry.day}</span>
                              <textarea
                                value={entry.message}
                                rows={2}
                                onChange={(event) => {
                                  const updated = row.dayMessages.map((current, currentIndex) =>
                                    currentIndex === dayIndex
                                      ? { ...current, message: event.target.value }
                                      : current
                                  );
                                  updateRow(index, "dayMessages", updated);
                                }}
                              />
                            </label>
                          ))}
                        </details>
                      ) : (
                        <span>Standard message</span>
                      )}
                    </td>
                    <td role="cell" data-label="Start date">
                      <input
                        type="date"
                        value={row.startDate || ""}
                        onChange={(event) => updateRow(index, "startDate", event.target.value)}
                        aria-label={`Start date for schedule ${index + 1}`}
                      />
                    </td>
                    <td role="cell" data-label="Duration (days)">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={row.durationDays ?? 5}
                        onChange={(event) => updateRow(index, "durationDays", event.target.value)}
                        aria-label={`Duration in days for schedule ${index + 1}`}
                      />
                    </td>
                    <td role="cell" data-label="WhatsApp">
                      <label className="whatsapp-toggle">
                        <input
                          type="checkbox"
                          aria-label={`WhatsApp reminders for schedule ${index + 1}`}
                          checked={row.whatsappEnabled}
                          onChange={(event) => updateRow(index, "whatsappEnabled", event.target.checked)}
                        />
                        <span>{row.whatsappEnabled ? "On" : "Off"}</span>
                      </label>
                    </td>
                    <td role="cell">
                      <button className="remove-row-button" aria-label={`Remove schedule ${index + 1}`} onClick={() => removeRow(index)}>
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="preview-footer">
        <div>
          <strong>Nothing is active yet.</strong>
          <p>Schedules will only start being used by the reminder system after you confirm.</p>
        </div>
        <div className="preview-footer-actions">
          <button
            className="preview-cancel-button"
            onClick={() => navigate(`/patients/${patientId}`)}
          >
            Cancel
          </button>
          <button
            className="confirm-plan-button"
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? "Activating..." : "✓ Confirm & Activate"}
          </button>
        </div>
      </div>
    </main>
  );
}

export default NutritionPlanPreview;
