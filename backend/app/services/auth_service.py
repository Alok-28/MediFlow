"""
Authentication service - handles user registration, login, and token management
"""
from typing import Dict, Any
from fastapi import HTTPException, status

from app.core.security import create_access_token, create_refresh_token, get_password_hash, verify_password
from app.database.supabase_client import get_supabase_client
from app.schemas.auth import RegisterRequest, LoginRequest


class AuthService:
    """Authentication service"""
    
    def __init__(self):
        self.supabase = get_supabase_client()
    
    async def register(self, data: RegisterRequest) -> Dict[str, Any]:
        """Register a new user"""
        try:
            # Create user in Supabase Auth
            auth_response = self.supabase.auth.sign_up({
                "email": data.email,
                "password": data.password,
                "options": {
                    "data": {
                        "full_name": data.full_name,
                        "phone": data.phone,
                        "role": data.role
                    }
                }
            })
            
            if not auth_response.user:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Failed to create user"
                )
            
            user_id = auth_response.user.id
            
            # Create profile in profiles table
            profile_data = {
                "id": user_id,
                "email": data.email,
                "full_name": data.full_name,
                "phone": data.phone,
                "role": data.role
            }
            
            profile_response = self.supabase.table("profiles").insert(profile_data).execute()
            
            # Create role-specific record if patient or doctor
            if data.role == "patient":
                self.supabase.table("patients").insert({"user_id": user_id}).execute()
            
            # Generate tokens
            access_token = create_access_token({"sub": user_id})
            refresh_token = create_refresh_token({"sub": user_id})
            
            return {
                "access_token": access_token,
                "refresh_token": refresh_token,
                "token_type": "bearer",
                "user": profile_response.data[0] if profile_response.data else profile_data
            }
            
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Registration failed: {str(e)}"
            )
    
    async def login(self, data: LoginRequest) -> Dict[str, Any]:
        """Login user"""
        try:
            # Authenticate with Supabase
            auth_response = self.supabase.auth.sign_in_with_password({
                "email": data.email,
                "password": data.password
            })
            
            if not auth_response.user:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid credentials"
                )
            
            user_id = auth_response.user.id
            
            # Get user profile
            profile_response = self.supabase.table("profiles").select("*").eq("id", user_id).single().execute()
            
            if not profile_response.data:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="User profile not found"
                )
            
            # Generate tokens
            access_token = create_access_token({"sub": user_id})
            refresh_token = create_refresh_token({"sub": user_id})
            
            return {
                "access_token": access_token,
                "refresh_token": refresh_token,
                "token_type": "bearer",
                "user": profile_response.data
            }
            
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Login failed: {str(e)}"
            )
    
    async def logout(self, user_id: str) -> Dict[str, str]:
        """Logout user"""
        try:
            self.supabase.auth.sign_out()
            return {"message": "Successfully logged out"}
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Logout failed: {str(e)}"
            )
