from auth.password_handler import hash_password

password = "rahul123"

hashed = hash_password(password)

print(hashed)