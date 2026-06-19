from fastapi import APIRouter, HTTPException
from typing import List, Optional
import uuid
from datetime import datetime
from pydantic import BaseModel

router = APIRouter(prefix="/api/sessions", tags=["sessions"])

sessions_db = {}


class SessionCreate(BaseModel):
    name: Optional[str] = "New Session"


class SessionOut(BaseModel):
    id: str
    name: str
    created_at: str
    message_count: int = 0


@router.get("/", response_model=List[dict])
def list_sessions():
    return [
        {
            "id": sid,
            "name": data["name"],
            "created_at": data["created_at"],
            "message_count": len(data.get("messages", [])),
        }
        for sid, data in sorted(
            sessions_db.items(),
            key=lambda x: x[1]["created_at"],
            reverse=True
        )
    ]


@router.post("/", response_model=dict)
def create_session(body: SessionCreate):
    session_id = str(uuid.uuid4())
    sessions_db[session_id] = {
        "id": session_id,
        "name": body.name or "New Session",
        "created_at": datetime.utcnow().isoformat(),
        "messages": [],
    }
    return {
        "id": session_id,
        "name": sessions_db[session_id]["name"],
        "created_at": sessions_db[session_id]["created_at"],
        "message_count": 0,
    }


@router.get("/{session_id}", response_model=dict)
def get_session(session_id: str):
    if session_id not in sessions_db:
        raise HTTPException(status_code=404, detail="Session not found")
    session = sessions_db[session_id]
    return {
        "id": session["id"],
        "name": session["name"],
        "created_at": session["created_at"],
        "message_count": len(session.get("messages", [])),
    }


@router.delete("/{session_id}")
def delete_session(session_id: str):
    if session_id not in sessions_db:
        raise HTTPException(status_code=404, detail="Session not found")
    del sessions_db[session_id]
    return {"message": "Session deleted"}


@router.get("/{session_id}/messages", response_model=List[dict])
def get_messages(session_id: str):
    if session_id not in sessions_db:
        raise HTTPException(status_code=404, detail="Session not found")
    return sessions_db[session_id].get("messages", [])


@router.delete("/{session_id}/messages")
def clear_messages(session_id: str):
    if session_id not in sessions_db:
        raise HTTPException(status_code=404, detail="Session not found")
    sessions_db[session_id]["messages"] = []
    return {"message": "Messages cleared"}
