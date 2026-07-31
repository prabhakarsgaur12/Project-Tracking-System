from dbconnect import get_connection
import mysql.connector


def _get_task_due_date_column(conn):
    cursor = conn.cursor()

    try:
        cursor.execute(
            """
            SELECT COLUMN_NAME
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = 'task_master'
              AND COLUMN_NAME IN ('dueDate', 'due_date', 'duedate', 'deadline')
            ORDER BY CASE COLUMN_NAME
                WHEN 'dueDate' THEN 1
                WHEN 'due_date' THEN 2
                WHEN 'duedate' THEN 3
                WHEN 'deadline' THEN 4
                ELSE 5
            END
            LIMIT 1
            """
        )
        row = cursor.fetchone()
        return row[0] if row else None
    finally:
        cursor.close()


# =========================================================
# PROJECTS
# =========================================================

# 1) Get all projects
def get_projects():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    sql = """
    SELECT
        p.projectID,
        p.projectName,
        p.startDate,
        p.endDate,
        p.status,
        pm.projectManagerName,
        p.projectManagerID
    FROM project_master p
    LEFT JOIN project_manager_master pm
        ON p.projectManagerID = pm.projectManagerID
    """

    try:
        cursor.execute(sql)
        return cursor.fetchall()
    except mysql.connector.Error as err:
        raise Exception(f"Database error: {err}")
    finally:
        cursor.close()
        conn.close()


# 2) Add project
def add_projects(projectName, startDate, endDate, status, projectManagerID=None):
    conn = get_connection()
    cursor = conn.cursor()

    sql = """
    INSERT INTO project_master
    (projectName, startDate, endDate, status, projectManagerID)
    VALUES (%s, %s, %s, %s, %s)
    """

    values = (projectName, startDate, endDate, status, projectManagerID)

    try:
        cursor.execute(sql, values)
        conn.commit()
        return {
            "projectName": projectName,
            "startDate": startDate,
            "endDate": endDate,
            "status": status,
            "projectManagerID": projectManagerID,
            "message": "Project Added Successfully"
        }
    except mysql.connector.Error as err:
        conn.rollback()
        raise Exception(f"Database error: {err}")
    finally:
        cursor.close()
        conn.close()

def delete_project(projectID):
    conn = get_connection()
    cursor = conn.cursor()

    sql = """
    DELETE FROM project_master
    WHERE projectID = %s
    """

    try:
        cursor.execute(sql, (projectID,))
        conn.commit()

        return {
            "message": "Project Deleted Successfully",
            "deletedProjectID": projectID
        }
    except mysql.connector.Error as err:
        conn.rollback()
        raise Exception(f"Database error: {err}")
    finally:
        cursor.close()
        conn.close()


def update_project(projectID,data):
    conn = get_connection()
    cursor = conn.cursor()

    # projectManagerID ko data object se nikalte hain, agar available hai to
    projectManagerID = getattr(data, 'projectManagerID', None)

    # Dynamic query banane ke liye
    set_clauses = [
        "projectName = %s",
        "startDate = %s",
        "endDate = %s",
        "status = %s"
    ]
    values = [data.projectName, data.startDate, data.endDate, data.status]

    if projectManagerID is not None:
        set_clauses.append("projectManagerID = %s")
        values.append(projectManagerID)

    values.append(projectID)

    sql = f"""
    UPDATE project_master
    SET {', '.join(set_clauses)}
    WHERE projectID = %s
    """

    cursor.execute(sql, values)
    conn.commit()

    rows = cursor.rowcount

    cursor.close()
    conn.close()

    return rows


def update_project_status(projectID, status):
    conn = get_connection()
    cursor = conn.cursor()

    sql = """
    UPDATE project_master
    SET status = %s
    WHERE projectID = %s
    """

    try:
        cursor.execute(sql, (status, projectID))
        conn.commit()
        return cursor.rowcount
    except Exception as err:
        conn.rollback()
        raise Exception(f"Database error: {err}")
    finally:
        cursor.close()
        conn.close()


# =========================================================
# TASKS
# =========================================================

# 3) Get all tasks (simple task_master data)
def get_tasks():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    sql = """
    SELECT taskID,
           projectID,
           taskName,
           status
    FROM task_master
    """

    try:
        cursor.execute(sql)
        return cursor.fetchall()
    except mysql.connector.Error as err:
        raise Exception(f"Database error: {err}")
    finally:
        cursor.close()
        conn.close()


