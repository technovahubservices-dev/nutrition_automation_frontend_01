import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { deleteNutritionPlan, getPlanPatient } from "../api/nutritionPlans";
import AppIcon from "../components/AppIcon";
import { useAutomationFeedback } from "../components/useAutomationFeedback.js";
import "./NutritionPlans.css";

function NutritionPlans() {
  const { confirmDelete, setNotice } = useAutomationFeedback();
  const navigate = useNavigate();

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const latestLoad = useRef(0);

  const loadPlans = useCallback(async () => {
    const requestId = ++latestLoad.current;
    try {
      setLoading(true);
      setError("");
      setDeleteError("");

      const response = await api.get("/nutrition-plans");
      if (requestId !== latestLoad.current) return;

      const planList = Array.isArray(response.data)
        ? response.data
        : response.data?.plans || [];

      setPlans(planList);
    } catch (err) {
      if (requestId !== latestLoad.current) return;
      if (err.response?.status === 401) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("admin");
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Failed to load nutrition plans"
      );
    } finally {
      if (requestId === latestLoad.current) setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadPlans(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadPlans]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const getFileLabel = (fileType) => {
    if (fileType === "excel") return "Excel";
    if (fileType === "pdf") return "PDF";
    if (fileType === "csv") return "CSV";
    return fileType || "—";
  };

  const getStatusLabel = (status) => {
    if (status === "processed") return "Confirmed";
    if (status === "uploaded") return "Uploaded";
    if (status === "failed") return "Failed";
    return status || "Unknown";
  };

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    navigate("/login");
  };

  const handleDelete = async (plan) => {
    if (deletingId || !await confirmDelete(
      "Delete nutrition plan",
      `Delete "${plan.fileName}"? Its active schedules will be disabled. Schedules and reminder history will be kept.`
    )) return;

    setDeletingId(plan._id);
    setDeleteError("");
    try {
      await deleteNutritionPlan(api, plan._id, setPlans);
      setNotice({ message: "Nutrition plan deleted." });
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }
      setDeleteError(err.response?.data?.message || err.message || "Failed to delete nutrition plan");
    } finally {
      setDeletingId(null);
    }
  };

  return (
      <main className="nutrition-plans-main">
        <div className="page-header">
          <div>
            <h1>Nutrition Plans</h1>
            <p>
              Manage uploaded and confirmed patient
              nutrition plans.
            </p>
          </div>

          <button
            className="refresh-button"
            onClick={loadPlans}
            disabled={loading || Boolean(deletingId)}
          >
            <AppIcon name="refresh" /> Refresh
          </button>
        </div>

        {deleteError && <div className="plans-error plans-delete-error" role="alert">{deleteError}</div>}
        {loading ? (
          <div className="plans-state" role="status">
            <div className="loading-spinner"></div>
            <p>Loading nutrition plans...</p>
          </div>
        ) : error ? (
          <div className="plans-error" role="alert">
            {error}
          </div>
        ) : plans.length === 0 ? (
          <div className="empty-plans">
            <div className="empty-icon"><AppIcon name="plans" /></div>

            <h2>No nutrition plans</h2>

            <p>
              Upload a nutrition plan from a
              patient's details page.
            </p>

            <button
              onClick={() => navigate("/patients")}
            >
              Go to Patients
            </button>
          </div>
        ) : (
          <div className="plans-card">
            <div className="plans-card-header">
              <div>
                <h2>All Nutrition Plans</h2>
                <span>
                  {plans.length} plan
                  {plans.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>

            <div className="plans-table-wrapper" tabIndex={0} role="region" aria-label="Nutrition plans table">
              <table className="plans-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>File</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Uploaded</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {plans.map((plan) => {
                    const patient = getPlanPatient(plan);
                    return (
                      <tr key={plan._id}>
                        <td>
                          <div className="patient-cell">
                            <div className="patient-avatar">
                              {(patient?.name || "P")
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <div>
                              <strong>
                                {patient?.name ||
                                  "Unknown Patient"}
                              </strong>

                              <span>
                                {patient?.phone ||
                                  "—"}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="file-cell">
                            <span className="file-icon">
                              {plan.fileType === "excel" ? "XLS" : plan.fileType?.toUpperCase() || "FILE"}
                            </span>

                            <span
                              className="file-name"
                              title={plan.fileName}
                            >
                              {plan.fileName}
                            </span>
                          </div>
                        </td>

                        <td>
                          {getFileLabel(plan.fileType)}
                        </td>

                        <td>
                          <span
                            className={`status-badge status-${plan.status}`}
                          >
                            <span className="status-dot"></span>
                            {getStatusLabel(
                              plan.status
                            )}
                          </span>
                        </td>

                        <td>
                          {formatDate(
                            plan.uploadedAt ||
                              plan.createdAt
                          )}
                        </td>

                        <td>
                          <div className="plan-actions">
                            {patient ? (
                              <button
                                className="view-patient-button"
                                onClick={() => navigate(`/patients/${patient._id}`)}
                              >
                                View Patient
                              </button>
                            ) : (
                              <span className="patient-unavailable">Patient unavailable</span>
                            )}
                            <button
                              className="delete-plan-button"
                              disabled={Boolean(deletingId)}
                              onClick={() => handleDelete(plan)}
                            >
                              {deletingId === plan._id ? "Deleting…" : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
  );
}

export default NutritionPlans;
