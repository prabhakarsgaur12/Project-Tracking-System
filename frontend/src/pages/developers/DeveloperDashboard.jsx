import { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  ProgressBar,
  ListGroup,
  Badge,
} from "react-bootstrap";
import "./DeveloperDashboard.css";

const API_BASE = "http://127.0.0.1:8000";

function Dashboard() {
  const [dashboard, setDashboard] = useState({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    progress: 0,
    projects: [],
    tasks: [],
  });

  const [currentTime, setCurrentTime] = useState(new Date());

  // =========================
  // Live Clock
  // =========================
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // =========================
  // Fetch Dashboard Data
  // =========================
  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      const [dashboardRes, projectsRes, tasksRes] = await Promise.all([
        fetch(`${API_BASE}/developer/dashboard`, { headers }),
        fetch(`${API_BASE}/developer/projects`, { headers }),
        fetch(`${API_BASE}/developer/tasks`, { headers }),
      ]);

      const dashboardData = await dashboardRes.json();
      const projects = await projectsRes.json();
      const tasks = await tasksRes.json();

      const completed = tasks.filter((t) => t.status?.toLowerCase() === "completed").length;
      const pending = tasks.filter((t) => t.status?.toLowerCase() !== "completed").length;
      const progress = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

      setDashboard({
        totalProjects: dashboardData.totalProjects || 0,
        totalTasks: dashboardData.totalTasks || 0,
        completedTasks: dashboardData.completedTasks || completed,
        pendingTasks: dashboardData.pendingTasks || pending,
        progress,
        projects,
        tasks,
      });
    } catch (err) {
      console.log("Error fetching dashboard data:", err);
    }
  }

  // =========================
  // Greeting & Time
  // =========================
  const hour = currentTime.getHours();
  let greeting = "Good Evening";
  let emoji = "🌙";

  if (hour < 12) {
    greeting = "Good Morning";
    emoji = "☀️";
  } else if (hour < 17) {
    greeting = "Good Afternoon";
    emoji = "🌤️";
  }

  const date = currentTime.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const time = currentTime.toLocaleTimeString();

  // =========================
  // Goal Message
  // =========================
  let goal = "";
  if (dashboard.progress >= 90) goal = "Amazing! Almost everything is completed. 🏆";
  else if (dashboard.progress >= 70) goal = "You're doing great. Keep pushing. 🔥";
  else if (dashboard.progress >= 40) goal = "Halfway there. Stay focused. 🚀";
  else goal = "Let's conquer today's tasks! 💪";

  return (
    <Container fluid className="dashboard-container py-4">
      
      {/* ================= HEADER ================= */}
      <Row className="mb-4 g-4 align-items-stretch">
        <Col lg={8}>
          <Card className="glass border-0 shadow-sm rounded-4 h-100 p-3">
            <Card.Body className="d-flex flex-column justify-content-center">
              <h2 className="fw-bold text-dark mb-2">
                👋 Welcome Back,{" "}
                <span className="text-primary">
                  {localStorage.getItem("username") || "Developer"}
                </span>
              </h2>
              <h5 className="text-muted fw-normal mb-3">
                {emoji} {greeting}
              </h5>
              <p className="mb-0 text-secondary">
                You are currently working on{" "}
                <span className="fw-bold text-dark">Project Tracking System</span>
              </p>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          <Card className="glass border-0 shadow-sm rounded-4 h-100 p-3 text-center d-flex justify-content-center">
            <Card.Body>
              <h6 className="text-uppercase text-muted fw-bold mb-3 tracking-wide">
                📅 {date}
              </h6>
              <h1 className="display-5 fw-bold text-primary mb-0 live-clock">
                {time}
              </h1>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* ================= SUMMARY CARDS ================= */}
      <Row className="mb-4 g-4">
        {[
          { title: "Total Projects", value: dashboard.totalProjects, icon: "📁", color: "primary" },
          { title: "Total Tasks", value: dashboard.totalTasks, icon: "📝", color: "info" },
          { title: "Completed", value: dashboard.completedTasks, icon: "✅", color: "success" },
          { title: "Pending", value: dashboard.pendingTasks, icon: "⏳", color: "warning" },
        ].map((item, index) => (
          <Col lg={3} md={6} key={index}>
            <Card className={`dashboard-card border-0 shadow-sm rounded-4 card-hover`}>
              <Card.Body className="p-4 d-flex align-items-center justify-content-between">
                <div>
                  <h6 className="text-muted fw-semibold mb-2">{item.title}</h6>
                  <h2 className="fw-bold mb-0 text-dark">{item.value}</h2>
                </div>
                <div className={`icon-box bg-${item.color}-subtle rounded-circle d-flex align-items-center justify-content-center fs-2`}>
                  {item.icon}
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* ================= MIDDLE SECTION ================= */}
      <Row className="mb-4 g-4">
        {/* Progress Section */}
        <Col lg={8}>
          <Card className="glass border-0 shadow-sm rounded-4 h-100 p-2">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold mb-0 text-dark">📈 Overall Progress</h4>
                <Badge bg="success" pill className="px-3 py-2 fs-6 shadow-sm">
                  {dashboard.progress}%
                </Badge>
              </div>

              <ProgressBar
                now={dashboard.progress}
                animated
                variant="primary"
                className="rounded-pill mb-4"
                style={{ height: "12px" }}
              />

              <div className="d-flex justify-content-center mt-3">
                <div className="progress-circle-wrapper position-relative">
                  <svg width="150" height="150">
                    <circle cx="75" cy="75" r="65" stroke="#f1f5f9" strokeWidth="12" fill="none" />
                    <circle
                      cx="75" cy="75" r="65"
                      stroke="#4f46e5"
                      strokeWidth="12"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={408}
                      strokeDashoffset={408 - (408 * dashboard.progress) / 100}
                      transform="rotate(-90 75 75)"
                      style={{ transition: "stroke-dashoffset 1s ease-in-out" }}
                    />
                  </svg>
                  <div className="position-absolute top-50 start-50 translate-middle text-center">
                    <h3 className="fw-bold mb-0 text-dark">{dashboard.progress}%</h3>
                    <small className="text-muted fw-semibold">Done</small>
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        {/* Today's Goal */}
        <Col lg={4}>
          <Card className="glass border-0 shadow-sm rounded-4 h-100 p-2 goal-card">
            <Card.Body className="d-flex flex-column justify-content-center text-center">
              <div className="mb-4">
                <span className="fs-1">🎯</span>
              </div>
              <h4 className="fw-bold text-dark mb-3">Today's Focus</h4>
              <h5 className="text-primary mb-3">{goal}</h5>
              <p className="text-muted mb-4">
                Prioritize your pending work and update the project tracking system before logging off today.
              </p>
              <div>
                <Badge bg="dark" pill className="px-4 py-2 fs-6 shadow-sm text-uppercase tracking-wide">
                  Productivity Mode ON
                </Badge>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* ================= BOTTOM SECTION ================= */}
      <Row className="g-4 mb-4">
        
        {/* Current Projects */}
        <Col lg={6}>
          <Card className="glass border-0 shadow-sm rounded-4 h-100 p-2">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="fw-bold mb-0">📌 Current Projects</h5>
                <Badge bg="primary" pill className="px-3">{dashboard.projects.length}</Badge>
              </div>

              <ListGroup variant="flush">
                {dashboard.projects.length > 0 ? (
                  dashboard.projects.slice(0, 5).map((project, index) => (
                    <ListGroup.Item key={index} className="px-0 py-3 border-light d-flex justify-content-between align-items-start bg-transparent">
                      <div>
                        <h6 className="fw-bold mb-1 text-dark">{project.projectName}</h6>
                        <small className="text-muted">Started: {project.startDate}</small>
                      </div>
                      <Badge
                        bg={
                          project.status === "Completed" ? "success"
                          : project.status === "In Progress" ? "warning"
                          : "secondary"
                        }
                        pill className="px-3 py-2 shadow-sm"
                      >
                        {project.status}
                      </Badge>
                    </ListGroup.Item>
                  ))
                ) : (
                  <div className="text-center p-5 text-muted bg-light rounded-4 mt-2">
                    No Active Projects Found
                  </div>
                )}
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>

        {/* Recent Tasks */}
        <Col lg={6}>
          <Card className="glass border-0 shadow-sm rounded-4 h-100 p-2">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="fw-bold mb-0">✅ Recent Task Activity</h5>
                <Badge bg="primary" pill className="px-3">{dashboard.tasks.length}</Badge>
              </div>

              <ListGroup variant="flush">
                {dashboard.tasks.length > 0 ? (
                  dashboard.tasks.slice(0, 5).map((task, index) => (
                    <ListGroup.Item key={index} className="px-0 py-3 border-light d-flex justify-content-between align-items-start bg-transparent">
                      <div>
                        <h6 className="fw-bold mb-1 text-dark">{task.taskName}</h6>
                        <small className="text-muted">Task ID: #{task.taskID}</small>
                      </div>
                      <Badge
                        bg={
                          task.status === "Completed" ? "success"
                          : task.status === "In Progress" ? "warning"
                          : "danger"
                        }
                        pill className="px-3 py-2 shadow-sm"
                      >
                        {task.status}
                      </Badge>
                    </ListGroup.Item>
                  ))
                ) : (
                  <div className="text-center p-5 text-muted bg-light rounded-4 mt-2">
                    No Tasks Found
                  </div>
                )}
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>
      </Row>

    </Container>
  );
}

export default Dashboard;