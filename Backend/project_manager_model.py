from pydantic import BaseModel
from typing import Optional


class ProjectManagerCreate(BaseModel):
    projectManagerName: str
    email: str
    mobileNo: str
    password: str
    status: Optional[str] = "Active"


class ProjectManagerUpdate(BaseModel):
    projectManagerName: str
    email: str
    mobileNo: str
    status: str


class ProjectManagerPasswordUpdate(BaseModel):
    password: str