import React from "react";
import { NavLink } from "react-router-dom";
import {
  HouseDoorFill,
  FolderFill,
  Check2Square,
  PersonFill,
  KeyFill,
  BoxArrowRight,
} from "react-bootstrap-icons";
import "./DeveloperSidebar.css";

function DeveloperSidebar() {

  function logout() {
    localStorage.clear();
    window.location.href = "/";
  }

  return (
    <div className="developer-sidebar">

      <div className="sidebar-logo">

        <h3>
          PTS
        </h3>

        <p>
          Developer Panel
        </p>

      </div>

      <ul>

        <li>

          <NavLink
            to="/developer/dashboard"
            className={({ isActive }) =>
              isActive ? "active-menu" : ""
            }
          >

            <HouseDoorFill />

            <span>
              Dashboard
            </span>

          </NavLink>

        </li>

        <li>

          <NavLink
            to="/developer/projects"
            className={({ isActive }) =>
              isActive ? "active-menu" : ""
            }
          >

            <FolderFill />

            <span>
              My Projects
            </span>

          </NavLink>

        </li>

        <li>

          <NavLink
            to="/developer/tasks"
            className={({ isActive }) =>
              isActive ? "active-menu" : ""
            }
          >

            <Check2Square />

            <span>
              My Tasks
            </span>

          </NavLink>

        </li>

        <li>

          <NavLink
            to="/developer/profile"
            className={({ isActive }) =>
              isActive ? "active-menu" : ""
            }
          >

            <PersonFill />

            <span>
              Profile
            </span>

          </NavLink>

        </li>

        <li>

          <NavLink
            to="/developer/change-password"
            className={({ isActive }) =>
              isActive ? "active-menu" : ""
            }
          >

            <KeyFill />

            <span>
              Change Password
            </span>

          </NavLink>

        </li>

      </ul>

      <button
        className="sidebar-logout"
        onClick={logout}
      >

        <BoxArrowRight />

        Logout

      </button>

    </div>
  );
}

export default DeveloperSidebar;