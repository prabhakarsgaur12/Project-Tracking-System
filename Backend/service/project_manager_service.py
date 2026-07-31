from repositories.project_manager_repository import (
    add_project_manager,
    get_all_project_managers,
    get_project_manager_by_id,
    update_project_manager,
    delete_project_manager,
    update_project_manager_password,
    get_developers_by_manager
)

from auth.password_handler import hash_password

# Add Project Manager
def add_project_manager_service(projectManager):

    hashed_password = hash_password(projectManager.password)

    return add_project_manager(
        projectManager.projectManagerName,
        projectManager.email,
        projectManager.mobileNo,
        hashed_password,
        projectManager.status
    )


# Get All Project Managers
def get_all_project_managers_service():
    return get_all_project_managers()


# Get Project Manager By ID
def get_project_manager_by_id_service(projectManagerID):
    return get_project_manager_by_id(projectManagerID)


# Update Project Manager
def update_project_manager_service(projectManagerID, projectManager):

    return update_project_manager(
        projectManagerID,
        projectManager.projectManagerName,
        projectManager.email,
        projectManager.mobileNo,
        projectManager.status
    )


# Delete Project Manager
def delete_project_manager_service(projectManagerID):
    return delete_project_manager(projectManagerID)


# Update Project Manager Password
def update_project_manager_password_service(projectManagerID, passwordData):

    hashed_password = hash_password(passwordData.password)

    return update_project_manager_password(
        projectManagerID,
        hashed_password
    )

def get_developers_by_manager_service(projectManagerID):
    return get_developers_by_manager(projectManagerID)