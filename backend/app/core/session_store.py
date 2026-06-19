import sqlite3
from contextlib import contextmanager
from typing import Dict, Any, Optional, List
import threading
import json
from datetime import datetime

class SessionStore:
    def __init__(self, db_path: str = "./data/sessions.db"):
        self.db_path = db_path
        self._local = threading.local()
        self._ensure_tables()
    
    def _get_connection(self) -> sqlite3.Connection:
        if not hasattr(self._local, 'connection'):
            self._local.connection = sqlite3.connect(
                self.db_path,
                check_same_thread=False,
                detect_types=sqlite3.PARSE_DECLTYPES
            )
            self._local.connection.row_factory = sqlite3.Row
        return self._local.connection
    
    def _ensure_tables(self):
        conn = self._get_connection()
        cursor = conn.cursor()
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS sessions (
                session_id TEXT PRIMARY KEY,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                data TEXT,
                filename TEXT,
                row_count INTEGER,
                column_names TEXT
            )
        ''')
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS chat_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT,
                role TEXT,
                content TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (session_id) REFERENCES sessions(session_id)
            )
        ''')
        conn.commit()
    
    @contextmanager
    def session(self, session_id: str):
        try:
            conn = self._get_connection()
            cursor = conn.cursor()
            cursor.execute(
                '''INSERT OR IGNORE INTO sessions (session_id, data) VALUES (?, ?)''',
                (session_id, '{}')
            )
            conn.commit()
            yield session_id
        except Exception as e:
            raise RuntimeError(f"Session error: {e}")
    
    def save_session_data(self, session_id: str, data: Dict[str, Any]):
        conn = self._get_connection()
        cursor = conn.cursor()
        cursor.execute(
            '''UPDATE sessions SET data = ?, updated_at = CURRENT_TIMESTAMP WHERE session_id = ?''',
            (json.dumps(data), session_id)
        )
        conn.commit()
    
    def get_session_data(self, session_id: str) -> Optional[Dict[str, Any]]:
        conn = self._get_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT data FROM sessions WHERE session_id = ?', (session_id,))
        row = cursor.fetchone()
        if row:
            return json.loads(row['data'])
        return None
    
    def save_dataframe_metadata(self, session_id: str, filename: str, row_count: int, columns: List[str]):
        conn = self._get_connection()
        cursor = conn.cursor()
        cursor.execute(
            '''UPDATE sessions SET filename = ?, row_count = ?, column_names = ?, updated_at = CURRENT_TIMESTAMP WHERE session_id = ?''',
            (filename, row_count, json.dumps(columns), session_id)
        )
        conn.commit()
    
    def get_dataframe_metadata(self, session_id: str) -> Optional[Dict[str, Any]]:
        conn = self._get_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT filename, row_count, column_names FROM sessions WHERE session_id = ?', (session_id,))
        row = cursor.fetchone()
        if row:
            return {
                'filename': row['filename'],
                'row_count': row['row_count'],
                'column_names': json.loads(row['column_names']) if row['column_names'] else []
            }
        return None
    
    def add_chat_message(self, session_id: str, role: str, content: str):
        conn = self._get_connection()
        cursor = conn.cursor()
        cursor.execute(
            '''INSERT INTO chat_history (session_id, role, content) VALUES (?, ?, ?)''',
            (session_id, role, content)
        )
        conn.commit()
    
    def get_chat_history(self, session_id: str, limit: int = 10) -> List[Dict[str, str]]:
        conn = self._get_connection()
        cursor = conn.cursor()
        cursor.execute(
            '''SELECT role, content, timestamp FROM chat_history WHERE session_id = ? ORDER BY timestamp DESC LIMIT ?''',
            (session_id, limit)
        )
        rows = cursor.fetchall()
        return [
            {
                'role': row['role'],
                'content': row['content'],
                'timestamp': row['timestamp']
            }
            for row in reversed(rows)
        ]
    
    def clear_session(self, session_id: str):
        conn = self._get_connection()
        cursor = conn.cursor()
        cursor.execute('DELETE FROM chat_history WHERE session_id = ?', (session_id,))
        cursor.execute('DELETE FROM sessions WHERE session_id = ?', (session_id,))
        conn.commit()
    
    def close(self):
        if hasattr(self._local, 'connection'):
            self._local.connection.close()
            delattr(self._local, 'connection')

session_store = SessionStore()
