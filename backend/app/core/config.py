from pydantic_settings import BaseSettings
from typing import List, Literal
import os

class Settings(BaseSettings):
    # Project
    PROJECT_NAME: str = "VacanceIA"
    VERSION: str = "0.1.0"
    ENVIRONMENT: str = "development"

    # Security - Must be set in .env for production
    SECRET_KEY: str = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production-min-32-chars")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "https://vacanceia.io",
    ]
    ALLOWED_HOSTS: List[str] = ["localhost", "127.0.0.1", "vacanceia.io", "*"]

    # Database
    DATABASE_URL: str = "postgresql://user:password@localhost:5432/vacanceia"

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # AI Provider Selection: "openai", "anthropic", "gemini"
    AI_PROVIDER: Literal["openai", "anthropic", "gemini"] = "gemini"

    # AI APIs
    OPENAI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""
    GOOGLE_GEMINI_API_KEY: str = ""
    HUGGINGFACE_API_KEY: str = ""

    # AI Model Configuration
    OPENAI_MODEL: str = "gpt-3.5-turbo"
    ANTHROPIC_MODEL: str = "claude-3-sonnet-20240229"
    GEMINI_MODEL: str = "gemini-1.5-flash"

    # External APIs
    AMADEUS_API_KEY: str = ""
    AMADEUS_API_SECRET: str = ""
    GOOGLE_MAPS_API_KEY: str = ""
    OPENWEATHER_API_KEY: str = ""

    # Monitoring
    SENTRY_DSN: str = ""

    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = 60

    # Email
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
