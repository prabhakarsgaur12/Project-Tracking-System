from fastapi import APIRouter, Depends, HTTPException
from auth.auth_bearer import JWTBearer

from models import Developer, DeveloperUpdate
from service.project_service import (
    get_developers_service,
    add_developer_service,
    update_developer_service,
    delete_developer_service,
)

router = APIRouter(
    prefix="/manager/developers",
    tags=["Manager - Developers"],
    dependencies=[Depends(JWTBearer())]
)

# =========================================================
# MANAGER - DEVELOPER ROUTES
# =========================================================

@router.get("/")
def get_manager_developers():
    """
    Returns all developers. Same as for admin.
    """
    return get_developers_service()


@router.post("/")
def add_manager_developer(developer: Developer):
    """
    Adds a new developer. Same as for admin.
    """
    # Here we can add logic to check if the developer already exists
    # For now, we'll just call the service
    result = add_developer_service(
        developer.developerName,
        developer.email,
        developer.mobileNo,
        developer.password,
        developer.status
    )
    if "message" in result and "Successfully" in result["message"]:
        return result
    raise HTTPException(status_code=400, detail=result.get("message", "Failed to add developer"))


@router.put("/{developerID}")
def update_manager_developer(developerID: int, developer: DeveloperUpdate):
    """
    Updates a developer. Same as for admin.
    """
    rows = update_developer_service(
        developerID,
        developer
    )

    if rows == 0:
        raise HTTPException(
            status_code=404,
            detail="Developer not found"
        )

    return {"message": "Developer updated successfully"}


@router.delete("/{developerID}")
def delete_manager_developer(developerID: int):
    """
    Deletes a developer. Same as for admin.
    """
    result = delete_developer_service(developerID)
    if "message" in result and "Successfully" in result["message"]:
        return result

    raise HTTPException(status_code=404, detail=result.get("message", "Developer not found"))