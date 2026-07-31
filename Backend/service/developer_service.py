
from repositories.developer_repository import (
    developer_dashboard,
    get_my_projects,
    get_my_tasks,
    get_task,
    update_task_status,
    get_profile,
    change_password,
    update_project_status
)

from auth.password_handler import hash_password


# ==========================
# Dashboard
# ==========================

def developer_dashboard_service(developerID):
    return developer_dashboard(developerID)


# ==========================
# My Projects
# ==========================

def get_my_projects_service(developerID):
    return get_my_projects(developerID)

def update_project_status_service(
    projectID,
    developerID,
    status
):

    return update_project_status(
        projectID,
        developerID,
        status
    )


# ==========================
# My Tasks
# ==========================

def get_my_tasks_service(developerID):
    return get_my_tasks(developerID)


# ==========================
# Task Details
# ==========================

def get_task_service(taskID):
    return get_task(taskID)


# ==========================
# Update Task Status
# ==========================

def update_task_status_service(taskID, status):
    return update_task_status(taskID, status)


# ==========================
# Profile
# ==========================

def get_profile_service(developerID):
    return get_profile(developerID)


# ==========================
# Change Password
# ==========================

def change_password_service(developerID, password):

    hashed_password = hash_password(password)

    return change_password(
        developerID,
        hashed_password
    )