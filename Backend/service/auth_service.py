from repositories.auth_repository import get_admin_by_username
from repositories.auth_repository import get_developer_by_name
from repositories.project_manager_repository import get_project_manager_by_name
from auth.password_handler import verify_password


def login_service(username, password):

    admin = get_admin_by_username(username)

    if admin is None:
        return None

    if not verify_password(password, admin["password"]):
        return None

    return admin

def developer_login_service(username, password):

    developer = get_developer_by_name(username)

    if developer is None:
        return None

    if not verify_password(password, developer["password"]):
        return None

    return developer

# ==========================================
# Project Manager Login
# ==========================================

def project_manager_login_service(username, password):

    project_manager = get_project_manager_by_name(username)

    if project_manager is None:
        return None

    if not verify_password(password, project_manager["password"]):
        return None

    return project_manager
