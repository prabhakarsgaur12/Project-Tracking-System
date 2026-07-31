import { useEffect, useState } from "react";
import "./MyProjects.css";

const API_BASE = "http://127.0.0.1:8000";

function MyProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE}/developer/projects`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setProjects(data);
      } else {
        setError(data.detail || data.message || "Unable to load projects.");
      }
    } catch (err) {
      setError("Server connection failed.");
    }

    setLoading(false);
  }

  if (loading) {
    return <h3 className="loading">Loading Projects...</h3>;
  }

  if (error) {
    return <h3 className="error">{error}</h3>;
  }

  return (
    <div className="myprojects-container">

      <div className="myprojects-header">
        <h2>My Projects</h2>
        <p>Projects Assigned To You</p>
      </div>

      <table className="project-table">

        <thead>
          <tr>
            <th>Project ID</th>
            <th>Project Name</th>
            <th>Start Date</th>
            <th>End Date</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>

          {projects.length === 0 ? (
            <tr>
              <td colSpan="5">
                No Projects Assigned
              </td>
            </tr>
          ) : (
            projects.map((project) => (
              <tr key={project.projectID}>
                <td>{project.projectID}</td>
                <td>{project.projectName}</td>
                <td>{project.startDate}</td>
                <td>{project.endDate}</td>
                <td>
                  <span className={`status ${project.status}`}>
                    {project.status}
                  </span>
                </td>
              </tr>
            ))
          )}

        </tbody>

      </table>

    </div>
  );
}

export default MyProjects;