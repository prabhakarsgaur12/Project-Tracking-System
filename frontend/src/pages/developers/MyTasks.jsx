import { useEffect, useState } from "react";
import "./MyTasks.css";

const API_BASE = "http://127.0.0.1:8000";

function MyTasks() {

  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [statusChanges, setStatusChanges] = useState({});

  useEffect(() => {

    loadTasks();

  }, []);

  async function loadTasks() {

    try {

      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await fetch(

        `${API_BASE}/developer/tasks`,

        {

          headers: {

            Authorization: `Bearer ${token}`,

          },

        }

      );

      const data = await response.json();

      if (response.ok) {

        setTasks(data);

      }

      else {

        setError(

          data.detail ||

          data.message ||

          "Unable to load tasks."

        );

      }

    }

    catch (err) {

      setError("Server connection failed.");

    }

    setLoading(false);

  }

  async function updateTaskStatus(

    taskID,

    status

  ) {

    try {

      setError("");

      setSuccess("");

      const token = localStorage.getItem("token");

      const response = await fetch(

        `${API_BASE}/developer/task/${taskID}`,

        {

          method: "PUT",

          headers: {

            "Content-Type": "application/json",

            Authorization: `Bearer ${token}`,

          },

          body: JSON.stringify({

            status: status,

          }),

        }

      );

      const data = await response.json();

      if (response.ok) {

        setSuccess(

          "Task Status Updated Successfully."

        );

        loadTasks();

      }

      else {

        setError(

          data.detail ||

          data.message ||

          "Unable to update task status."

        );

      }

    }

    catch (err) {

      setError(

        "Server connection failed."

      );

    }

  }

  if (loading) {

    return (

      <h3 className="loading">

        Loading Tasks...

      </h3>

    );

  }

  if (error) {

    return (

      <h3 className="error">

        {error}

      </h3>

    );

  }

  return (

    <div className="mytasks-container">

      <div className="mytasks-header">

        <h2>

          My Tasks

        </h2>

        <p>

          Tasks Assigned To You

        </p>

      </div>

      {

        success && (

          <div className="success-box">

            {success}

          </div>

        )

      }

      <table className="task-table">

        <thead>

          <tr>

            <th>

              Task ID

            </th>

            <th>

              Task Name

            </th>

            <th>

              Project Name

            </th>

            <th>

              Assigned Date

            </th>

            <th>

              Status

            </th>

            <th>

              Action

            </th>

          </tr>

        </thead>

        <tbody>          {

            tasks.length === 0 ? (

              <tr>

                <td
                  colSpan="6"
                  className="no-data"
                >

                  No Tasks Assigned

                </td>

              </tr>

            ) : (

              tasks.map((task) => (

                <tr key={task.taskID}>

                  <td>

                    {task.taskID}

                  </td>

                  <td>

                    {task.taskName}

                  </td>

                  <td>

                    {task.projectName}

                  </td>

                  <td>

                    {task.transactionDate}

                  </td>

                  <td>

                    <select

                      className="status-select"

                      value={
                        statusChanges[task.taskID] ??
                        task.status
                      }

                      onChange={(e) =>

                        setStatusChanges({

                          ...statusChanges,

                          [task.taskID]:
                            e.target.value,

                        })

                      }

                    >

                      <option value="Pending (Backlog)">
                        Pending (Backlog)
                      </option>

                      <option value="Selected">
                        Selected
                      </option>

                      <option value="In Progress">
                        In Progress
                      </option>

                      <option value="Code Review">
                        Code Review
                      </option>

                      <option value="In Testing (QA)">
                        In Testing (QA)
                      </option>

                      <option value="Approved">
                        Approved
                      </option>

                      <option value="Completed">
                        Completed
                      </option>

                    </select>

                  </td>

                  <td>

                    <button

                      className="update-btn"

                      onClick={() =>

                        updateTaskStatus(

                          task.taskID,

                          statusChanges[
                            task.taskID
                          ] || task.status

                        )

                      }

                    >

                      Update

                    </button>

                  </td>

                </tr>

              ))

            )

          }

        </tbody>

      </table>

    </div>

  );

}

export default MyTasks;