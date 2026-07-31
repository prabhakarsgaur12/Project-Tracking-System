from fastapi import APIRouter

from project_manager_model import (
    ProjectManagerCreate,
    ProjectManagerUpdate,
    ProjectManagerPasswordUpdate
)

from service.project_manager_service import (
    add_project_manager_service,
    get_all_project_managers_service,
    get_project_manager_by_id_service,
    update_project_manager_service,
    delete_project_manager_service,
    update_project_manager_password_service
)

router = APIRouter(
    prefix="/project-managers",
    tags=["Project Managers"]
)


# Add Project Manager
@router.post("/")
def add_project_manager(projectManager: ProjectManagerCreate):
    return add_project_manager_service(projectManager)


# Get All Project Managers
@router.get("/")
def get_all_project_managers():
    return get_all_project_managers_service()


# Get Project Manager By ID
@router.get("/{projectManagerID}")
def get_project_manager_by_id(projectManagerID: int):
    return get_project_manager_by_id_service(projectManagerID)


# Update Project Manager
@router.put("/{projectManagerID}")
def update_project_manager(
    projectManagerID: int,
    projectManager: ProjectManagerUpdate
):
    return update_project_manager_service(projectManagerID, projectManager)


# Delete Project Manager
@router.delete("/{projectManagerID}")
def delete_project_manager(projectManagerID: int):
    return delete_project_manager_service(projectManagerID)


# Update Project Manager Password
@router.put("/{projectManagerID}/password")
def update_project_manager_password(
    projectManagerID: int,
    passwordData: ProjectManagerPasswordUpdate
):
    return update_project_manager_password_service(
        projectManagerID,
        passwordData
    )

