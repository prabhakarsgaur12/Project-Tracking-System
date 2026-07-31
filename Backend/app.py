from fastapi import FastAPI, HTTPException, Depends
from typing import Optional
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel



from models import (
    LoginRequest,
    Project,
    ProjectStatusUpdate,
    Developer,
    DeveloperUpdate,
    Transaction,
    ManagerTaskCreate
)

# ==========================
# AUTH
# ==========================

from auth.jwt_handler import create_access_token
from auth.auth_bearer import JWTBearer

from service.auth_service import (
    login_service,
    developer_login_service,
    project_manager_login_service,
    
)

# ==========================
# ROUTERS
# ==========================

from developer import router as developer_router
from project_manager import router as project_manager_router
from manager_developer_routes import router as manager_developer_router

# ==========================
# PROJECT SERVICES
# ==========================

from service.project_service import (

    # Projects
    get_projects_service,
    add_project_service,
    delete_project_service,
    update_project_service,
    update_project_status_by_manager_service,

    # Tasks
    get_tasks_service,
    add_task_service,
    project_tasks_service,
    delete_task_service,
    update_task_service,

    # Developers
    get_developers_service,
    add_developer_service,
    delete_developer_service,
    update_developer_service,

    # Transaction Reports
    get_transaction_reports_service,
    add_transaction_service,
    update_transaction_service,
    delete_transaction_service,
    
    get_projects_by_manager_service,
    get_manager_dashboard_service,
    get_admin_dashboard_service,
    get_manager_reports_service,
    
)

# ==========================
# FASTAPI APP
# ==========================

app = FastAPI(
    title="Project Tracking System API",
    version="1.0"
)
# ==========================
# ROUTERS
# ==========================

app.include_router(developer_router)
app.include_router(project_manager_router)
app.include_router(manager_developer_router)

# ==========================
# CORS
# ==========================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================================================
# PROJECT ROUTES
# =========================================================

@app.post("/projects", dependencies=[Depends(JWTBearer())])
def add_projects(project: Project):
    return add_project_service(
        project.projectName,
        project.startDate,
        project.endDate,
        project.status,
        project.projectManagerID # This will now work correctly
    )


@app.get("/projects", dependencies=[Depends(JWTBearer())])
def get_projects():
    return get_projects_service()


@app.put("/projects/{projectID}", dependencies=[Depends(JWTBearer())])
def update_project_api(projectID: int, project: Project):

    rows = update_project_service(projectID, project)

    if rows == 0:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    return {
        "message": "Project updated successfully"
    }


@app.delete("/projects/{projectID}", dependencies=[Depends(JWTBearer())])
def delete_project(projectID: int):
    return delete_project_service(projectID)


# =========================================================
# TASK ROUTES
# =========================================================

@app.post("/tasks", dependencies=[Depends(JWTBearer())])
def add_task(task: ManagerTaskCreate):
    return add_task_service(
        task.projectID,
        task.taskName,
        task.status,
        task.developerID,
        task.dueDate,
        task.priority
    )


@app.get("/tasks", dependencies=[Depends(JWTBearer())])
def get_tasks():
    return get_tasks_service()


@app.get("/project_tasks", dependencies=[Depends(JWTBearer())])
def get_project_tasks(projectManagerID: Optional[int] = None):
    return project_tasks_service(projectManagerID)


@app.put("/tasks/{taskID}", dependencies=[Depends(JWTBearer())])
def update_task_api(taskID: int, task: ManagerTaskCreate): # Changed to ManagerTaskCreate for consistency

    rows = update_task_service(taskID, task)

    if rows == 0:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    return {
        "message": "Task updated successfully"
    }


@app.delete("/tasks/{taskID}", dependencies=[Depends(JWTBearer())])
def delete_task(taskID: int):
    return delete_task_service(taskID)


# =========================================================
# DEVELOPER ROUTES
# =========================================================

@app.post("/developers", dependencies=[Depends(JWTBearer())])
def add_developer(developer: Developer):
    return add_developer_service(
        developer.developerName,
        developer.email,
        developer.mobileNo,
        developer.password,
        developer.status
    )


@app.get("/developers", dependencies=[Depends(JWTBearer())])
def get_developers():
    return get_developers_service()


@app.put("/developers/{developerID}", dependencies=[Depends(JWTBearer())])
def update_developer_api(developerID: int, developer: DeveloperUpdate): # Use DeveloperUpdate
    # This endpoint is now for Admin. Manager uses /manager/developers/{id}
    # The logic is now in manager_developer_routes.py and can be shared.
    # For simplicity, let's call the same update logic as the manager's route.
    from manager_developer_routes import update_manager_developer
    return update_manager_developer(developerID, developer)


@app.delete("/developers/{developerID}", dependencies=[Depends(JWTBearer())])
def remove_developer(developerID: int):
    return delete_developer_service(developerID)


# =========================================================
# TRANSACTION ROUTES
# =========================================================

@app.get("/transaction_report", dependencies=[Depends(JWTBearer())])
def transaction_report():
    return get_transaction_reports_service()


@app.post("/transaction_report", dependencies=[Depends(JWTBearer())])
def add_transaction(transaction: Transaction):
    return add_transaction_service(
        transaction.taskID,
        transaction.developerID,
        transaction.transactionDate,
        transaction.status
    )


@app.put("/transaction_report/{transactionId}", dependencies=[Depends(JWTBearer())])
def update_transaction(
    transactionId: int,
    transaction: Transaction
):
    return update_transaction_service(
        transactionId,
        transaction
    )


