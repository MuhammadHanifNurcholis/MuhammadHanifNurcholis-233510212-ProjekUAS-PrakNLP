import logging
import sys
from pathlib import Path
from typing import Optional

class Logger:
    _instance: Optional['Logger'] = None
    
    def __new__(cls) -> 'Logger':
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        if self._initialized:
            return
        
        self._initialized = True
        log_dir = Path('./logs')
        log_dir.mkdir(exist_ok=True)
        
        log_format = logging.Formatter(
            '%(asctime)s | %(levelname)-8s | %(name)s | %(message)s',
            datefmt='%Y-%m-%d %H:%M:%S'
        )
        
        console_handler = logging.StreamHandler(sys.stdout)
        console_handler.setFormatter(log_format)
        console_handler.setLevel(logging.INFO)
        
        file_handler = logging.FileHandler(log_dir / 'app.log')
        file_handler.setFormatter(log_format)
        file_handler.setLevel(logging.DEBUG)
        
        self.logger = logging.getLogger('bi_copilot')
        self.logger.setLevel(logging.DEBUG)
        self.logger.addHandler(console_handler)
        self.logger.addHandler(file_handler)
        
        logging.getLogger('chromadb').setLevel(logging.WARNING)
        logging.getLogger('langchain').setLevel(logging.INFO)
        logging.getLogger('uvicorn').setLevel(logging.INFO)
    
    def get_logger(self, name: str = None) -> logging.Logger:
        return self.logger if name is None else logging.getLogger(f'bi_copilot.{name}')

logger = Logger().get_logger()
