from fastapi import APIRouter, Depends
from pydantic import BaseModel

from auth.auth_bearer import JWTBearer

from service.developer_service import (
    developer_dashboard_service,
    get_my_projects_service,
    get_my_tasks_service,
    get_task_service,
    update_task_status_service,
    get_profile_service,
    change_password_service,
    update_project_status
)

router = APIRouter(
    prefix="/developer",
    tags=["Developer"]
)

class TaskStatus(BaseModel):
    status: str


class ChangePassword(BaseModel):
    password: str

class ProjectStatus(BaseModel):
    status: str

@router.get("/dashboard")
def dashboard(user=Depends(JWTBearer())):
    developerID = user["developerID"]
    return developer_dashboard_service(developerID)

@router.get("/projects")
def my_projects(user=Depends(JWTBearer())):
    developerID = user["developerID"]
    return get_my_projects_service(developerID)

@router.get("/tasks")
def my_tasks(user=Depends(JWTBearer())):
    developerID = user["developerID"]
    return get_my_tasks_service(developerID)

@router.get("/profile")
def profile(user=Depends(JWTBearer())):
    developerID = user["developerID"]
    return get_profile_service(developerID)

@router.put("/task/{taskID}", dependencies=[Depends(JWTBearer())])
def update_task(taskID: int, task: TaskStatus):
    return update_task_status_service(taskID, task.status)

@router.put("/project/{projectID}")
def update_project(
    projectID: int,
    project: ProjectStatus,
    user=Depends(JWTBearer())
):

    developerID = user["developerID"]

    return update_project_status(
        projectID,
        developerID,
        project.status
    )


@router.put("/change-password")
def change_password(password: ChangePassword, user=Depends(JWTBearer())):
    developerID = user["developerID"]
    return change_password_service(
        developerID,
        password.password
    )