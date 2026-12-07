"""
Application configuration
"""
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    """Application settings"""
    
    # API Settings
    API_V1_PREFIX: str = "/api"
    PROJECT_NAME: str = "MediFlow API"
    VERSION: str = "1.0.0"
    DEBUG: bool = True
    
    # Security
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Supabase
    SUPABASE_URL: str
    SUPABASE_KEY: str  # Service role key
    SUPABASE_ANON_KEY: str = ""
    
    # CORS
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:5174,https://medi-flow-vya7.vercel.app"
    
    @property
    def cors_origins_list(self) -> List[str]:
        """Convert CORS_ORIGINS string to list"""
        origins = [origin.strip() for origin in self.CORS_ORIGINS.split(",")]
        # In production, also allow the specific Vercel domain
        if not self.DEBUG:
            origins.append("https://medi-flow-vya7.vercel.app")
        return origins if origins else ["*"]
    
    # Email (Optional)
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    EMAIL_FROM: str = ""
    
    # Storage
    PRESCRIPTIONS_BUCKET: str = "prescriptions"
    DOCUMENTS_BUCKET: str = "documents"
    
    # Pagination
    DEFAULT_PAGE_SIZE: int = 20
    MAX_PAGE_SIZE: int = 100
    
    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()

# Debug: Print loaded config (remove in production)
if settings.DEBUG:
    print(f"🔧 Config Debug:")
    print(f"  SUPABASE_URL: {settings.SUPABASE_URL}")
    print(f"  SUPABASE_KEY length: {len(settings.SUPABASE_KEY)} chars")
    print(f"  SUPABASE_KEY starts with: {settings.SUPABASE_KEY[:20]}...")
