"""
Authentication API endpoints
"""
from fastapi import APIRouter, HTTPException, Depends

from app.schemas.auth import RegisterRequest, LoginRequest, LoginResponse
from app.schemas.common import SuccessResponse
from app.services.auth_service import AuthService
from app.core.dependencies import get_current_user

router = APIRouter()


@router.post("/register", response_model=LoginResponse)
async def register(data: RegisterRequest):
    """
    Register a new user
    
    - **email**: Valid email address
    - **password**: Minimum 8 characters
    - **full_name**: Full name of the user
    - **role**: One of: patient, doctor, receptionist, clinic_admin
    """
    service = AuthService()
    return await service.register(data)


@router.post("/login", response_model=LoginResponse)
async def login(data: LoginRequest):
    """
    Login user and return JWT tokens
    
    - **email**: User's email
    - **password**: User's password
    """
    service = AuthService()
    return await service.login(data)


@router.post("/logout", response_model=SuccessResponse)
async def logout(current_user: dict = Depends(get_current_user)):
    """
    Logout current user
    """
    service = AuthService()
    result = await service.logout(current_user["id"])
    return SuccessResponse(message=result["message"])


@router.get("/me")
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """
    Get current user information
    """
    return current_user
