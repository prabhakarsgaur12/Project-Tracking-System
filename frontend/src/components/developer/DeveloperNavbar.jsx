import React from "react";
import { Navbar, Container, Nav } from "react-bootstrap";
import { Bell, PersonCircle, BoxArrowRight } from "react-bootstrap-icons";
import "./DeveloperNavbar.css";

function DeveloperNavbar() {

  const developerName =
    localStorage.getItem("developerName") || "Developer";

  function handleLogout() {
    localStorage.clear();
    window.location.href = "/";
  }

  return (
    <Navbar bg="white" expand="lg" className="developer-navbar shadow-sm">

      <Container fluid>

        <Navbar.Brand className="navbar-title">
          Developer Dashboard
        </Navbar.Brand>

        <Nav className="ms-auto align-items-center">

          <div className="notification-icon me-3">
            <Bell size={20} />
          </div>

          <div className="developer-info me-4">

            <PersonCircle size={28} className="me-2" />

            <span>{developerName}</span>

          </div>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            <BoxArrowRight className="me-2" />
            Logout
          </button>

        </Nav>

      </Container>

    </Navbar>
  );
}

export default DeveloperNavbar;