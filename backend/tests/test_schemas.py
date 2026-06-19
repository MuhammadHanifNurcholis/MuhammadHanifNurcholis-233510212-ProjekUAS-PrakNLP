import pytest
from app.models.schemas import ChatRequest, ChatResponse, UploadResponse

class TestSchemas:
    
    def test_chat_request_valid(self):
        request = ChatRequest(message="Hello")
        assert request.message == "Hello"
        assert request.history is None
    
    def test_chat_request_with_history(self):
        history = [
            {"role": "user", "content": "Hello"},
            {"role": "assistant", "content": "Hi"}
        ]
        request = ChatRequest(message="How are you?", history=history)
        assert request.message == "How are you?"
        assert len(request.history) == 2
    
    def test_chat_request_empty_message_raises_error(self):
        with pytest.raises(ValueError):
            ChatRequest(message="")
    
    def test_chat_request_whitespace_message_raises_error(self):
        with pytest.raises(ValueError):
            ChatRequest(message="   ")
    
    def test_chat_response(self):
        response = ChatResponse(response="Test response")
        assert response.response == "Test response"
        assert response.timestamp is not None
    
    def test_upload_response(self):
        response = UploadResponse(
            success=True,
            filename="test.csv",
            rows=100,
            columns=["col1", "col2"],
            kpis={"test": "value"}
        )
        assert response.success is True
        assert response.filename == "test.csv"
        assert len(response.columns) == 2
