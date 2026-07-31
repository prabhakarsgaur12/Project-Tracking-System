from fastapi.testclient import TestClient
from app import app

client = TestClient(app)

from fastapi.testclient import TestClient
from app import app

client = TestClient(app)

# =====================================================
# ADMIN LOGIN TESTS
# =====================================================

def test_admin_login_success():

    response = client.post(
        "/login",
        json={
            "role": "admin",
            "username": "admin",
            "password": "admin123"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["role"] == "admin"
    assert data["token_type"] == "bearer"
    assert data["username"] == "admin"


def test_admin_login_wrong_password():

    response = client.post(
        "/login",
        json={
            "role": "admin",
            "username": "admin",
            "password": "wrongpassword"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "message" in data
    assert data["message"] == "Invalid Username or Password"


def test_admin_login_wrong_username():

    response = client.post(
        "/login",
        json={
            "role": "admin",
            "username": "wronguser",
            "password": "admin123"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "message" in data
    assert data["message"] == "Invalid Username or Password"


def test_admin_login_wrong_role():

    response = client.post(
        "/login",
        json={
            "role": "wrongrole",
            "username": "admin",
            "password": "admin123"
        }
    )

    assert response.status_code == 200


# =====================================================
# DEVELOPER LOGIN TESTS
# =====================================================

def test_developer_login_success():

    response = client.post(
        "/login",
        json={
            "role": "developer",
            "username": "ram",
            "password": "ram123"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["role"] == "developer"
    assert data["token_type"] == "bearer"
    assert "developerID" in data
    assert "developerName" in data


def test_developer_login_wrong_password():

    response = client.post(
        "/login",
        json={
            "role": "developer",
            "username": "ram",
            "password": "wrongpassword"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "message" in data
    assert data["message"] == "Invalid Username or Password"


def test_developer_login_wrong_username():

    response = client.post(
        "/login",
        json={
            "role": "developer",
            "username": "wronguser",
            "password": "ram123"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "message" in data
    assert data["message"] == "Invalid Username or Password"


# =====================================================
# MANAGER LOGIN TESTS
# =====================================================

def test_manager_login_success():

    response = client.post(
        "/login",
        json={
            "role": "manager",
            "username": "shyam",
            "password": "shyam123"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["role"] == "manager"
    assert data["token_type"] == "bearer"
    assert "projectManagerID" in data
    assert "projectManagerName" in data


def test_manager_login_wrong_password():

    response = client.post(
        "/login",
        json={
            "role": "manager",
            "username": "shyam",
            "password": "wrongpassword"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "message" in data
    assert data["message"] == "Invalid Username or Password"


def test_manager_login_wrong_username():

    response = client.post(
        "/login",
        json={
            "role": "manager",
            "username": "wrongmanager",
            "password": "shyam123"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "message" in data
    assert data["message"] == "Invalid Username or Password"