import json
from typing import Dict, Any
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser
from ..services.llm_service import llm_service
from ..core.logging import Logger

logger = Logger().get_logger('intent_router')

class IntentRouter:
    def __init__(self):
        self.llm = llm_service.get_llm()
    
    async def route_intent(self, query: str) -> Dict[str, Any]:
        if self.llm is None:
            logger.warning("LLM not available, using default intent")
            return self._default_intent(query)

        try:
            prompt = PromptTemplate(
                template="""Analyze the user's business intelligence query and classify it.
                
Query: {query}

Classify into one of these categories:
- DATA_QUERY: Questions about specific numbers (sales, revenue, count, sum, average)
- TREND_ANALYSIS: Questions about trends, growth, decline over time
- COMPARISON: Questions comparing products, regions, time periods
- INSIGHT_REQUEST: General questions about business condition or seeking insights
- RECOMMENDATION: Questions asking for advice or recommendations

Extract key entities:
- metric: what metric is being asked (revenue, transactions, products, category, location, performance, etc.)
- dimension: product/category/location/time (if applicable)
- time_frame: time period mentioned (if any)
- original_query: the exact user query

Return ONLY valid JSON with fields: intent, metric, dimension, time_frame, confidence_score
Example: {{"intent": "DATA_QUERY", "metric": "revenue", "dimension": "location", "time_frame": "this month", "confidence_score": 0.95}}

Response:""",
                input_variables=["query"]
            )
            
            chain = prompt | self.llm | StrOutputParser()
            result = await chain.ainvoke({"query": query})
            parsed = self._parse_intent_result(result, query)
            logger.info(f"Intent classified as: {parsed['intent']}, metric: {parsed.get('metric')}")
            return parsed
            
        except Exception as e:
            logger.error(f"Error routing intent: {e}")
            return self._default_intent(query)
    
    def _parse_intent_result(self, result: str, query: str) -> Dict[str, Any]:
        try:
            json_start = result.index('{')
            json_end = result.rindex('}') + 1
            parsed = json.loads(result[json_start:json_end])
            
            return {
                "intent": parsed.get("intent", "DATA_QUERY"),
                "entities": {
                    "query": query,
                    "metric": parsed.get("metric", ""),
                    "dimension": parsed.get("dimension", ""),
                    "time_frame": parsed.get("time_frame", "")
                },
                "confidence_score": parsed.get("confidence_score", 0.6),
            }
        except (ValueError, json.JSONDecodeError, KeyError) as e:
            logger.warning(f"Failed to parse intent JSON: {e}")
            return self._default_intent(query)
    
    def _default_intent(self, query: str) -> Dict[str, Any]:
        query_lower = query.lower()
        metric = ""
        dimension = ""
        
        if "cabang" in query_lower or "lokasi" in query_lower or "location" in query_lower:
            metric = "performance"
            dimension = "location"
        elif "produk" in query_lower or "product" in query_lower:
            metric = "products"
            dimension = "product"
        elif "kategori" in query_lower or "category" in query_lower:
            metric = "category"
            dimension = "category"
        elif "omzet" in query_lower or "revenue" in query_lower or "penjualan" in query_lower:
            metric = "revenue"
        elif "transaksi" in query_lower or "transaction" in query_lower:
            metric = "transactions"
        
        return {
            "intent": "DATA_QUERY",
            "entities": {
                "query": query,
                "metric": metric,
                "dimension": dimension,
                "time_frame": ""
            },
            "confidence_score": 0.5,
        }
