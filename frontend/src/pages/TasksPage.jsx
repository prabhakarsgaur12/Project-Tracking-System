import { useEffect, useState } from "react";

const API_BASE = "/api";

const STATUS_OPTIONS = ["To Do", "In Progress", "In Review", "Blocked", "On Hold", "Completed", "Cancelled"];
const PRIORITY_OPTIONS = ["Low", "Medium", "High", "Critical"];

const EMPTY_FORM = {
  projectID: "",
  taskName: "",
  status: "To Do",
  developerID: "",
  priority: "Medium",
};

function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [developers, setDevelopers] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isEditing, setIsEditing] = useState(false);

  // ---------------- FETCH ALL DATA ----------------
  async function fetchData() {
    try {
      setLoading(true);
      setError("");
      
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
      
      const [pRes, tRes, dRes] = await Promise.all([
        fetch(`${API_BASE}/projects`, { headers }),
        fetch(`${API_BASE}/project_tasks`, { headers }),
        fetch(`${API_BASE}/developers`, { headers }) 
      ]);
      
      if (!tRes.ok) throw new Error("Failed to fetch tasks");
      
      const tasksData = await tRes.json();
      const projectsData = await pRes.json();
      const developersData = await dRes.json();

      setProjects(Array.isArray(projectsData) ? projectsData : []);
      setTasks(Array.isArray(tasksData) ? tasksData : []);
      setDevelopers(Array.isArray(developersData) ? developersData : []);
      
    } catch (err) {
      setError(err.message || "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { 
    fetchData(); 
  }, []);

  // ---------------- FORM HELPERS ----------------
  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function resetForm() { 
    setFormData(EMPTY_FORM); 
    setIsEditing(false); 
  }

  // ---------------- CREATE / UPDATE ----------------
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const payload = {
      projectID: Number(formData.projectID),
      taskName: formData.taskName,
      status: formData.status,
      developerID: formData.developerID ? Number(formData.developerID) : null,
      priority: formData.priority || "Medium",
    };

    try {
      const token = localStorage.getItem("token");
      const url = isEditing ? `${API_BASE}/tasks/${formData.taskID}` : `${API_BASE}/tasks`;
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.detail || data.message || "Failed to save task.");
      }
      
      setSuccessMsg(`Task ${isEditing ? 'updated' : 'added'} successfully.`);
      setShowForm(false);
      resetForm();
      fetchData();
    } catch (err) { 
      setError(err.message); 
    }
  }

  // ---------------- DELETE ----------------
  async function handleDelete(taskID) {
    const confirmDelete = window.confirm("Are you sure you want to delete this task?");
    if (!confirmDelete) return;

    try {
      setError("");
      setSuccessMsg("");
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE}/tasks/${taskID}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || "Failed to delete task.");
      }

      setSuccessMsg("Task deleted successfully.");
      fetchData();
    } catch (err) {
      setError(err.message);
    }
  }

  // ---------------- EDIT BUTTON CLICK ----------------
  function handleEdit(task) {
    setFormData({
      taskID: task.taskID,
      projectID: task.projectID,
      taskName: task.taskName,
      status: task.status,
      developerID: task.developerID || "",
      priority: task.priority || "Medium",
    });
    setIsEditing(true);
    setShowForm(true);
    setError("");
    setSuccessMsg("");
  }

  // ---------------- STATUS BADGE HELPER ----------------
  function getStatusClass(status) {
    switch (status) {
      case "To Do": return "status-todo";
      case "In Progress": return "status-progress";
      case "In Review": return "status-review";
      case "Blocked": return "status-blocked";
      case "On Hold": return "status-hold";
      case "Completed": return "status-completed";
      case "Cancelled": return "status-cancelled";
      default: return "status-todo";
    }
  }

  return (
    <main className="custom-page-container">
      <style>{styles}</style>

      {/* HERO SECTION */}
      <section className="page-hero">
        <div>
          <p className="page-eyebrow">Project Tracking System</p>
          <h1>Tasks</h1>
          <p className="page-subtitle">
            Create, assign, and manage tasks for your developers.
          </p>
        </div>

        <div className="hero-actions">
          <button className="primary-btn" onClick={fetchData}>
            Refresh Tasks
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
            {showForm && !isEditing ? "Close Form" : "+ Add Task"}
          </button>
        </div>
      </section>

      {/* STATE MESSAGES */}
      {loading && <div className="state-card info">Loading tasks...</div>}
      {error && <div className="state-card error">{error}</div>}
      {successMsg && <div className="state-card success">{successMsg}</div>}

      {/* FORM SECTION */}
      {showForm && (
        <section className="form-card">
          <div className="table-head">
            <h2>{isEditing ? "Edit Task" : "Add Task"}</h2>
            <p>
              {isEditing
                ? "Update task details and assignment"
                : "Create a new task record"}
            </p>
          </div>

          <form className="data-form" onSubmit={handleSubmit}>
            <input
              type="text"
              name="taskName"
              placeholder="Task Name"
              value={formData.taskName}
              onChange={handleChange}
              required
            />

            <select 
              name="projectID" 
              value={formData.projectID} 
              onChange={handleChange} 
              className="status-select" 
              required
            >
              <option value="" disabled>Select Project *</option>
              {projects.map((p) => (
                <option key={p.projectID} value={p.projectID}>{p.projectName}</option>
              ))}
            </select>

            <select 
              name="developerID" 
              value={formData.developerID} 
              onChange={handleChange} 
              className="status-select"
            >
              <option value="">Unassigned (Developer)</option>
              {developers.map((d) => (
                <option key={d.developerID} value={d.developerID}>{d.developerName}</option>
              ))}
            </select>

            <select 
              name="status" 
              value={formData.status} 
              onChange={handleChange} 
              className="status-select"
            >
              <option value="" disabled>Status</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>

            <select 
              name="priority" 
              value={formData.priority} 
              onChange={handleChange} 
              className="status-select"
            >
              <option value="" disabled>Priority</option>
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>

            <div className="form-actions">
              <button type="submit" className="primary-btn">
                {isEditing ? "Update Task" : "Save Task"}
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
          <h2>Tasks List</h2>
          <p>All records from tasks table</p>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Task</th>
                <th>Status</th>
                <th>Developer</th>
                <th>Priority</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {!loading && tasks.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-row">
                    No tasks found
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr key={task.taskID}>
                    <td>{task.taskID}</td>
                    <td>{task.taskName}</td>
                    <td>
                      <span className={`status-badge ${getStatusClass(task.status)}`}>
                        {task.status}
                      </span>
                    </td>
                    <td>{task.developerName || "Unassigned"}</td>
                    <td>{task.priority || "Medium"}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(task)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(task.taskID)}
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

/* Task Specific Status Badges */
.status-badge {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  display: inline-block;
  white-space: nowrap;
}
.status-todo { background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }
.status-progress { background: #dbeafe; color: #1d4ed8; }
.status-review { background: #e0e7ff; color: #4338ca; }
.status-blocked { background: #fee2e2; color: #b91c1c; }
.status-hold { background: #ffedd5; color: #c2410c; }
.status-completed { background: #dcfce7; color: #15803d; }
.status-cancelled { background: #f3f4f6; color: #374151; }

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

export default TasksPage;