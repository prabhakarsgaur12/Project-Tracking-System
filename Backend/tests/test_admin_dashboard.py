from fastapi.testclient import TestClient
from app import app

client = TestClient(app)



# Helper Function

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


# Admin Dashboard Success


def test_admin_dashboard_success():
    token = get_admin_token()
    headers = {
        "Authorization": f"Bearer {token}"
    }
    response = client.get(
        "/admin/dashboard",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert "totalProjects" in data
    assert "totalTasks" in data
    assert "completedTasks" in data
    assert "pendingTasks" in data
    assert "totalDevelopers" in data
    assert "totalProjectManagers" in data
    assert "recentActivity" in data



# Without Token

def test_admin_dashboard_without_token():
    response = client.get("/admin/dashboard")
    assert response.status_code == 401


# Invalid Token


def test_admin_dashboard_invalid_token():
    headers = {
        "Authorization": "Bearer InvalidToken123"
    }
    response = client.get(
        "/admin/dashboard",
        headers=headers
    )
    assert response.status_code == 401