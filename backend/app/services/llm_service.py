import os
from typing import Optional
from langchain_ollama import ChatOllama
from langchain_groq import ChatGroq
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from ..core.logging import Logger
from ..core.config import settings

logger = Logger().get_logger('llm_service')

class LLMService:
    def __init__(self):
        self.provider = settings.LLM_PROVIDER.lower()
        self.temperature = settings.LLM_TEMPERATURE
        self.top_p = settings.LLM_TOP_P
        self.max_tokens = settings.LLM_MAX_TOKENS
        self.timeout = settings.LLM_TIMEOUT
        self.max_retries = settings.LLM_MAX_RETRIES
        self.llm = None
        self._initialize_llm()
    
    def _initialize_llm(self):
        """Initialize LLM based on provider"""
        try:
            if self.provider == "groq":
                if not settings.GROQ_API_KEY:
                    logger.error("GROQ_API_KEY not set in environment")
                    self.llm = None
                    return
                
                self.llm = ChatGroq(
                    api_key=settings.GROQ_API_KEY,
                    model=settings.GROQ_MODEL,
                    temperature=self.temperature,
                    max_tokens=self.max_tokens,
                    timeout=self.timeout
                )
                logger.info(f"Groq initialized: model={settings.GROQ_MODEL}")
            
            elif self.provider == "ollama":
                self.llm = ChatOllama(
                    model=settings.OLLAMA_MODEL,
                    base_url=settings.OLLAMA_HOST,
                    temperature=self.temperature,
                    top_p=self.top_p,
                    num_predict=self.max_tokens,
                    timeout=self.timeout
                )
                logger.info(f"Ollama initialized: model={settings.OLLAMA_MODEL}, url={settings.OLLAMA_HOST}")
            
            else:
                logger.error(f"Unknown LLM provider: {self.provider}")
                self.llm = None
        
        except Exception as e:
            logger.error(f"Failed to initialize LLM ({self.provider}): {e}")
            self.llm = None
    
    def get_llm(self):
        """Get initialized LLM"""
        return self.llm
    
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10),
        retry=retry_if_exception_type((Exception,)),
        reraise=True
    )
    async def generate_response(self, prompt: str) -> str:
        """Generate response from LLM"""
        llm = self.get_llm()
        if llm is None:
            error_msg = f"{self.provider.upper()} is not available or not properly configured"
            logger.error(error_msg)
            raise ConnectionError(error_msg)
        
        try:
            logger.debug(f"Generating response with prompt length: {len(prompt)}")
            response = await llm.ainvoke(prompt)
            result = response.content if hasattr(response, 'content') else str(response)
            logger.debug(f"Generated response length: {len(result)}")
            return result
        except Exception as e:
            logger.error(f"Error generating response: {e}")
            raise
    
    def is_available(self) -> bool:
        """Check if LLM is available"""
        return self.llm is not None

llm_service = LLMService()