@app.delete("/transaction_report/{transactionId}", dependencies=[Depends(JWTBearer())])
def delete_transaction(transactionId: int):
    return delete_transaction_service(transactionId)

# =========================================================
# MANAGER PANEL ROUTES
# =========================================================

@app.get("/manager/projects/{project_manager_id_str}", dependencies=[Depends(JWTBearer())])
def get_manager_projects(project_manager_id_str: str):
    """
    Returns projects for a specific manager.
    """
    if not project_manager_id_str.isdigit():
        return []  # Return an empty list if the ID is not a valid number (e.g., "null")
    projectManagerID = int(project_manager_id_str)
    return get_projects_by_manager_service(projectManagerID)


@app.put("/manager/projects/{projectID}/status", dependencies=[Depends(JWTBearer())])
def update_manager_project_status_api(projectID: int, status_update: ProjectStatusUpdate):
    """
    Updates the status of a specific project for a manager.
    """
    rows_affected = update_project_status_by_manager_service(projectID, status_update.status)

    if rows_affected == 0:
        raise HTTPException(status_code=404, detail="Project not found or status is already the same.")

    return {
        "message": "Project status updated successfully"
    }


@app.get("/manager/tasks/{projectManagerID}", dependencies=[Depends(JWTBearer())])
def get_manager_tasks(projectManagerID: int):
    return project_tasks_service(projectManagerID)


@app.post("/manager/tasks", dependencies=[Depends(JWTBearer())])
def add_manager_task_api(task: ManagerTaskCreate):
    """
    Adds a new task. Same as for admin.
    """
    return add_task_service(
        task.projectID,
        task.taskName,
        task.status,
        task.developerID,
        task.dueDate,
        task.priority
    )

@app.put("/manager/tasks/{taskID}", dependencies=[Depends(JWTBearer())])
def update_manager_task_api(taskID: int, task: ManagerTaskCreate):

    rows = update_task_service(taskID, task)

    if rows == -1:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
    )

    return {
        "message": "Task updated successfully"
    }


@app.delete("/manager/tasks/{taskID}", dependencies=[Depends(JWTBearer())])
def delete_manager_task(taskID: int):
    """
    Deletes a task. Same as for admin.
    """
    return delete_task_service(taskID)

# =========================================================
# ADMIN PANEL ROUTES
# =========================================================
@app.get("/admin/dashboard", dependencies=[Depends(JWTBearer())])
def get_admin_dashboard():
    return get_admin_dashboard_service()

@app.post("/login")
def login_api(login: LoginRequest):

    # ==========================================
    # ADMIN LOGIN
    # ==========================================
    if login.role == "admin":
        admin = login_service(login.username, login.password)
        if admin is None:
            return {"message": "Invalid Username or Password"}

        access_token = create_access_token(
            {"sub": admin["username"], "role": "admin"}
        )
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "role": "admin",
            "username": admin["username"]
        }

    # ==========================================

    # DEVELOPER LOGIN

    # ==========================================



    elif login.role == "developer":



        developer = developer_login_service(

            login.username,

            login.password

        )



        if developer is None:

            return {

                "message": "Invalid Username or Password"

            }



        access_token = create_access_token(

            {

                "sub": developer["developerName"],

                "developerID": developer["developerID"],

                "role": "developer"

            }

        )



        return {

            "access_token": access_token,

            "token_type": "bearer",

            "role": "developer",

            "developerID": developer["developerID"],

            "developerName": developer["developerName"]

        }


    # ==========================================
    # PROJECT MANAGER LOGIN (Yahan change kiya hai)
    # ==========================================
    elif login.role == "manager":
        manager = project_manager_login_service(login.username, login.password)
        
        if manager is None:
            return {"message": "Invalid Username or Password"}

        # -------------------------------------------------------------
        # NAYI CONDITION: Check status before giving token
        # -------------------------------------------------------------
        if manager.get("status", "").lower() == "inactive":
            # Agar frontend mein 403 error catch karna hai toh return ki jagah ye use karein:
            # raise HTTPException(status_code=403, detail="Your account is Inactive.")
            
            return {
                "message": "Your account is Inactive. Please contact the Admin."
            }
        # -------------------------------------------------------------

        access_token = create_access_token(
            {
                "sub": manager["projectManagerName"],
                "projectManagerID": manager["projectManagerID"],
                "role": "manager"
            }
        )
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "role": "manager",
            "projectManagerID": manager["projectManagerID"],
            "projectManagerName": manager["projectManagerName"]
        }

    # ==========================================
    # INVALID ROLE
    # ==========================================
    return {"message": "Invalid Role Selected"}
# =========================================================
# ROOT
# =========================================================

@app.get("/")
def home():
    return {
        "message": "Project Tracking System API is Running..."
    }

#project manager
@app.get("/manager_projects/{projectManagerID}")
def manager_projects(projectManagerID: int):
    return get_projects_by_manager_service(projectManagerID)

@app.get("/manager_dashboard/{projectManagerID}")
def manager_dashboard(projectManagerID: int):
    return get_manager_dashboard_service(projectManagerID)

# @app.get("/manager/reports", dependencies=[Depends(JWTBearer())])
# def get_manager_reports_api(projectManagerID: int):
#     return get_manager_reports_service(projectManagerID)

@app.get("/manager/reports")
def get_manager_reports_api(user=Depends(JWTBearer())):
    projectManagerID = user["projectManagerID"]
    return get_manager_reports_service(projectManagerID)
