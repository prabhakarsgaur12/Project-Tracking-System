import { useEffect, useState } from "react";

const API_BASE = "/api";

const EMPTY_FORM = {
  projectManagerName: "",
  email: "",
  mobileNo: "",
  password: "",
  status: "Active",
};

function ProjectManagersPage() {
  const [projectManagers, setProjectManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isEditing, setIsEditing] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // ---------------- FETCH PROJECT MANAGERS ----------------
  async function fetchProjectManagers() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const res = await fetch(`${API_BASE}/project-managers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (!res.ok) throw new Error("Failed to fetch project managers");

      const data = await res.json();
      setProjectManagers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load project managers.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProjectManagers();
  }, []);

  // ---------------- FORM HELPERS ----------------
  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function resetForm() {
    setFormData(EMPTY_FORM);
    setIsEditing(false);
  }

  // ---------------- CREATE ----------------
  async function handleAddPM(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API_BASE}/project-managers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          projectManagerName: formData.projectManagerName,
          email: formData.email,
          mobileNo: formData.mobileNo,
          password: formData.password,
          status: formData.status,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to add project manager");
      }

      setSuccessMsg("Project Manager added successfully.");
      resetForm();
      setShowForm(false);
      fetchProjectManagers();
    } catch (err) {
      setError(err.message || "Failed to add project manager.");
    }
  }

  // ---------------- DELETE ----------------
  async function handleDeletePM(pmID) {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete project manager ID ${pmID}?`
    );
    if (!confirmDelete) return;

    try {
      setError("");
      setSuccessMsg("");

      const token = localStorage.getItem("token");

      const res = await fetch(`${API_BASE}/project-managers/${pmID}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to delete project manager");
      }

      setSuccessMsg("Project Manager deleted successfully.");
      fetchProjectManagers();
    } catch (err) {
      setError(err.message || "Failed to delete project manager.");
    }
  }

  // ---------------- EDIT BUTTON CLICK ----------------
  function handleEditClick(pm) {
    setFormData({
      projectManagerID: pm.projectManagerID,
      projectManagerName: pm.projectManagerName,
      email: pm.email,
      mobileNo: pm.mobileNo,
      password: "", // Kept empty so they can type a new one if they want
      status: pm.status || "Active",
    });
    setIsEditing(true);
    setShowForm(true);
    setError("");
    setSuccessMsg("");
  }

  // ---------------- UPDATE ----------------
  async function handleUpdatePM(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    try {
      const token = localStorage.getItem("token");

      // Build payload dynamically so we only send password if they typed a new one
      // (Adjust this logic if your backend explicitly requires the password field every time)
      const payload = {
        projectManagerID: Number(formData.projectManagerID),
        projectManagerName: formData.projectManagerName,
        email: formData.email,
        mobileNo: formData.mobileNo,
        status: formData.status,
      };

      if (formData.password) {
        payload.password = formData.password;
      }

      const res = await fetch(
        `${API_BASE}/project-managers/${formData.projectManagerID}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (res.status === 401) {
        localStorage.removeItem("token");
        window.location.reload();
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.detail || data.message || "Failed to update project manager"
        );
      }

      setSuccessMsg("Project Manager updated successfully.");
      resetForm();
      setShowForm(false);
      fetchProjectManagers();
    } catch (err) {
      setError(
        err.message ||
          "Update failed. Make sure backend PUT /project-managers/{id} exists."
      );
    }
  }

  return (
    <main className="custom-page-container">
      <style>{styles}</style>

      {/* HERO */}
      <section className="page-hero">
        <div>
          <p className="page-eyebrow">Project Tracking System</p>
          <h1>Project Managers</h1>
          <p className="page-subtitle">
            Manage project manager records from backend API.
          </p>
        </div>

        <div className="hero-actions">
          <button className="primary-btn" onClick={fetchProjectManagers}>
            Refresh Managers
          </button>

          <button
            className="secondary-btn"
            onClick={() => {
              if (showForm && !isEditing) {
                setShowForm(false);
                resetForm();
              } else {
                resetForm();
                setShowForm(true);
              }
            }}
          >
            {showForm && !isEditing ? "Close Form" : "+ Add Manager"}
          </button>
        </div>
      </section>

      {/* STATE MESSAGES */}
      {loading && <div className="state-card info">Loading project managers...</div>}
      {error && <div className="state-card error">{error}</div>}
      {successMsg && <div className="state-card success">{successMsg}</div>}

      {/* FORM SECTION */}
      {showForm && (
        <section className="form-card">
          <div className="table-head">
            <h2>{isEditing ? "Edit Project Manager" : "Add Project Manager"}</h2>
            <p>
              {isEditing
                ? "Update project manager details"
                : "Create a new project manager record"}
            </p>
          </div>

          <form
            className="data-form"
            onSubmit={isEditing ? handleUpdatePM : handleAddPM}
          >
            <input
              type="text"
              name="projectManagerName"
              placeholder="Project Manager Name"
              value={formData.projectManagerName}
              onChange={handleChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="mobileNo"
              placeholder="Mobile No"
              value={formData.mobileNo}
              onChange={handleChange}
              required
            />
            
            {/* Always visible, but only required when adding a new PM */}
            <input
              type="password"
              name="password"
              placeholder={isEditing ? "New Password (leave blank to keep current)" : "Password"}
              value={formData.password}
              onChange={handleChange}
              required={!isEditing}
            />

            <select 
              name="status" 
              value={formData.status} 
              onChange={handleChange}
              className="status-select"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <div className="form-actions">
              <button type="submit" className="primary-btn">
                {isEditing ? "Update Manager" : "Add Manager"}
              </button>

              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* TABLE SECTION */}
      <section className="table-card">
        <div className="table-head">
          <h2>Project Managers List</h2>
          <p>All records from project_managers table</p>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile No</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {!loading && projectManagers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-row">
                    No project managers found
                  </td>
                </tr>
              ) : (
                projectManagers.map((pm) => (
                  <tr key={pm.projectManagerID}>
                    <td>{pm.projectManagerID}</td>
                    <td>{pm.projectManagerName}</td>
                    <td>{pm.email}</td>
                    <td>{pm.mobileNo}</td>
                    <td>
                        <span className={`status-badge ${pm.status?.toLowerCase() === 'active' ? 'active-status' : 'inactive-status'}`}>
                            {pm.status}
                        </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-btn"
                          onClick={() => handleEditClick(pm)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeletePM(pm.projectManagerID)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

const styles = `
* {
  box-sizing: border-box;
}

.custom-page-container {
  min-height: 100vh;
  padding: 28px;
  background:
    radial-gradient(circle at top right, rgba(37, 99, 235, 0.12), transparent 22%),
    linear-gradient(180deg, #eff6ff 0%, #f8fafc 100%);
  font-family: Inter, system-ui, sans-serif;
  color: #0f172a;
}

.page-hero {
  max-width: 1200px;
  margin: 0 auto 24px;
  padding: 28px 30px;
  border-radius: 24px;
  background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #2563eb 100%);
  color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.page-eyebrow {
  margin: 0 0 10px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #bfdbfe;
}

.page-hero h1 {
  margin: 0;
  font-size: 34px;
  font-weight: 800;
}

.page-subtitle {
  margin: 10px 0 0;
  color: #dbeafe;
  font-size: 14px;
}

.hero-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.primary-btn,
.secondary-btn,
.edit-btn,
.delete-btn {
  border: none;
  border-radius: 12px;
  padding: 10px 14px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s ease;
}

.primary-btn {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: #fff;
}

.primary-btn:hover {
  transform: translateY(-1px);
}

.secondary-btn {
  background: #e2e8f0;
  color: #0f172a;
}

.secondary-btn:hover {
  background: #cbd5e1;
}

.edit-btn {
  background: #facc15;
  color: #1f2937;
}

.delete-btn {
  background: #ef4444;
  color: white;
}

.state-card {
  max-width: 1200px;
  margin: 0 auto 16px;
  padding: 14px 18px;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 600;
}

.state-card.info {
  background: #dbeafe;
  color: #1d4ed8;
}

.state-card.error {
  background: #fef2f2;
  color: #b91c1c;
}

.state-card.success {
  background: #ecfdf5;
  color: #047857;
}

.form-card,
.table-card {
  max-width: 1200px;
  margin: 0 auto 24px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24px;
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}

.table-head {
  padding: 22px 24px;
  border-bottom: 1px solid #eef2f7;
}

.table-head h2 {
  margin: 0;
  font-size: 22px;
}

.table-head p {
  margin: 6px 0 0;
  color: #64748b;
}

.data-form {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  padding: 24px;
}

.data-form input,
.status-select {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  font-size: 14px;
  outline: none;
  background-color: #fff;
  color: #0f172a;
}

.data-form input:focus,
.status-select:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.form-actions {
  grid-column: 1 / -1;
  display: flex;
  gap: 12px;
}

.table-wrapper {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table thead th {
  text-align: left;
  padding: 16px 20px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #64748b;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.data-table tbody td {
  padding: 18px 20px;
  border-bottom: 1px solid #eef2f7;
  font-size: 14px;
}

.status-badge {
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 700;
}
.active-status {
    background-color: #dcfce7;
    color: #166534;
}
.inactive-status {
    background-color: #f3f4f6;
    color: #374151;
}

.empty-row {
  text-align: center;
  color: #94a3b8;
  padding: 30px !important;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

@media (max-width: 768px) {
  .custom-page-container {
    padding: 16px;
  }

  .page-hero {
    padding: 20px;
  }

  .page-hero h1 {
    font-size: 28px;
  }

  .data-form {
    grid-template-columns: 1fr;
  }

  .action-buttons {
    flex-direction: column;
  }
}
`;

export default ProjectManagersPage;