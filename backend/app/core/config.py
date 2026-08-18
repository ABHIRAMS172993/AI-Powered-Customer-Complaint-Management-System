import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "AIVOA QMS Complaint Assistant"
    API_V1_STR: str = "/api"
    
    # Active Models from your Groq Key
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    EXTRACTION_MODEL: str = "openai/gpt-oss-120b"
    REASONING_MODEL: str = "openai/gpt-oss-120b"
    
    # Database Settings
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "mysql+pymysql://root:password@localhost:3306/qms_complaints"
    )

    class Config:
        case_sensitive = True
        env_file = ".env"

settings = Settings()