from dbconnect import get_connection


# ==========================
# Developer Dashboard
# ==========================

def developer_dashboard(developerID):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    sql = """
    SELECT
        COUNT(DISTINCT p.projectID) AS totalProjects,
        COUNT(DISTINCT t.taskID) AS totalTasks,
        SUM(CASE WHEN t.status='Completed' THEN 1 ELSE 0 END) AS completedTasks,
        SUM(CASE WHEN t.status='Pending' THEN 1 ELSE 0 END) AS pendingTasks,
        SUM(CASE WHEN t.status='In Progress' THEN 1 ELSE 0 END) AS inProgressTasks
    FROM transaction_details td
    INNER JOIN task_master t
        ON td.taskID = t.taskID
    INNER JOIN project_master p
        ON t.projectID = p.projectID
    WHERE td.developerID = %s
    """

    cursor.execute(sql, (developerID,))
    dashboard = cursor.fetchone()

    cursor.close()
    conn.close()

    return dashboard


# ==========================
# My Projects
# ==========================

def get_my_projects(developerID):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    sql = """
    SELECT DISTINCT
        p.projectID,
        p.projectName,
        p.startDate,
        p.endDate,
        p.status
    FROM transaction_details td
    INNER JOIN task_master t
        ON td.taskID = t.taskID
    INNER JOIN project_master p
        ON t.projectID = p.projectID
    WHERE td.developerID = %s
    ORDER BY p.projectID
    """

    cursor.execute(sql, (developerID,))
    projects = cursor.fetchall()

    cursor.close()
    conn.close()

    return projects

def update_project_status(projectID, developerID, status):

    conn = get_connection()
    cursor = conn.cursor()

    sql = """
    UPDATE project_master pm
    INNER JOIN task_master tm
        ON pm.projectID = tm.projectID
    INNER JOIN transaction_details td
        ON tm.taskID = td.taskID
    SET
        pm.status = %s
    WHERE
        pm.projectID = %s
        AND td.developerID = %s
    """

    cursor.execute(
        sql,
        (
            status,
            projectID,
            developerID
        )
    )

    conn.commit()

    rows = cursor.rowcount

    cursor.close()
    conn.close()

    if rows > 0:

        return {
            "message": "Project Status Updated Successfully"
        }

    return {
        "message": "Project Not Found or Not Assigned To You"
    }


# ==========================
# My Tasks
# ==========================

def get_my_tasks(developerID):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    sql = """
    SELECT
        t.taskID,
        t.taskName,
        p.projectName,
        t.status,
        td.transactionDate
    FROM transaction_details td
    INNER JOIN task_master t
        ON td.taskID = t.taskID
    INNER JOIN project_master p
        ON t.projectID = p.projectID
    WHERE td.developerID = %s
    ORDER BY td.transactionDate DESC
    """

    cursor.execute(sql, (developerID,))
    tasks = cursor.fetchall()

    cursor.close()
    conn.close()

    return tasks


# ==========================
# Task Details
# ==========================

def get_task(taskID):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    sql = """
    SELECT
        t.taskID,
        t.taskName,
        p.projectName,
        t.status,
        td.transactionDate
    FROM task_master t
    INNER JOIN project_master p
        ON t.projectID = p.projectID
    INNER JOIN transaction_details td
        ON t.taskID = td.taskID
    WHERE t.taskID = %s
    """

    cursor.execute(sql, (taskID,))
    task = cursor.fetchone()

    cursor.close()
    conn.close()

    return task


# ==========================
# Update Task Status
# ==========================

def update_task_status(taskID, status):
    conn = get_connection()
    cursor = conn.cursor()

    sql = """
    UPDATE task_master
    SET status=%s
    WHERE taskID=%s
    """

    cursor.execute(sql, (status, taskID))

    conn.commit()

    cursor.close()
    conn.close()

    return True


# ==========================
# Developer Profile
# ==========================

def get_profile(developerID):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    sql = """
    SELECT
        developerID,
        developerName,
        email,
        mobileNo,
        status,
        createdAt
    FROM developer_master
    WHERE developerID=%s
    """

    cursor.execute(sql, (developerID,))
    profile = cursor.fetchone()

    cursor.close()
    conn.close()

    return profile


# ==========================
# Change Password
# ==========================

def change_password(developerID, password):
    conn = get_connection()
    cursor = conn.cursor()

    sql = """
    UPDATE developer_master
    SET password=%s
    WHERE developerID=%s
    """

    cursor.execute(sql, (password, developerID))

    conn.commit()

    cursor.close()
    conn.close()

    return True