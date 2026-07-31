import { useEffect, useState } from "react";

const API_BASE = "/api";

const EMPTY_FORM = {
  projectName: "",
  startDate: "",
  endDate: "",
  status: "Not Started",
  projectManagerID: "",
};

function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [managers, setManagers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // NEW: edit mode
  const [isEditing, setIsEditing] = useState(false);

  // ---------------- FETCH PROJECTS ----------------
  async function fetchProjects() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE}/projects`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      const projectRows = Array.isArray(data) ? data : [];
      setProjects(projectRows);
      setFilteredProjects(projectRows);
    } catch (err) {
      setError(err.message || "Something went wrong while loading projects.");
    } finally {
      setLoading(false);
    }
  }

  async function fetchManagers() {

  try {

    const token = localStorage.getItem("token");

    const response = await fetch(
      `${API_BASE}/project-managers`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    setManagers(Array.isArray(data) ? data : []);

  } catch (err) {

    console.log(err);

  }

}

 useEffect(() => {

    fetchProjects();

    fetchManagers();

}, []);
  // ---------------- FILTER / SEARCH ----------------
  useEffect(() => {
    let rows = [...projects];

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      rows = rows.filter(
        (project) =>
          String(project.projectID).toLowerCase().includes(q) ||
          (project.projectName || "").toLowerCase().includes(q) ||
          (project.status || "").toLowerCase().includes(q)
      );
    }

    if (statusFilter !== "All") {
      rows = rows.filter((project) => project.status === statusFilter);
    }

    setFilteredProjects(rows);
  }, [projects, searchTerm, statusFilter]);

  // ---------------- FORM HANDLERS ----------------
  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function resetForm() {
    setFormData(EMPTY_FORM);
    setFormError("");
    setIsEditing(false);
  }
// ---------------- ADD / UPDATE SUBMIT ----------------
async function handleSubmit(e) {
  e.preventDefault();
  setFormError("");
  setSuccessMsg("");

  if (!formData.projectName.trim()) {
    setFormError("Project Name is required.");
    return;
  }

  if (!formData.startDate) {
    setFormError("Start Date is required.");
    return;
  }

  if (!formData.endDate) {
    setFormError("End Date is required.");
    return;
  }
  if (!formData.projectManagerID) {
    setFormError("Please select Project Manager.");
    return;
}

const payload = {

    projectName: formData.projectName.trim(),

    startDate: formData.startDate,

    endDate: formData.endDate,

    status: formData.status,

    projectManagerID: Number(formData.projectManagerID)

};

  try {
    const token = localStorage.getItem("token");

    // EDIT MODE => PUT
    if (isEditing) {
      const response = await fetch(
        `${API_BASE}/projects/${formData.projectID}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("token");
        window.location.reload();
        return;
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.detail || result?.message || "Failed to update project"
        );
      }

      setSuccessMsg("Project updated successfully.");
    } else {
      // ADD MODE => POST
      const response = await fetch(`${API_BASE}/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        window.location.reload();
        return;
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.detail || result?.message || "Failed to add project"
        );
      }

      setSuccessMsg("Project added successfully.");
    }

    resetForm();
    setShowForm(false);
    fetchProjects();

  } catch (err) {
    setFormError(
      err.message ||
        `Something went wrong while ${
          isEditing ? "updating" : "saving"
        } project.`
    );
  }
}
  // ---------------- EDIT ----------------
  function handleEdit(project) {
    setFormData({

      projectID: project.projectID ?? "",

      projectName: project.projectName ?? "",

      startDate: project.startDate ?? "",

      endDate: project.endDate ?? "",

      status: project.status ?? "Not Started",

      projectManagerID: project.projectManagerID ?? ""

});

    setIsEditing(true);
    setShowForm(true);
    setFormError("");
    setSuccessMsg("");
  }

  // ---------------- DELETE ----------------
async function handleDelete(projectID) {
  const confirmDelete = window.confirm(
    `Are you sure you want to delete Project ID ${projectID}?`
  );

  if (!confirmDelete) return;

  try {
    setError("");
    setSuccessMsg("");

    const token = localStorage.getItem("token");

    const response = await fetch(`${API_BASE}/projects/${projectID}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401) {
      localStorage.removeItem("token");
      window.location.reload();
      return;
    }

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result?.detail || result?.message || "Failed to delete project"
      );
    }

    setSuccessMsg("Project deleted successfully.");
    fetchProjects();

  } catch (err) {
    setError(
      err.message || "Something went wrong while deleting project."
    );
  }
}

  // ---------------- STATUS BADGE ----------------
  function getStatusClass(status) {
  switch (status) {
    case "Completed":
      return "status-badge status-completed";
    case "In Progress":
      return "status-badge status-progress";
    case "Not Started":
      return "status-badge status-pending";
    // Naye status ke classes:
    case "Under Review":
      return "status-badge status-review"; 
    case "On Hold":
    case "Blocked":
      return "status-badge status-hold";
    case "Cancelled":
      return "status-badge status-cancelled";
    default:
      return "status-badge";
  }
}

  return (
    <main className="projects-page">
      <style>{styles}</style>

      {/* Hero */}
      <section className="project-hero">
        <div>
          <p className="project-eyebrow">Project Tracking System</p>
          <h1>Projects</h1>
          <p className="project-subtitle">
            Manage project records from <code>project_master</code>.
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={() => {
            setShowForm((prev) => !prev);
            if (!showForm) {
              resetForm();
            }
            setFormError("");
            setSuccessMsg("");
          }}
        >
          {showForm ? "Close Form" : "+ Add Project"}
        </button>
      </section>

      {/* Summary Cards */}
      <section className="summary-grid">
        <div className="summary-card">
          <p>Total Projects</p>
          <h3>{projects.length}</h3>
        </div>

        <div className="summary-card">
          <p>Completed</p>
          <h3>{projects.filter((p) => p.status === "Completed").length}</h3>
        </div>

        <div className="summary-card">
          <p>In Progress</p>
          <h3>{projects.filter((p) => p.status === "In Progress").length}</h3>
        </div>

        <div className="summary-card">
          <p>Not Started</p>
          <h3>{projects.filter((p) => p.status === "Not Started").length}</h3>
        </div>
      </section>

      {/* States */}
      {loading && <div className="state-card info">Loading projects...</div>}
      {error && <div className="state-card error">{error}</div>}
      {successMsg && <div className="state-card success">{successMsg}</div>}

      {/* Add / Edit Form */}
      {showForm && (
        <section className="form-card">
          <div className="card-head">
            <div>
              <h2>{isEditing ? "Edit Project" : "Add Project"}</h2>
              <p>
                {isEditing
                  ? "Update project details."
                  : "Enter project details to save them into the backend."}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="project-form">
            <div className="form-grid">

              <label className="form-field">
                <span>Project Name *</span>
                <input
                  type="text"
                  name="projectName"
                  value={formData.projectName}
                  onChange={handleChange}
                  placeholder="Website Development"
                />
              </label>

              <label className="form-field">
                <span>Start Date *</span>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                />
              </label>

              <label className="form-field">
                <span>End Date *</span>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                />
              </label>
              <label className="form-field">

<span>Project Manager</span>

<select

name="projectManagerID"

value={formData.projectManagerID}

onChange={handleChange}

>

<option value="">

Select Project Manager

</option>

{

managers.map((manager)=>(

<option

key={manager.projectManagerID}

value={manager.projectManagerID}

>

{manager.projectManagerName}

</option>

))

}

</select>

</label>

              <label className="form-field full-width">
                <span>Status</span>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Under Review">Under Review</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Blocked">Blocked</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </label>
            </div>

            {formError && <p className="form-error">{formError}</p>}

            <div className="form-actions">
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
              <button type="submit" className="primary-btn">
                {isEditing ? "Update Project" : "Save Project"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Table Section */}
      <section className="table-card">
        <div className="card-head table-head">
          <div>
            <h2>Project Records</h2>
            <p>
              Showing <strong>{filteredProjects.length}</strong> of{" "}
              <strong>{projects.length}</strong> projects
            </p>
          </div>

          <div className="table-tools">
            <input
              type="text"
              className="search-input"
              placeholder="Search by ID, name or status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="project-table">
            <thead>
              <tr>
                <th>Project ID</th>
                <th>Project Name</th>
                <th>Project Manager</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {!loading && filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-row">
                    No projects found. Add one using the form above.
                  </td>
                </tr>
              ) : (
                filteredProjects.map((project) => (
                  <tr key={project.projectID}>
                    <td>{project.projectID}</td>
                    <td>{project.projectName || "-"}</td>
                    <td>

{

managers.find(

m=>m.projectManagerID===project.projectManagerID

)?.projectManagerName || "-"

}

</td>
                    <td>{project.startDate || "-"}</td>
                    <td>{project.endDate || "-"}</td>
                    <td>
                      <span className={getStatusClass(project.status)}>
                        {project.status || "-"}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(project)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(project.projectID)}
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

.projects-page {
  min-height: 100vh;
  padding: 28px;
  background:
    radial-gradient(circle at top right, rgba(59, 130, 246, 0.10), transparent 22%),
    linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%);
  font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #0f172a;
}

/* HERO */
.project-hero {
  max-width: 1240px;
  margin: 0 auto 24px;
  padding: 28px 30px;
  border-radius: 24px;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #1d4ed8 100%);
  color: #fff;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.18);
}

.project-eyebrow {
  margin: 0 0 10px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #bfdbfe;
}

.project-hero h1 {
  margin: 0;
  font-size: 34px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.status-review {
  background: #e0e7ff;
  color: #4338ca; /* Indigo/Purple color */
}

.status-hold {
  background: #ffedd5;
  color: #c2410c; /* Orange color */
}

.status-cancelled {
  background: #fee2e2;
  color: #b91c1c; /* Red color */
}
  
.project-subtitle {
  margin: 10px 0 0;
  color: #dbeafe;
  font-size: 14px;
}

/* SUMMARY */
.summary-grid {
  max-width: 1240px;
  margin: 0 auto 24px;
  display: grid;
  grid-template-columns: repeat(4, minmax(180px, 1fr));
  gap: 16px;
}

.summary-card {
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 16px 35px rgba(15, 23, 42, 0.07);
}

.summary-card p {
  margin: 0;
  font-size: 13px;
  color: #64748b;
  font-weight: 600;
}

.summary-card h3 {
  margin: 12px 0 0;
  font-size: 30px;
  font-weight: 800;
  color: #0f172a;
}

/* STATES */
.state-card {
  max-width: 1240px;
  margin: 0 auto 16px;
  padding: 14px 18px;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 600;
}

.state-card.info {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
}

.state-card.error {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}

.state-card.success {
  background: #ecfdf5;
  color: #047857;
  border: 1px solid #a7f3d0;
}

/* CARDS */
.form-card,
.table-card {
  max-width: 1240px;
  margin: 0 auto 24px;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: 24px;
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}

.card-head {
  padding: 22px 24px;
  border-bottom: 1px solid #eef2f7;
}

.card-head h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
}

.card-head p {
  margin: 6px 0 0;
  color: #64748b;
  font-size: 14px;
}

/* FORM */
.project-form {
  padding: 24px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(240px, 1fr));
  gap: 18px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-field.full-width {
  grid-column: 1 / -1;
}

.form-field span {
  font-size: 13px;
  font-weight: 700;
  color: #334155;
}

.form-field input,
.form-field select {
  height: 46px;
  border-radius: 14px;
  border: 1px solid #cbd5e1;
  background: #fff;
  padding: 0 14px;
  font-size: 14px;
  color: #0f172a;
  outline: none;
  transition: 0.2s ease;
}

.form-field input:focus,
.form-field select:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
}

.form-error {
  margin: 16px 0 0;
  color: #b91c1c;
  font-size: 14px;
  font-weight: 600;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

/* BUTTONS */
.primary-btn,
.secondary-btn,
.edit-btn,
.delete-btn {
  border: none;
  border-radius: 14px;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s ease;
}

.primary-btn {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #fff;
  box-shadow: 0 12px 28px rgba(37, 99, 235, 0.28);
}

.primary-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 16px 32px rgba(37, 99, 235, 0.32);
}

.secondary-btn {
  background: #fff;
  color: #334155;
  border: 1px solid #cbd5e1;
}

.secondary-btn:hover {
  background: #f8fafc;
}

.edit-btn {
  background: #facc15;
  color: #1f2937;
}

.delete-btn {
  background: #ef4444;
  color: #fff;
}

/* TABLE */
.table-head {
  display: flex;
  justify-content: space-between;
  gap: 18px;
  align-items: center;
  flex-wrap: wrap;
}

.table-tools {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.search-input,
.filter-select {
  height: 44px;
  border-radius: 14px;
  border: 1px solid #cbd5e1;
  padding: 0 14px;
  font-size: 14px;
  outline: none;
  background: #fff;
}

.search-input {
  min-width: 260px;
}

.search-input:focus,
.filter-select:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
}

.table-wrapper {
  overflow-x: auto;
}

.project-table {
  width: 100%;
  border-collapse: collapse;
}

.project-table thead th {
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

.project-table tbody td {
  padding: 18px 20px;
  border-bottom: 1px solid #eef2f7;
  font-size: 14px;
  color: #0f172a;
}

.project-table tbody tr:hover {
  background: #f8fbff;
}

.empty-row {
  text-align: center;
  color: #94a3b8;
  padding: 40px 16px !important;
}

/* STATUS BADGE */
.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 110px;
  padding: 8px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.status-completed {
  background: #dcfce7;
  color: #166534;
}

.status-progress {
  background: #dbeafe;
  color: #1d4ed8;
}

.status-pending {
  background: #fef3c7;
  color: #92400e;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

/* RESPONSIVE */
@media (max-width: 1024px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(180px, 1fr));
  }
}

@media (max-width: 900px) {
  .project-hero {
    flex-direction: column;
    align-items: flex-start;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .table-head {
    align-items: flex-start;
  }
}

@media (max-width: 640px) {
  .projects-page {
    padding: 16px;
  }

  .project-hero {
    padding: 20px;
  }

  .project-hero h1 {
    font-size: 28px;
  }

  .summary-grid {
    grid-template-columns: 1fr;
  }

  .card-head,
  .project-form {
    padding: 18px;
  }

  .search-input {
    min-width: 100%;
  }

  .project-table thead th,
  .project-table tbody td {
    padding: 14px 12px;
  }

  .action-buttons {
    flex-direction: column;
  }
}
`;

export default ProjectsPage;