# 4) Add task
def add_task_and_assign_to_developer(projectID, taskName, status, developerID, dueDate, priority):
    conn = get_connection()
    cursor = conn.cursor()
    due_date_column = _get_task_due_date_column(conn)

    try:
        # Step 1: Insert into task_master
        if due_date_column:
            task_sql = f"""
            INSERT INTO task_master (projectID, taskName, status, `{due_date_column}`, priority)
            VALUES (%s, %s, %s, %s, %s)
            """
            task_values = (projectID, taskName, status, dueDate, priority)
        else:
            task_sql = """
            INSERT INTO task_master (projectID, taskName, status, priority)
            VALUES (%s, %s, %s, %s)
            """
            task_values = (projectID, taskName, status, priority)
        cursor.execute(task_sql, task_values)
        
        # Get the last inserted taskID
        taskID = cursor.lastrowid

        # Step 2: Insert into transaction_details only if developerID is provided
        if developerID is not None:
            transaction_sql = """
            INSERT INTO transaction_details (taskID, developerID, transactionDate, status)
            VALUES (%s, %s, CURDATE(), %s)
            """
            transaction_values = (taskID, developerID, status)
            cursor.execute(transaction_sql, transaction_values)

        conn.commit()
        
        return {
            "taskID": taskID,
            "message": "Task created and assigned successfully."
        }
    except mysql.connector.Error as err:
        conn.rollback()
        raise Exception(f"Database error: {err}")
    finally:
        cursor.close()
        conn.close()

def delete_task(taskID):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        # Step 1: Delete from transaction_details first to avoid foreign key constraint errors
        transaction_sql = """
        DELETE FROM transaction_details
        WHERE taskID = %s
        """
        cursor.execute(transaction_sql, (taskID,))

        # Step 2: Delete from task_master
        task_sql = """
        DELETE FROM task_master
        WHERE taskID = %s
        """
        cursor.execute(task_sql, (taskID,))

        conn.commit()

        return {
            "message": "Task Deleted Successfully",
            "deletedtaskID": taskID
        }
    except mysql.connector.Error as err:
        conn.rollback()
        raise Exception(f"Database error: {err}")
    finally:
        cursor.close()
        conn.close()

def update_task(taskID, data):
    conn = None
    cursor = None
    try:
        conn = get_connection()
        cursor = conn.cursor()
        due_date_column = _get_task_due_date_column(conn)

        # 1. TRANSACTION DETAILS UPDATE (ONLY IF developerID IS PROVIDED)
        if data.developerID is not None:
            # Pehle check karo ki kya developerID valid hai
            cursor.execute("SELECT developerID FROM developer_master WHERE developerID = %s", (data.developerID,))
            if cursor.fetchone():
                # Check karo kya is task ka pehle se koi transaction hai
                cursor.execute("SELECT 1 FROM transaction_details WHERE taskID = %s", (taskID,))
                if cursor.fetchone():
                    transaction_sql = "UPDATE transaction_details SET developerID = %s, status = %s WHERE taskID = %s"
                    cursor.execute(transaction_sql, (data.developerID, data.status, taskID))
                else:
                    transaction_sql = "INSERT INTO transaction_details (taskID, developerID, transactionDate, status) VALUES (%s, %s, CURDATE(), %s)"
                    cursor.execute(transaction_sql, (taskID, data.developerID, data.status))
            else:
                # Agar invalid ID hai to skip karo ya error do
                print(f"Warning: DeveloperID {data.developerID} not found in master table.")

        # 2. TASK_MASTER UPDATE
        if due_date_column:
            sql = f"UPDATE task_master SET projectID=%s, taskName=%s, status=%s, `{due_date_column}`=%s, priority=%s WHERE taskID = %s"
            values = (data.projectID, data.taskName, data.status, data.dueDate, data.priority, taskID)
        else:
            sql = "UPDATE task_master SET projectID=%s, taskName=%s, status=%s, priority=%s WHERE taskID = %s"
            values = (data.projectID, data.taskName, data.status, data.priority, taskID)

        cursor.execute(sql, values)
        conn.commit()
        return cursor.rowcount

    except Exception as err:
        if conn: conn.rollback()
        raise Exception(f"Database error: {err}")
    finally:
        if cursor: cursor.close()
        if conn: conn.close()

# =========================================================
# DEVELOPERS
# =========================================================

# 5) Get all developers
def get_all_developers():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    sql = """
    SELECT developerID,
           developerName,
           email,
           mobileNo,
           status,
           createdAt,
           updatedAt
    FROM developer_master
    """

    try:
        cursor.execute(sql)
        return cursor.fetchall()
    except mysql.connector.Error as err:
        raise Exception(f"Database error: {err}")
    finally:
        cursor.close()
        conn.close()


