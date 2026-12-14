from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi import Request, HTTPException
from jose import jwt, JWTError

from auth.jwt_handler import SECRET_KEY, ALGORITHM


class JWTBearer(HTTPBearer):

    def __init__(self):
        super().__init__(auto_error=False)

    async def __call__(self, request: Request):

        credentials: HTTPAuthorizationCredentials = await super().__call__(request)

        if credentials is None:
            raise HTTPException(
                status_code=401,
                detail="Authorization token is missing"
            )

        if credentials.scheme != "Bearer":
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication scheme"
            )

        token = credentials.credentials

        try:
            payload = jwt.decode(
                token,
                SECRET_KEY,
                algorithms=[ALGORITHM]
            )

            return payload

        except JWTError:
            raise HTTPException(
                status_code=401,
                detail="Invalid or Expired Token"
            )