from pydantic import BaseModel
from typing import Optional


class LoginRequest(BaseModel):
    role: str
    username: str
    password: str


class Project(BaseModel):
    projectName: str
    startDate: str
    endDate: str
    status: str
    projectManagerID: int = None


class Developer(BaseModel):
    developerName: str
    email: str
    mobileNo: str
    password: Optional[str] = None
    status: str = "Active"


class DeveloperUpdate(BaseModel):
    developerName: str
    email: str
    mobileNo: str
    status: str
    password: Optional[str] = None


class Task(BaseModel):
    projectID: int
    taskName: str
    status: str
    developerID: Optional[int] = None   # <-- Optional lagayein
    dueDate: Optional[str] = None       # <-- Optional lagayein
    priority: Optional[str] = None


class Transaction(BaseModel):
    taskID: int
    developerID: int
    transactionDate: str
    status: str


class ManagerTaskCreate(BaseModel):
    taskName: str
    projectID: int
    developerID: Optional[int] = None
    dueDate: Optional[str] = None
    priority: str
    status: str


class ProjectStatusUpdate(BaseModel):
    status: str