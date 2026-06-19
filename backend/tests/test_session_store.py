import pytest
import pandas as pd

from app.core.session_store import SessionStore

@pytest.fixture
def session_store():
    store = SessionStore(db_path="./tests/test_sessions.db")
    yield store
    store.close()

@pytest.fixture
def clean_session(session_store):
    session_store.clear_session("test_session_1")
    session_store.clear_session("test_session_2")

class TestSessionStore:
    
    def test_save_and_get_session_data(self, session_store, clean_session):
        session_id = "test_session_1"
        data = {"test": "value", "number": 42}
        
        session_store.save_session_data(session_id, data)
        result = session_store.get_session_data(session_id)
        
        assert result is not None
        assert result["test"] == "value"
        assert result["number"] == 42
    
    def test_save_dataframe_metadata(self, session_store, clean_session):
        session_id = "test_session_2"
        session_store.save_dataframe_metadata(
            session_id,
            "test.csv",
            100,
            ["col1", "col2", "col3"]
        )
        
        metadata = session_store.get_dataframe_metadata(session_id)
        
        assert metadata is not None
        assert metadata["filename"] == "test.csv"
        assert metadata["row_count"] == 100
        assert metadata["column_names"] == ["col1", "col2", "col3"]
    
    def test_add_and_get_chat_history(self, session_store, clean_session):
        session_id = "test_session_1"
        
        session_store.add_chat_message(session_id, "user", "Hello")
        session_store.add_chat_message(session_id, "assistant", "Hi there!")
        session_store.add_chat_message(session_id, "user", "How are you?")
        
        history = session_store.get_chat_history(session_id, limit=3)
        
        assert len(history) == 3
        assert history[0]["role"] == "user"
        assert history[0]["content"] == "Hello"
    
    def test_clear_session(self, session_store, clean_session):
        session_id = "test_session_1"
        
        session_store.save_session_data(session_id, {"data": "test"})
        session_store.add_chat_message(session_id, "user", "Test message")
        
        session_store.clear_session(session_id)
        
        assert session_store.get_session_data(session_id) is None
        assert len(session_store.get_chat_history(session_id)) == 0
