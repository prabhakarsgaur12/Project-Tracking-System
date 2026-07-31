import { useEffect, useMemo, useState } from "react";
import "./ManagerProjects.css";

const API_BASE = "http://127.0.0.1:8000";

function ManagerProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Naye states modal aur status update ke liye
  const [selectedProject, setSelectedProject] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [updating, setUpdating] = useState(false);

  const managerID = localStorage.getItem("projectManagerID");

  // ================= FETCH PROJECTS API =================
  async function fetchProjects() {
    try {
      setLoading(true);
      setError(""); // Purana error clear karna zaroori hai

      const token = localStorage.getItem("token");

      console.log(`Fetching from URL: ${API_BASE}/manager/projects/${managerID}`);

      const response = await fetch(`${API_BASE}/manager/projects/${managerID}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      });

      if (!response.ok) {
        // Ab error ke sath status code bhi dikhega
        throw new Error(`Unable to load projects (Status Code: ${response.status})`);
      }

      const data = await response.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (managerID) {
      fetchProjects();
    } else {
      setError("Manager ID not found. Please login again.");
      setLoading(false);
    }
  }, [managerID]);

  // ================= FILTER PROJECTS =================
  const filteredProjects = useMemo(() => {
    return projects.filter((project) =>
      String(project.projectName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(project.status || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [projects, searchTerm]);

  const totalProjects = projects.length;
  const activeProjects = projects.filter((p) => (p.status || "").toLowerCase() === "active").length;
  const completedProjects = projects.filter((p) => (p.status || "").toLowerCase() === "completed").length;

  // ================= OPEN UPDATE MODAL =================
  function openUpdateModal(project) {
    setSelectedProject(project);
    setNewStatus(project.status);
  }

  // ================= UPDATE STATUS API =================
  async function handleUpdateStatus() {
    try {
      setUpdating(true);
      const token = localStorage.getItem("token");

      // NOTE: Agar aapke backend mein update ka URL alag hai, toh yahan change karein
      const updateUrl = `${API_BASE}/manager/projects/${selectedProject.projectID}/status`;
      console.log(`Updating status at URL: ${updateUrl}`);

      const response = await fetch(updateUrl, {
        method: "PUT", 
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update status (Status Code: ${response.status})`);
      }

      // Success ke baad modal close aur data refresh
      setSelectedProject(null);
      fetchProjects();
    } catch (err) {
      console.error("Update Error:", err);
      alert("Error: " + err.message);
    } finally {
      setUpdating(false);
    }
  }

  // ================= GET STATUS CLASS =================
  function getStatusClass(status) {
    switch ((status || "").toLowerCase()) {
      case "completed":
        return "status completed";
      case "active":
        return "status active";
      case "pending":
        return "status pending";
      case "in progress":
        return "status progress";
      case "on hold":
        return "status on-hold";
      default:
        return "status default-status";
    }
  }

  return (
    <main className="manager-projects">
      <section className="page-hero">
        <div>
          <p className="page-tag">Project Tracking System</p>
          <h1>My Projects</h1>
          <p>View all projects assigned to you.</p>
        </div>
        <button className="refresh-btn" onClick={fetchProjects}>
          Refresh
        </button>
      </section>

      <section className="summary-grid">
        <div className="summary-card">
          <h5>Total Projects</h5>
          <h2>{totalProjects}</h2>
        </div>
        <div className="summary-card">
          <h5>Active</h5>
          <h2>{activeProjects}</h2>
        </div>
        <div className="summary-card">
          <h5>Completed</h5>
          <h2>{completedProjects}</h2>
        </div>
      </section>

      <section className="toolbar">
        <input
          type="text"
          placeholder="Search Project..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </section>

      {/* ERROR & LOADING MESSAGES */}
      {loading && <div className="message-card">Loading Projects...</div>}
      {!loading && error && <div className="error-card">{error}</div>}

      <section className="table-card">
        <div className="card-head">
          <div>
            <h2>Assigned Projects</h2>
            <p>
              Showing <strong>{filteredProjects.length}</strong> of{" "}
              <strong>{projects.length}</strong> Projects
            </p>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="project-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Project Name</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {!loading && filteredProjects.length === 0 && !error ? (
                <tr>
                  <td colSpan="6" className="empty-row">
                    No Projects Found
                  </td>
                </tr>
              ) : (
                filteredProjects.map((project) => (
                  <tr key={project.projectID || Math.random()}>
                    <td>{project.projectID}</td>
                    <td>{project.projectName}</td>
                    <td>{project.startDate}</td>
                    <td>{project.endDate}</td>
                    <td>
                      <div className={getStatusClass(project.status)}>
                        {project.status}
                      </div>
                    </td>
                    <td>
                      <button
                        className="view-btn"
                        style={{ backgroundColor: "#059669" }}
                        onClick={() => openUpdateModal(project)}
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ================= UPDATE STATUS MODAL ================= */}
      {selectedProject && (
        <div className="modal-overlay">
          <div className="project-modal">
            <div className="modal-header">
              <h2>Update Status</h2>
              <button
                className="close-btn"
                onClick={() => setSelectedProject(null)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-row">
                <span>Project Name</span>
                <strong>{selectedProject.projectName}</strong>
              </div>
              
              <div className="detail-row" style={{ marginTop: "15px" }}>
                <span>Select New Status</span>
                <select 
                  className="status-dropdown" 
                  value={newStatus} 
                  onChange={(e) => setNewStatus(e.target.value)}
                  style={{ padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1", width: "160px", outline: "none" }}
                >
                  <option value="Pending">Pending</option>
                  <option value="Active">Active</option>
                  <option value="In Progress">In Progress</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="modal-footer" style={{ gap: "10px" }}>
              <button
                className="close-modal-btn"
                style={{ backgroundColor: "#94a3b8", color: "#fff" }}
                onClick={() => setSelectedProject(null)}
              >
                Cancel
              </button>
              
              <button
                className="close-modal-btn"
                onClick={handleUpdateStatus}
                disabled={updating}
              >
                {updating ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default ManagerProjects;