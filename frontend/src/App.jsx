import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import AdminPanel from "./pages/AdminPanel";
import DeveloperLayout from "./pages/developers/DeveloperLayout";
import ManagerPanel from "./pages/manager/ManagerPanel";


const ProtectedRoute = ({ children, roleRequired }) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (roleRequired && role !== roleRequired) {
    // Optional: redirect to a "not authorized" page or back to login
    localStorage.clear();
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute roleRequired="admin">
              <AdminPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/developer/*"
          element={
            <ProtectedRoute roleRequired="developer">
              <DeveloperLayout />
            </ProtectedRoute>
          }
        />
        <Route
  path="/manager/*"
  element={
    <ProtectedRoute roleRequired="manager">
      <ManagerPanel />
    </ProtectedRoute>
  }
/>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;