# 6) Add developer
def add_developer(
    developerName,
    email,
    mobileNo,
    password,
    status
):
    conn = get_connection()
    cursor = conn.cursor()

    sql = """
    INSERT INTO developer_master
    (
        developerName,
        email,
        mobileNo,
        password,
        status
    )
    VALUES (%s, %s, %s, %s, %s)
    """

    values = (
        developerName,
        email,
        mobileNo,
        password,
        status
    )

    try:
        cursor.execute(sql, values)
        conn.commit()

        return {
            "developerName": developerName,
            "email": email,
            "mobileNo": mobileNo,
            "status": status,
            "message": "Developer Added Successfully"
        }

    except mysql.connector.Error as err:
        conn.rollback()
        raise Exception(f"Database error: {err}")

    finally:
        cursor.close()
        conn.close()


# 7) Delete developer
def delete_developer(developerID):
    conn = get_connection()
    cursor = conn.cursor()

    sql = """
    """

    try:
        # Step 1: Delete related records from transaction_details first
        # This prevents foreign key constraint errors if a developer is assigned tasks.
        transaction_sql = """
        DELETE FROM transaction_details
        WHERE developerID = %s
        """
        cursor.execute(transaction_sql, (developerID,))

        # Step 2: Now delete the developer from developer_master
        developer_sql = """
        DELETE FROM developer_master
        WHERE developerID = %s
        """
        cursor.execute(developer_sql, (developerID,))

        if cursor.rowcount == 0:
            conn.rollback() # Rollback if developer not found after deleting transactions
            return {
                "message": "Developer Not Found"
            }

        conn.commit()

        return {
            "message": "Developer Deleted Successfully",
            "deletedDeveloperID": developerID
        }

    except mysql.connector.Error as err:
        conn.rollback()
        raise Exception(f"Database error: {err}")

    finally:
        cursor.close()
        conn.close()


def update_developer(developerID,data):
    conn = get_connection()
    cursor = conn.cursor()

    set_clauses = []
    values = []

    if data.developerName is not None:
        set_clauses.append("developerName = %s")
        values.append(data.developerName)
    if data.email is not None:
        set_clauses.append("email = %s")
        values.append(data.email)
    if data.mobileNo is not None:
        set_clauses.append("mobileNo = %s")
        values.append(data.mobileNo)
    if data.status is not None:
        set_clauses.append("status = %s")
        values.append(data.status)
    if data.password is not None:
        set_clauses.append("password = %s")
        values.append(data.password)

    values.append(developerID)

    sql = f"UPDATE developer_master SET {', '.join(set_clauses)} WHERE developerID = %s"

    try:
        cursor.execute(sql, (developerID,))

        if cursor.rowcount == 0:
            return {
                "message": "Developer Not Found"
            }

        conn.commit()

        return {
            "message": "Developer Deleted Successfully",
            "deletedDeveloperID": developerID
        }

    except mysql.connector.Error as err:
        conn.rollback()
        raise Exception(f"Database error: {err}")

    finally:
        cursor.close()
        conn.close()



def update_developer(developerID,data):
    conn = get_connection()
    cursor = conn.cursor()

    set_clauses = []
    values = []

    if data.developerName is not None:
        set_clauses.append("developerName = %s")
        values.append(data.developerName)
    if data.email is not None:
        set_clauses.append("email = %s")
        values.append(data.email)
    if data.mobileNo is not None:
        set_clauses.append("mobileNo = %s")
        values.append(data.mobileNo)
    if data.status is not None:
        set_clauses.append("status = %s")
        values.append(data.status)
    if data.password is not None:
        set_clauses.append("password = %s")
        values.append(data.password)

    values.append(developerID)

    sql = f"UPDATE developer_master SET {', '.join(set_clauses)} WHERE developerID = %s"

    try:
        cursor.execute(sql, values)
        conn.commit()
        return cursor.rowcount

    except mysql.connector.Error as err:
        conn.rollback()
        raise Exception(f"Database error: {err}")

    finally:
        cursor.close()
        conn.close()

#-----------transaction-----------------

def get_transaction_reports():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    sql = """
        SELECT
            td.transactionId,
            pm.projectName,
            pmm.projectManagerName,
            tm.taskName,
            dm.developerID,
            dm.developerName,
            pm.startDate,
            pm.endDate,
            td.status
        FROM transaction_details td

        INNER JOIN task_master tm
            ON td.taskID = tm.taskID

        INNER JOIN developer_master dm
            ON td.developerID = dm.developerID

        INNER JOIN project_master pm
            ON tm.projectID = pm.projectID

        LEFT JOIN project_manager_master pmm
            ON pm.projectManagerID = pmm.projectManagerID

        ORDER BY td.transactionId;
    """

    cursor.execute(sql)
    data = cursor.fetchall()

    cursor.close()
    conn.close()

    return data


