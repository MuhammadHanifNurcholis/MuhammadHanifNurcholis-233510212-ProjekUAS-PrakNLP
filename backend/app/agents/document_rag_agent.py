from typing import Dict, Any, List
from ..core.logging import Logger
from ..services.vector_store import vector_store

logger = Logger().get_logger('document_rag_agent')

class DocumentRAGAgent:
    def __init__(self):
        self.vector_store = vector_store
    
    async def index_document(self, title: str, content: str, metadata: Dict[str, Any] = None) -> Dict[str, Any]:
        try:
            doc_id = self.vector_store.add_document(
                text=content,
                metadata={
                    "title": title,
                    "type": "business_document",
                    **(metadata or {})
                }
            )
            logger.info(f"Document indexed: {title} (id: {doc_id})")
            return {"success": True, "doc_id": doc_id, "title": title}
        except Exception as e:
            logger.error(f"Error indexing document: {e}")
            return {"success": False, "error": str(e)}
    
    async def query_context(self, query: str, n_results: int = 3) -> Dict[str, Any]:
        try:
            results = self.vector_store.query_context(query, n_results)
            
            if not results or len(results) == 0:
                return {"results": [], "total": 0}
            
            return {
                "results": results[:n_results],
                "total": len(results)
            }
        except Exception as e:
            logger.error(f"Error querying context: {e}")
            return {"results": [], "error": str(e)}
    
    async def store_data_context(self, df_summary: Dict[str, Any]) -> bool:
        try:
            context_text = f"Data summary: {df_summary}"
            doc_id = self.vector_store.add_document(
                text=context_text,
                metadata={"type": "data_context", "columns": str(df_summary.get("columns", []))}
            )
            return doc_id is not None
        except Exception as e:
            logger.error(f"Error storing data context: {e}")
            return False
