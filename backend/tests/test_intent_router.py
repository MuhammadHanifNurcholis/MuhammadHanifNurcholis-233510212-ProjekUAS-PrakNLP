import pytest
from unittest.mock import AsyncMock, MagicMock
from app.agents.intent_router import IntentRouter

@pytest.fixture
def mock_llm():
    mock = MagicMock()
    mock.ainvoke = AsyncMock(return_value='{"intent": "DATA_QUERY", "entities": {"query": "test"}, "confidence_score": 0.9}')
    return mock

class TestIntentRouter:
    
    def test_route_intent_success(self, mock_llm):
        import json
        from langchain_core.prompts import PromptTemplate
        from langchain_core.output_parsers import StrOutputParser
        
        router = IntentRouter.__new__(IntentRouter)
        router.llm = mock_llm
        
        query = "Berapa total omzet?"
        result = router._parse_intent_result(
            '{"intent": "DATA_QUERY", "entities": {"query": "test"}, "confidence_score": 0.9}',
            query
        )
        
        assert result["intent"] == "DATA_QUERY"
        assert result["entities"]["query"] == "test"
        assert result["confidence_score"] == 0.9
    
    @pytest.mark.asyncio
    async def test_route_intent_with_fallback(self):
        router = IntentRouter.__new__(IntentRouter)
        router.llm = None
        
        query = "Test query"
        result = await router.route_intent(query)
        
        assert result["intent"] == "DATA_QUERY"
        assert result["confidence_score"] == 0.5
