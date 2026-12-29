from fastapi import APIRouter, HTTPException, Body
from fastapi import Depends
from fastapi import status
from sqlalchemy.sql.annotation import Annotated

from backend.app.api.deps import get_current_user
from backend.app.exceptions.exceptions import UserAlreadyExists, InvalidCredentials, UserInactive
from backend.app.models import User
from backend.app.schemas.token import Token
from backend.app.schemas.user import UserCreate, UserResponse, UserLogin
from backend.app.services.auth_service import AuthService
from backend.dependencies.dependencies import get_auth_service

auth_router = APIRouter(prefix="/auth")

@auth_router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(
        user_data: UserCreate,
        auth_service: AuthService = Depends(get_auth_service)
):
    try:
        return auth_service.register(user_data)
    except UserAlreadyExists:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT,
                            detail="User with that email already exists")

@auth_router.post("/login", response_model=Token)
def login_user(user_data: UserLogin, auth_service: AuthService = Depends(get_auth_service)):
    try:
        return auth_service.login(user_data)
    except InvalidCredentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,
                            detail="Wrong email or password")
    except UserInactive:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,
                            detail="User is inactive")

@auth_router.get("/me", response_model=UserResponse)
def get_me(
    current_user: User = Depends(get_current_user),
):
    return current_user

