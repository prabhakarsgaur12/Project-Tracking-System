import os

import pytest

from auth.password_handler import hash_password
from dbconnect import get_connection


@pytest.fixture(scope="session", autouse=True)
def seed_test_users():
    if not os.getenv("DB_NAME", "").endswith("_test"):
        raise RuntimeError("Backend tests must use a database ending in '_test'")

    conn = get_connection()
    cursor = conn.cursor()

    admin_password = hash_password("admin123")
    developer_password = hash_password("ram123")
    manager_password = hash_password("shyam123")

    cursor.execute(
        """
        INSERT INTO admin_master (username, password)
        VALUES (%s, %s)
        ON DUPLICATE KEY UPDATE password = %s
        """,
        ("admin", admin_password, admin_password),
    )
    cursor.execute(
        """
        INSERT INTO developer_master
            (developerID, developerName, email, password)
        VALUES (1, %s, %s, %s)
        ON DUPLICATE KEY UPDATE
            developerName = VALUES(developerName),
            password = VALUES(password)
        """,
        ("ram", "ram@example.test", developer_password),
    )
    cursor.execute(
        """
        INSERT INTO project_manager_master
            (projectManagerID, projectManagerName, email, mobileNo, password)
        VALUES (1, %s, %s, %s, %s)
        ON DUPLICATE KEY UPDATE
            projectManagerName = VALUES(projectManagerName),
            password = VALUES(password)
        """,
        ("shyam", "shyam@example.test", "0000000001", manager_password),
    )

    conn.commit()
    cursor.close()
    conn.close()
