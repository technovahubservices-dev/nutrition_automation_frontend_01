import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { getReminderStatusLabel, reminderStatusLabels } from "../reminderStatus";
import AppIcon from "../components/AppIcon";
import "./ReminderHistory.css";

function ReminderHistory() {
  const navigate = useNavigate();

  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReminderHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const patientsResponse = await api.get("/customers");

      const patientList = Array.isArray(patientsResponse.data)
        ? patientsResponse.data
        : patientsResponse.data?.customers || [];

      const results = await Promise.all(
        patientList.map(async (patient) => {
          try {
            const response = await api.get(
              `/reminders/customer/${patient._id}`
            );

            const patientReminders = Array.isArray(response.data)
              ? response.data
              : response.data?.reminders || [];

            return patientReminders.map((reminder) => ({
              ...reminder,
              patient
            }));
          } catch {
            return [];
          }
        })
      );

      setReminders(results.flat());
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("admin");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          "Failed to load reminder history"
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadReminderHistory(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadReminderHistory]);

  const sortedReminders = useMemo(() => {
    return [...reminders].sort(
      (a, b) =>
        new Date(b.triggeredAt || b.createdAt || 0) -
        new Date(a.triggeredAt || a.createdAt || 0)
    );
  }, [reminders]);

  const formatDateTime = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "—";
    }

    return date.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  return (
      <main className="reminder-main">
        <header className="reminder-header">
          <div>
            <h1>Reminder History</h1>
            <p>
              Track automated nutrition reminders and their current
              delivery status.
            </p>
          </div>

          <button
            className="refresh-button"
            onClick={loadReminderHistory}
            disabled={loading}
          >
            <AppIcon name="refresh" /> Refresh
          </button>
        </header>

        <section className="reminder-stats" aria-label="Reminder totals">
          <div className="reminder-stat-card">
            <span>Total Reminders</span>
            <strong>{reminders.length}</strong>
          </div>

          {Object.entries(reminderStatusLabels).map(([status, label]) => (
            <div className={`reminder-stat-card stat-${status}`} key={status}>
              <span>{label}</span>
              <strong>{reminders.filter((item) => item.status === status).length}</strong>
            </div>
          ))}
        </section>

        {loading ? (
          <div className="reminder-state" role="status">
            <div className="loading-spinner"></div>
            <p>Loading reminder history...</p>
          </div>
        ) : error ? (
          <div className="reminder-error" role="alert">
            {error}
          </div>
        ) : sortedReminders.length === 0 ? (
          <div className="empty-reminder">
            <div className="empty-icon"><AppIcon name="reminders" /></div>
            <h2>No reminder history yet</h2>
            <p>
              Reminder history will appear here when the scheduler
              triggers a nutrition reminder.
            </p>
          </div>
        ) : (
          <section className="reminder-card">
            <div className="reminder-card-header">
              <div>
                <h2>Reminder Activity</h2>
                <span>
                  {sortedReminders.length} reminder
                  {sortedReminders.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>

            <div className="reminder-table-wrapper" tabIndex={0} role="region" aria-label="Reminder activity table">
              <table className="reminder-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Activity</th>
                    <th>Scheduled</th>
                    <th>Triggered At</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {sortedReminders.map((reminder) => (
                    <tr key={reminder._id}>
                      <td>
                        <div className="patient-cell">
                          <div className="patient-avatar">
                            {(reminder.patient?.name || "P")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>
                              {reminder.patient?.name ||
                                "Unknown Patient"}
                            </strong>

                            <span>
                              {reminder.patient?.phone || "—"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="activity-cell">
                          <strong>
                            {reminder.scheduleId?.activity ||
                              "Reminder"}
                          </strong>

                          <span>
                            {reminder.scheduleId?.message || "—"}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className="scheduled-time">
                          {reminder.scheduleId?.time || "—"}
                        </span>
                      </td>

                      <td>
                        <span className="triggered-time">
                          {formatDateTime(reminder.triggeredAt)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`reminder-status status-${reminder.status}`}
                        >
                          {getReminderStatusLabel(reminder.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
  );
}

export default ReminderHistory;