def add_transaction(
    taskID,
    developerID,
    transactionDate,
    status
):
    conn = get_connection()
    cursor = conn.cursor()

    try:

        sql = """
        INSERT INTO transaction_details
        (
            taskID,
            developerID,
            transactionDate,
            status
        )
        VALUES (%s, %s, %s, %s)
        """

        cursor.execute(
            sql,
            (
                taskID,
                developerID,
                transactionDate,
                status
            )
        )

        conn.commit()

        return {
            "message": "Transaction Added Successfully"
        }

    except Exception as e:

        conn.rollback()

        print("DATABASE ERROR:", e)

        return {
            "message": str(e)
        }

    finally:

        cursor.close()
        conn.close()


def update_transaction(transactionId, transaction):

    conn = get_connection()
    cursor = conn.cursor()

    sql = """
    UPDATE transaction_details
    SET
        taskID=%s,
        developerID=%s,
        transactionDate=%s,
        status=%s
    WHERE transactionId=%s
    """

    cursor.execute(
        sql,
        (
            transaction.taskID,
            transaction.developerID,
            transaction.transactionDate,
           transaction.status,
            transactionId
        )
    )

    conn.commit()

    rows = cursor.rowcount

    cursor.close()
    conn.close()

    return rows


def delete_transaction(transactionId):

    conn = get_connection()
    cursor = conn.cursor()

    sql="""
    DELETE FROM transaction_details
    WHERE transactionId=%s
    """

    cursor.execute(sql,(transactionId,))

    conn.commit()

    rows=cursor.rowcount

    cursor.close()
    conn.close()

    if rows>0:
        return {
            "message":"Transaction Deleted Successfully"
        }

    return {
        "message":"Transaction Not Found"
    }


# =========================================================
# OPTIONAL: OLD JOIN TASK PAGE DATA
# Agar tum Tasks page me projectName bhi dikhana chahte ho
# to is function ko use kar sakte ho
# =========================================================
def project_tasks(projectManagerID):
    conn = get_connection() 
    cursor = conn.cursor(dictionary=True)
    due_date_column = _get_task_due_date_column(conn)

    due_date_select = f"t.`{due_date_column}` AS dueDate," if due_date_column else "NULL AS dueDate,"

    sql = """
    SELECT
        t.taskID,
        t.taskName,
        p.projectName,
        d.developerName,
        t.status,
        p.projectID,
        d.developerID,
        {due_date_select}
        t.priority
    FROM task_master t
    INNER JOIN project_master p
        ON t.projectID = p.projectID
    LEFT JOIN transaction_details td
        ON t.taskID = td.taskID
    LEFT JOIN developer_master d
        ON td.developerID = d.developerID
    """.format(due_date_select=due_date_select)

    # If projectManagerID is provided, filter by it. Otherwise, get all tasks.
    if projectManagerID is not None:
        sql += " WHERE p.projectManagerID = %s"
        cursor.execute(sql, (projectManagerID,))
    else:
        cursor.execute(sql)
    data = cursor.fetchall()

    cursor.close()
    conn.close()

    return data

#PJ manager
def get_projects_by_manager(projectManagerID):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = """
    SELECT *
    FROM project_master
    WHERE projectManagerID = %s
    ORDER BY projectID
    """

    cursor.execute(query, (projectManagerID,))
    data = cursor.fetchall()

    cursor.close()
    conn.close()

    return data

