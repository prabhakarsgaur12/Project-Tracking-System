import bcrypt
from auth.password_handler import hash_password

from repositories.project_repository import (
    # Projects
    get_projects,
    add_projects,
    delete_project,
    update_project,
    update_project_status,

    # Tasks
    get_tasks,
    add_task_and_assign_to_developer,
    project_tasks,
    delete_task,
    update_task,

    # Developers
    get_all_developers,
    add_developer,
    delete_developer,
    update_developer,
    
    #transaction
    get_transaction_reports,
    add_transaction,
    update_transaction,
    delete_transaction,

    #project manager
    get_projects_by_manager,
    get_manager_dashboard,
    get_admin_dashboard,
    get_manager_reports,
    
   
    
)


# =========================================================
# PROJECT SERVICES
# =========================================================

def get_projects_service():
    return get_projects()


def add_project_service(projectName, startDate, endDate, status, projectManagerID=None):
    return add_projects(projectName, startDate, endDate, status, projectManagerID)

def delete_project_service(projectID):
    return delete_project(projectID)

def update_project_service(projectID, data):
    return update_project(projectID, data)


def update_project_status_by_manager_service(projectID, status):
    return update_project_status(projectID, status)

# =========================================================
# TASK SERVICES
# =========================================================

def get_tasks_service():
    return get_tasks()


def add_task_service(projectID, taskName, status, developerID=None, dueDate=None, priority=None):
    return add_task_and_assign_to_developer(
        projectID,
        taskName,
        status,
        developerID,
        dueDate,
        priority
    )


def project_tasks_service(projectManagerID):
    return project_tasks(projectManagerID)

def delete_task_service(taskID):
    return delete_task(taskID)

def update_task_service(taskID,data):
    return update_task(taskID,data)


# =========================================================
# DEVELOPER SERVICES
# =========================================================


def add_developer_service(
    developerName,
    email,
    mobileNo,
    password,
    status
):
    hashed_password = hash_password(password)

    return add_developer(
        developerName,
        email,
        mobileNo,
        hashed_password,
        status
    )

def get_developers_service():
    return get_all_developers()




def delete_developer_service(developerID):
    return delete_developer(developerID)


def update_developer_service(developerID,data):
    # If a new password is provided, hash it before updating.
    if data.password:
        hashed_password = hash_password(data.password)
        data.password = hashed_password
    return update_developer(developerID, data)



def get_transaction_reports_service():
    return get_transaction_reports()

def add_transaction_service(taskID,developerID,transactionDate,status):
    return add_transaction(taskID,developerID,transactionDate,status)

def  update_transaction_service(transactionId,transaction):
    return update_transaction(transactionId,transaction)

def delete_transaction_service(transactionId):
    return delete_transaction( transactionId)

#project manager
def get_projects_by_manager_service(projectManagerID):
    return get_projects_by_manager(projectManagerID)

def get_manager_dashboard_service(projectManagerID):
    return get_manager_dashboard(projectManagerID)

def get_admin_dashboard_service():
    return get_admin_dashboard()

def get_manager_reports_service(projectManagerID):
    return get_manager_reports(projectManagerID)