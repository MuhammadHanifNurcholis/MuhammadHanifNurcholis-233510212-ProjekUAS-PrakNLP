from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import uuid
from datetime import datetime
from .sessions import sessions_db
from .datasets import datasets_db
from ..graph.workflow import BIAgentWorkflow

router = APIRouter(prefix="/api/chat", tags=["chat"])

workflow = None

def get_workflow():
    global workflow
    if workflow is None:
        workflow = BIAgentWorkflow()
    return workflow


class ChatRequest(BaseModel):
    session_id: str
    message: str
    dataset_id: Optional[str] = None


class ChatResponse(BaseModel):
    id: str
    response: str
    intent: str
    insights: List[str]
    recommendations: List[str]
    analytics: Dict[str, Any]
    is_valid: bool


@router.post("/", response_model=ChatResponse)
async def chat(body: ChatRequest):
    if body.session_id not in sessions_db:
        raise HTTPException(status_code=404, detail="Session not found")

    try:
        dataset_id = body.dataset_id
        df = None

        if dataset_id and dataset_id in datasets_db:
            df = datasets_db[dataset_id]["dataframe"]
        else:
            datasets_in_session = [
                d for d in datasets_db.values()
                if d["session_id"] == body.session_id
            ]
            if datasets_in_session:
                df = datasets_in_session[-1]["dataframe"]
                dataset_id = datasets_in_session[-1]["id"]

        if df is None:
            raise HTTPException(
                status_code=400,
                detail="No data loaded. Please upload a file first."
            )

        response_text = await get_workflow().process_query(
            query=body.message,
            df=df,
            chat_history=sessions_db[body.session_id].get("messages", [])
        )

        message_id = str(uuid.uuid4())
        message_data = {
            "id": message_id,
            "role": "assistant",
            "content": response_text,
            "metadata": {
                "intent": "DATA_QUERY",
                "insights": [],
                "recommendations": [],
                "is_valid": True,
            },
            "created_at": datetime.utcnow().isoformat(),
        }

        sessions_db[body.session_id]["messages"].append(message_data)

        if sessions_db[body.session_id]["name"] == "New Session":
            sessions_db[body.session_id]["name"] = body.message[:50] + (
                "..." if len(body.message) > 50 else ""
            )

        return ChatResponse(
            id=message_id,
            response=response_text,
            intent="DATA_QUERY",
            insights=[],
            recommendations=[],
            analytics={},
            is_valid=True,
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history/{session_id}", response_model=List[dict])
def get_chat_history(session_id: str):
    if session_id not in sessions_db:
        raise HTTPException(status_code=404, detail="Session not found")

    return sessions_db[session_id].get("messages", [])
