const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

const ENDPOINTS = {
  projects: "/projects",
  projectTasks: "/project_tasks",
  developerTasks: "/developer_tasks",
  projectReport: "/project_report",
};

const FIELD_MAPS = {
  projects: ["projectName", "startDate", "endDate", "developerName", "taskName", "status"],
  projectTasks: ["projectName", "taskName", "status"],
  developerTasks: ["developerName", "taskName", "status"],
  projectReport: ["projectName", "developerName", "taskName", "status"],
};

async function fetchJson(path) {

  const token = localStorage.getItem("token");

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401) {
    localStorage.removeItem("token");
    window.location.reload();
    throw new Error("Unauthorized");
  }

  if (!response.ok) {
    throw new Error(
      `Request failed for ${path} with status ${response.status}`
    );
  }

  return response.json();
}

function normalizeRows(rows, fieldNames) {
  if (!Array.isArray(rows)) {
    return [];
  }

  return rows.map((row) => {
    if (row && typeof row === "object" && !Array.isArray(row)) {
      return row;
    }

    return fieldNames.reduce((accumulator, fieldName, index) => {
      accumulator[fieldName] = Array.isArray(row) ? row[index] ?? "" : "";
      return accumulator;
    }, {});
  });
}

export async function loadDashboardData() {
  const results = await Promise.allSettled([
    fetchJson(ENDPOINTS.projects),
    fetchJson(ENDPOINTS.projectTasks),
    fetchJson(ENDPOINTS.developerTasks),
    fetchJson(ENDPOINTS.projectReport),
  ]);

  const projectsResult = results[0];
  const projectTasksResult = results[1];
  const developerTasksResult = results[2];
  const projectReportResult = results[3];

  const projects = projectsResult.status === "fulfilled" ? projectsResult.value : [];
  const projectTasks = projectTasksResult.status === "fulfilled" ? projectTasksResult.value : [];
  const developerTasks = developerTasksResult.status === "fulfilled" ? developerTasksResult.value : [];
  const projectReport = projectReportResult.status === "fulfilled" ? projectReportResult.value : [];

  const errors = results
    .map((result, index) => ({ result, path: Object.values(ENDPOINTS)[index] }))
    .filter(({ result }) => result.status === "rejected")
    .map(({ path, result }) => `${path}: ${result.reason instanceof Error ? result.reason.message : "request failed"}`);

  return {
    projects: normalizeRows(projects, FIELD_MAPS.projects),
    projectTasks: normalizeRows(projectTasks, FIELD_MAPS.projectTasks),
    developerTasks: normalizeRows(developerTasks, FIELD_MAPS.developerTasks),
    projectReport: normalizeRows(projectReport, FIELD_MAPS.projectReport),
    errors,
  };
}
