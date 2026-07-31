from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


# ==========================================
# Helper Function
# ==========================================

def get_admin_token():

    response = client.post(
        "/login",
        json={
            "role": "admin",
            "username": "admin",
            "password": "admin123"
        }
    )

    return response.json()["access_token"]


# ==========================================
# Get Projects
# ==========================================

def test_get_projects_success():

    token = get_admin_token()

    headers = {
        "Authorization": f"Bearer {token}"
    }

    response = client.get(
        "/projects",
        headers=headers
    )

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_projects_without_token():

    response = client.get("/projects")

    assert response.status_code == 401


def test_get_projects_invalid_token():

    headers = {
        "Authorization": "Bearer InvalidToken"
    }

    response = client.get(
        "/projects",
        headers=headers
    )

    assert response.status_code == 401


# ==========================================
# Add Project
# ==========================================

def test_add_project_success():

    token = get_admin_token()

    headers = {
        "Authorization": f"Bearer {token}"
    }

    response = client.post(
        "/projects",
        headers=headers,
        json={
            "projectName": "Pytest Demo Project",
            "startDate": "2026-07-09",
            "endDate": "2026-07-20",
            "status": "Pending",
            "projectManagerID": 1
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["message"] == "Project Added Successfully"


# ==========================================
# Update Project
# ==========================================

def test_update_project_not_found():

    token = get_admin_token()

    headers = {
        "Authorization": f"Bearer {token}"
    }

    response = client.put(
        "/projects/99999",
        headers=headers,
        json={
            "projectName": "Updated Project",
            "startDate": "2026-07-09",
            "endDate": "2026-07-20",
            "status": "Completed",
            "projectManagerID": 1
        }
    )

    assert response.status_code == 404


# ==========================================
# Delete Project
# ==========================================

def test_delete_project_success():

    token = get_admin_token()

    headers = {
        "Authorization": f"Bearer {token}"
    }

    response = client.delete(
        "/projects/1",
        headers=headers
    )

    assert response.status_code == 200