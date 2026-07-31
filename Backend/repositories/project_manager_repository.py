from dbconnect import get_connection


# Add Project Manager
def add_project_manager(projectManagerName, email, mobileNo, password, status):
    conn = get_connection()
    cursor = conn.cursor()

    query = """
    INSERT INTO project_manager_master
    (projectManagerName, email, mobileNo, password, status)
    VALUES (%s, %s, %s, %s, %s)
    """

    cursor.execute(query, (projectManagerName, email, mobileNo, password, status))
    conn.commit()

    rows = cursor.rowcount

    cursor.close()
    conn.close()

    return rows


# Get All Project Managers
def get_all_project_managers():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = "SELECT * FROM project_manager_master ORDER BY projectManagerID"

    cursor.execute(query)
    data = cursor.fetchall()

    cursor.close()
    conn.close()

    return data


# Get Project Manager By ID
def get_project_manager_by_id(projectManagerID):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = "SELECT * FROM project_manager_master WHERE projectManagerID = %s"

    cursor.execute(query, (projectManagerID,))
    data = cursor.fetchone()

    cursor.close()
    conn.close()

    return data


# Get Project Manager By Name
def get_project_manager_by_name(projectManagerName):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = "SELECT * FROM project_manager_master WHERE projectManagerName = %s"

    cursor.execute(query, (projectManagerName,))
    data = cursor.fetchone()

    cursor.close()
    conn.close()

    return data


# Update Project Manager
def update_project_manager(projectManagerID, projectManagerName, email, mobileNo, status):
    conn = get_connection()
    cursor = conn.cursor()

    query = """
    UPDATE project_manager_master
    SET projectManagerName=%s,
        email=%s,
        mobileNo=%s,
        status=%s
    WHERE projectManagerID=%s
    """

    cursor.execute(query, (
        projectManagerName,
        email,
        mobileNo,
        status,
        projectManagerID
    ))

    conn.commit()

    rows = cursor.rowcount

    cursor.close()
    conn.close()

    return rows


# Delete Project Manager
def delete_project_manager(projectManagerID):
    conn = get_connection()
    cursor = conn.cursor()

    query = "DELETE FROM project_manager_master WHERE projectManagerID=%s"

    cursor.execute(query, (projectManagerID,))
    conn.commit()

    rows = cursor.rowcount

    cursor.close()
    conn.close()

    return rows


# Update Project Manager Password
def update_project_manager_password(projectManagerID, password):
    conn = get_connection()
    cursor = conn.cursor()

    query = """
    UPDATE project_manager_master
    SET password=%s
    WHERE projectManagerID=%s
    """

    cursor.execute(query, (password, projectManagerID))
    conn.commit()

    cursor.close()
    conn.close()

    return {"message": "Password updated successfully"}

from dbconnect import get_connection

# =========================================================
# GET DEVELOPERS BY PROJECT MANAGER
# =========================================================

def get_developers_by_manager(projectManagerID):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = """
    SELECT DISTINCT
        d.developerID,
        d.developerName,
        d.email,
        d.mobileNo,
        d.status
    FROM developer_master d
    INNER JOIN transaction_details td
        ON d.developerID = td.developerID
    INNER JOIN task_master t
        ON td.taskID = t.taskID
    INNER JOIN project_master p
        ON t.projectID = p.projectID
    WHERE p.projectManagerID = %s
    ORDER BY d.developerName
    """

    cursor.execute(query, (projectManagerID,))
    data = cursor.fetchall()

    cursor.close()
    conn.close()

    return data