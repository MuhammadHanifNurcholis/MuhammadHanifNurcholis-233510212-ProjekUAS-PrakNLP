import os
from typing import Optional
from langchain_ollama import ChatOllama
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from ..core.logging import Logger
from ..core.config import settings

logger = Logger().get_logger('ollama_service')

class OllamaService:
    def __init__(self):
        self.model_name = settings.OLLAMA_MODEL
        self.base_url = settings.OLLAMA_HOST
        self.temperature = settings.LLM_TEMPERATURE
        self.top_p = settings.LLM_TOP_P
        self.max_tokens = settings.LLM_MAX_TOKENS
        self.timeout = settings.LLM_TIMEOUT
        self.max_retries = settings.LLM_MAX_RETRIES
        self.llm = None
        
    def get_llm(self):
        if self.llm is None:
            try:
                self.llm = ChatOllama(
                    model=self.model_name,
                    base_url=self.base_url,
                    temperature=self.temperature,
                    top_p=self.top_p,
                    num_predict=self.max_tokens,
                    timeout=self.timeout
                )
                logger.info(f"Ollama initialized: model={self.model_name}, url={self.base_url}")
            except Exception as e:
                logger.error(f"Failed to connect to Ollama: {e}")
                self.llm = None
        return self.llm
    
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10),
        retry=retry_if_exception_type((Exception,)),
        reraise=True
    )
    async def generate_response(self, prompt: str) -> str:
        llm = self.get_llm()
        if llm is None:
            error_msg = "Ollama is not available. Ensure Ollama is running with 'ollama pull qwen2.5:7b'"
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
        return self.llm is not None

ollama_service = OllamaService()