def get_manager_dashboard(projectManagerID):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        # Dashboard Stats
        cursor.execute("""
            SELECT
                (SELECT COUNT(*) FROM project_master WHERE projectManagerID = %(pm_id)s) AS totalProjects,
                COUNT(t.taskID) AS totalTasks,
                SUM(CASE WHEN t.status = 'Completed' THEN 1 ELSE 0 END) AS completedTasks,
                SUM(CASE WHEN t.status = 'Pending' THEN 1 ELSE 0 END) AS pendingTasks,
                (
                    SELECT COUNT(DISTINCT td.developerID)
                    FROM transaction_details td
                    INNER JOIN task_master t_inner
                        ON td.taskID = t_inner.taskID
                    INNER JOIN project_master p_inner
                        ON t_inner.projectID = p_inner.projectID
                    WHERE p_inner.projectManagerID = %(pm_id)s
                ) AS totalDevelopers
            FROM project_master p
            LEFT JOIN task_master t
                ON p.projectID = t.projectID
            WHERE p.projectManagerID = %(pm_id)s;
        """, {"pm_id": projectManagerID})

        stats = cursor.fetchone()

        if not stats:
            stats = {
                "totalProjects": 0,
                "totalTasks": 0,
                "completedTasks": 0,
                "pendingTasks": 0,
                "totalDevelopers": 0
            }

        # Recent Activity
        cursor.execute("""
            SELECT
                t.taskName,
                d.developerName,
                p.projectName,
                td.status
            FROM transaction_details td
            INNER JOIN task_master t
                ON td.taskID = t.taskID
            INNER JOIN developer_master d
                ON td.developerID = d.developerID
            INNER JOIN project_master p
                ON t.projectID = p.projectID
            WHERE p.projectManagerID = %s
            ORDER BY td.transactionId DESC
            LIMIT 10
        """, (projectManagerID,))

        recentActivity = cursor.fetchall()

        return {
            "totalProjects": stats.get("totalProjects", 0) or 0,
            "totalTasks": stats.get("totalTasks", 0) or 0,
            "completedTasks": stats.get("completedTasks", 0) or 0,
            "pendingTasks": stats.get("pendingTasks", 0) or 0,
            "totalDevelopers": stats.get("totalDevelopers", 0) or 0,
            "recentActivity": recentActivity
        }

    except mysql.connector.Error as err:
        raise Exception(f"Database error: {err}")

    finally:
        cursor.close()
        conn.close()

def get_admin_dashboard():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Total Projects
    cursor.execute("SELECT COUNT(*) AS totalProjects FROM project_master")
    totalProjects = cursor.fetchone()["totalProjects"]

    # Total Tasks
    cursor.execute("SELECT COUNT(*) AS totalTasks FROM task_master")
    totalTasks = cursor.fetchone()["totalTasks"]

    # Completed Tasks
    cursor.execute("SELECT COUNT(*) AS completedTasks FROM task_master WHERE status='Completed'")
    completedTasks = cursor.fetchone()["completedTasks"]

    # Pending Tasks
    cursor.execute("SELECT COUNT(*) AS pendingTasks FROM task_master WHERE status='Pending'")
    pendingTasks = cursor.fetchone()["pendingTasks"]

    # Total Developers
    cursor.execute("SELECT COUNT(*) AS totalDevelopers FROM developer_master")
    totalDevelopers = cursor.fetchone()["totalDevelopers"]

    # Total Project Managers
    cursor.execute("SELECT COUNT(*) AS totalProjectManagers FROM project_manager_master")
    totalProjectManagers = cursor.fetchone()["totalProjectManagers"]

    # Recent Activity (Tasks)
    cursor.execute("""
        SELECT
            t.taskName,
            d.developerName,
            p.projectName,
            td.status,
            t.taskID
        FROM transaction_details td
        INNER JOIN task_master t
            ON td.taskID=t.taskID
        INNER JOIN developer_master d
            ON td.developerID=d.developerID
        INNER JOIN project_master p
            ON t.projectID=p.projectID
        ORDER BY td.transactionId DESC
        LIMIT 10
    """)
    recentActivity = cursor.fetchall()

    cursor.close()
    conn.close()

    return {
        "totalProjects": totalProjects,
        "totalTasks": totalTasks,
        "completedTasks": completedTasks,
        "pendingTasks": pendingTasks,
        "totalDevelopers": totalDevelopers,
        "totalProjectManagers": totalProjectManagers,
        "recentActivity": recentActivity
    }

def get_manager_reports(projectManagerID):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    sql = """
    SELECT DISTINCT
        p.projectID,
        t.taskID,
        p.projectName,
        pm.projectManagerName,
        t.taskName,
        d.developerName,
        p.startDate,
        p.endDate,
        t.status
    FROM task_master t

    INNER JOIN project_master p
        ON t.projectID = p.projectID

    LEFT JOIN project_manager_master pm
        ON p.projectManagerID = pm.projectManagerID

    INNER JOIN transaction_details tr
        ON t.taskID = tr.taskID

    INNER JOIN developer_master d
        ON tr.developerID = d.developerID

    WHERE p.projectManagerID = %s
    
    ORDER BY p.projectID, t.taskID;
    """

    cursor.execute(sql, (projectManagerID,))
    data = cursor.fetchall()

    cursor.close()
    conn.close()

    return data