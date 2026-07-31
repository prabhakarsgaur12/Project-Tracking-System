from dbconnect import get_connection


def get_admin_by_username(username):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    sql = """
    SELECT *
    FROM admin_master
    WHERE username = %s
    """
    cursor.execute(sql, (username,))
    admin = cursor.fetchone()
    cursor.close()
    conn.close()
    return admin

def get_developer_by_name(developerName):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    sql = """
    SELECT *
    FROM developer_master
    WHERE developerName = %s
    """
    cursor.execute(sql, (developerName,))
    developer = cursor.fetchone()
    cursor.close()
    conn.close()
    return developer
