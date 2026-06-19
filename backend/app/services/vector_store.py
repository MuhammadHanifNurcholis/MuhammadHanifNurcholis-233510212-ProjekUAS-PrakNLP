import chromadb
from chromadb.config import Settings
from typing import List, Dict, Any
import pandas as pd
import uuid
import os
from ..core.logging import Logger
from ..core.config import settings

logger = Logger().get_logger('vector_store')

class VectorStore:
    _instance = None
    _initialized = False
    
    def __new__(cls, persist_directory: str = None):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def __init__(self, persist_directory: str = None):
        if self._initialized:
            return
        
        persist_directory = persist_directory or settings.CHROMADB_PATH
        os.makedirs(persist_directory, exist_ok=True)
        
        try:
            # Lazy initialization - only initialize when needed
            self.client = chromadb.PersistentClient(
                path=persist_directory,
                settings=Settings(
                    anonymized_telemetry=False,
                    allow_reset=True
                )
            )
            self.collection = self.client.get_or_create_collection(
                name="business_data",
                metadata={"hnsw:space": "cosine"}
            )
            self._initialized = True
            logger.info("VectorStore initialized (lazy)")
        except Exception as e:
            logger.error(f"Failed to initialize VectorStore: {e}")
            raise
    
    def add_documents(self, df: pd.DataFrame):
        """Optimized: Skip if df is too small (< 5 rows)"""
        if len(df) < 5:
            return
        
        try:
            documents = []
            metadatas = []
            
            summary = f"Dataset with {len(df)} rows and columns: {', '.join(df.columns)}"
            documents.append(summary)
            metadatas.append({"type": "summary", "rows": len(df)})
            
            # Only add numeric columns with statistics
            numeric_cols = df.select_dtypes(include=['number']).columns.tolist()
            for col in numeric_cols:
                try:
                    min_val = df[col].min()
                    max_val = df[col].max()
                    mean_val = df[col].mean()
                    doc = f"Column: {col}, Type: numeric, Range: {min_val:.0f} to {max_val:.0f}, Mean: {mean_val:.0f}"
                    documents.append(doc)
                    metadatas.append({"type": "column", "name": col})
                except Exception:
                    pass
            
            ids = [str(uuid.uuid4()) for _ in documents]
            if documents:
                self.collection.add(
                    documents=documents,
                    metadatas=metadatas,
                    ids=ids
                )
                logger.info(f"Added {len(documents)} documents to vector store (optimized)")
        except Exception as e:
            logger.error(f"Error adding documents to vector store: {e}")
            raise
    
    def query_context(self, query: str, n_results: int = 3) -> List[str]:
        try:
            results = self.collection.query(
                query_texts=[query],
                n_results=n_results
            )
            documents = results['documents'][0] if results['documents'] else []
            return documents
        except Exception as e:
            logger.error(f"Vector store query error: {e}")
            return []
    
    def clear(self):
        try:
            self.client.delete_collection("business_data")
            self.collection = self.client.create_collection(
                name="business_data",
                metadata={"hnsw:space": "cosine"}
            )
            logger.info("Vector store cleared")
        except Exception as e:
            logger.error(f"Error clearing vector store: {e}")

    def add_document(self, text: str, metadata: Dict[str, Any]) -> str:
        doc_id = str(uuid.uuid4())
        self.collection.add(
            documents=[text],
            metadatas=[metadata],
            ids=[doc_id]
        )
        logger.info(f"Added document to vector store: {metadata.get('title', 'untitled')}")
        return doc_id

vector_store = VectorStore()
