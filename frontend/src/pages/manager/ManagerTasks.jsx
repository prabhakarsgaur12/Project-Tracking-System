import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ManagerTasks.css";

const API_BASE = "http://127.0.0.1:8000";

function ManagerTasks() {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [developers, setDevelopers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // dueDate ko state se hata diya gaya hai
  const [formData, setFormData] = useState({
    taskName: "",
    projectID: "",
    developerID: "",
    priority: "Medium",
    status: "Pending",
  });

  const handleAuthError = (status) => {
    if (status === 401) {
      alert("Session expired! Please login again.");
      localStorage.clear();
      navigate("/login"); 
      return true;
    }
    return false;
  };

  function resetForm() {
    setFormData({
      taskName: "",
      projectID: "",
      developerID: "",
      priority: "Medium",
      status: "Pending",
    });
    setIsEditing(false);
    setSelectedTask(null);
    setShowForm(false);
  }

  // ===============================
  // FETCH TASKS
  // ===============================
  async function fetchTasks() {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const managerID = localStorage.getItem("projectManagerID");

      const response = await fetch(`${API_BASE}/manager/tasks/${managerID}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (handleAuthError(response.status)) return;

      const data = await response.json();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Unable to load Tasks.");
    } finally {
      setLoading(false);
    }
  }

  // ===============================
  // FETCH PROJECTS
  // ===============================
  async function fetchProjects() {
    const managerID = localStorage.getItem("projectManagerID");
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE}/manager/projects/${managerID}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (handleAuthError(response.status)) return;

      const data = await response.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch {
      setProjects([]);
    }
  }

  // ===============================
  // FETCH DEVELOPERS
  // ===============================
  async function fetchDevelopers() {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE}/manager/developers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (handleAuthError(response.status)) return;

      const data = await response.json();
      setDevelopers(Array.isArray(data) ? data : []);
    } catch {
      setDevelopers([]);
    }
  }

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    fetchTasks();
    fetchProjects();
    fetchDevelopers();
  }, [navigate]);

  // ===============================
  // SEARCH
  // ===============================
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) =>
      String(task.taskName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(task.projectName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(task.developerName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(task.status || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [tasks, searchTerm]);

  // ===============================
  // SUMMARY
  // ===============================
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => (t.status || "").toLowerCase() === "completed").length;
  const pendingTasks = tasks.filter((t) => (t.status || "").toLowerCase() === "pending").length;
  const progressTasks = tasks.filter((t) => (t.status || "").toLowerCase() === "in progress").length;

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  // ===============================
  // EDIT
  // ===============================
  function handleEdit(task) {
    setIsEditing(true);
    setSelectedTask(task);
    
    setFormData({
      taskID: task.taskID,
      taskName: task.taskName || "",
      projectID: String(task.projectID || ""),
      developerID: String(task.developerID || ""),
      priority: task.priority || "Medium",
      status: task.status || "Pending",
    });
    setShowForm(true);
  }

  // ===============================
  // DELETE
  // ===============================
  async function handleDelete(taskID) {
    if (!window.confirm("Delete this Task?")) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE}/manager/tasks/${taskID}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (handleAuthError(response.status)) return;

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.detail || "Unable to delete task.");
      }

      setSuccessMsg("Task deleted successfully.");
      setTimeout(() => setSuccessMsg(""), 3000);
      fetchTasks();
    } catch (err) {
      setError(err.message || "Unable to delete task.");
      setTimeout(() => setError(""), 3000);
    }
  }

  // ===============================
  // SUBMIT
  // ===============================
  async function handleSubmit(e) {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const url = isEditing
      ? `${API_BASE}/manager/tasks/${selectedTask.taskID}`
      : `${API_BASE}/manager/tasks`;
    const method = isEditing ? "PUT" : "POST";

    const dataToSend = {
      taskName: formData.taskName.trim(),
      projectID: parseInt(formData.projectID, 10),
      developerID: parseInt(formData.developerID, 10),
      priority: formData.priority,
      status: formData.status,
    };

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(dataToSend),
      });

      if (handleAuthError(response.status)) return;

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Failed to save task.");
      }

      setSuccessMsg(isEditing ? "Task Updated Successfully." : "Task Added Successfully.");
      fetchTasks();
      resetForm();

      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      setError(err.message || "Unable to save task.");
      setTimeout(() => setError(""), 3000);
    }
  }

  // ===============================
  // HELPER FUNCTIONS
  // ===============================
  function getStatusClass(status) {
    switch ((status || "").toLowerCase()) {
      case "completed": return "status completed";
      case "pending": return "status pending";
      case "in progress": return "status progress";
      default: return "status";
    }
  }

  return (
    <main className="manager-tasks">
      {/* HERO */}
      <section className="page-hero">
        <div>
          <p className="page-tag">Project Tracking System</p>
          <h1>Task Management</h1>
          <p>Create, assign and manage tasks for your developers.</p>
        </div>
        <button className="primary-btn" onClick={() => setShowForm(true)}>
          + Add Task
        </button>
      </section>

      {/* SUMMARY */}
      <section className="summary-grid">
        <div className="summary-card">
          <h5>Total Tasks</h5>
          <h2>{totalTasks}</h2>
        </div>
        <div className="summary-card">
          <h5>Completed</h5>
          <h2>{completedTasks}</h2>
        </div>
        <div className="summary-card">
          <h5>Pending</h5>
          <h2>{pendingTasks}</h2>
        </div>
        <div className="summary-card">
          <h5>In Progress</h5>
          <h2>{progressTasks}</h2>
        </div>
      </section>

      {/* SEARCH */}
      <section className="toolbar">
        <input
          type="text"
          placeholder="Search Task, Project, or Developer..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </section>

      {loading && <div className="message-card">Loading Tasks...</div>}
      {error && <div className="error-card">{error}</div>}
      {successMsg && <div className="success-card">{successMsg}</div>}

      {/* ADD / UPDATE FORM */}
      {showForm && (
        <section className="form-card">
          <div className="card-head">
            <div>
              <h2>{isEditing ? "Update Task" : "Create New Task"}</h2>
              <p>Assign tasks to developers.</p>
            </div>
          </div>
          <form className="task-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <label className="form-field">
                <span>Task Name</span>
                <input type="text" name="taskName" value={formData.taskName} onChange={handleChange} required />
              </label>

              <label className="form-field">
                <span>Project</span>
                <select name="projectID" value={formData.projectID} onChange={handleChange} required>
                  <option value="">Select Project</option>
                  {projects.map((project) => (
                    <option key={project.projectID} value={project.projectID}>{project.projectName}</option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span>Developer</span>
                <select name="developerID" value={formData.developerID} onChange={handleChange} required>
                  <option value="">Select Developer</option>
                  {developers.map((developer) => (
                    <option key={developer.developerID} value={developer.developerID}>{developer.developerName}</option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span>Priority</span>
                <select name="priority" value={formData.priority} onChange={handleChange}>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </label>

              <label className="form-field">
                <span>Status</span>
                <select name="status" value={formData.status} onChange={handleChange}>
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </label>
            </div>

            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={resetForm}>Cancel</button>
              <button type="submit" className="primary-btn">{isEditing ? "Update Task" : "Save Task"}</button>
            </div>
          </form>
        </section>
      )}

      {/* TASK TABLE */}
      <section className="table-card">
        <div className="card-head">
          <div>
            <h2>Assigned Tasks</h2>
            <p>Showing {filteredTasks.length} of {tasks.length} Tasks</p>
          </div>
        </div>
        <div className="table-wrapper">
          <table className="task-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Task</th>
                <th>Project</th>
                <th>Developer</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.length === 0 ? (
                <tr>
                  {/* Hata diye gaye column ke hisaab se colSpan ko 7 kar diya */}
                  <td colSpan="7" className="empty-row">No Tasks Found</td>
                </tr>
              ) : (
                filteredTasks.map((task) => (
                  <tr key={task.taskID}>
                    <td>{task.taskID}</td>
                    <td>{task.taskName}</td>
                    <td>{task.projectName}</td>
                    <td>{task.developerName || "-"}</td>
                    <td>
                      <span className={`priority ${(task.priority || "medium").toLowerCase()}`}>
                        {task.priority || "Medium"}
                      </span>
                    </td>
                    <td>
                      <span className={getStatusClass(task.status)}>{task.status}</span>
                    </td>
                    <td>
                      <button className="edit-btn" onClick={() => handleEdit(task)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDelete(task.taskID)}>Delete</button>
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

export default ManagerTasks;