from pydantic_settings import BaseSettings
from pydantic import field_validator
from typing import List
import os

class Settings(BaseSettings):
    PROJECT_NAME: str = "BI Copilot AI"
    VERSION: str = "2.0.0"
    API_V1_STR: str = "/api"
    
    # LLM Provider: "ollama" atau "groq"
    LLM_PROVIDER: str = "ollama"
    
    # Ollama Config
    OLLAMA_HOST: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "qwen2.5:7b"
    
    # Groq Config
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "mixtral-8x7b-32768"
    
    FRONTEND_URL: str = "http://localhost:3000"
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://frontend:3000"
    ]
    
    MAX_UPLOAD_SIZE: int = 50 * 1024 * 1024
    ALLOWED_EXTENSIONS: str = "csv,xlsx,xls"
    
    DATABASE_PATH: str = "./data/sessions.db"
    CHROMADB_PATH: str = "./chromadb_storage"
    UPLOAD_DIR: str = "./data/uploads"
    LOG_DIR: str = "./logs"
    
    CACHE_TTL: int = 300
    
    LLM_TEMPERATURE: float = 0.7
    LLM_TOP_P: float = 0.9
    LLM_MAX_TOKENS: int = 2048
    LLM_TIMEOUT: int = 120
    LLM_MAX_RETRIES: int = 3
    
    LANGCHAIN_TRACING_V2: str = "false"
    LANGCHAIN_ENDPOINT: str = "https://api.smith.langchain.com"
    LANGCHAIN_API_KEY: str = ""
    LANGCHAIN_PROJECT: str = "bi-copilot-ai"
    
    class Config:
        case_sensitive = True
        env_file = ".env"

    @property
    def allowed_extensions_list(self) -> List[str]:
        return [e.strip() for e in self.ALLOWED_EXTENSIONS.split(",")]

settings = Settings()

def ensure_directories():
    import os
    os.makedirs("./data", exist_ok=True)
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(settings.LOG_DIR, exist_ok=True)
    os.makedirs(settings.CHROMADB_PATH, exist_ok=True)

def setup_langsmith():
    if not settings.LANGCHAIN_API_KEY or settings.LANGCHAIN_API_KEY == "your_api_key_here":
        return False
    
    os.environ["LANGCHAIN_TRACING_V2"] = "true"
    os.environ["LANGCHAIN_ENDPOINT"] = settings.LANGCHAIN_ENDPOINT
    os.environ["LANGCHAIN_API_KEY"] = settings.LANGCHAIN_API_KEY
    os.environ["LANGCHAIN_PROJECT"] = settings.LANGCHAIN_PROJECT
    return True

ensure_directories()
langsmith_enabled = setup_langsmith()
