import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

# Load .env file explicitly if it exists
env_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env")
if os.path.exists(env_path):
    load_dotenv(env_path)

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://postgres:postgrespassword@localhost:5432/legalflow"
    JWT_SECRET: str = "supersecretjwtkeyforlegalflowmvpdevelopmentonly12345"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours

    # Integrations
    OPENAI_API_KEY: str = ""
    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""
    SUPABASE_BUCKET: str = "legalflow-documents"

    class Config:
        case_sensitive = True

settings = Settings()
