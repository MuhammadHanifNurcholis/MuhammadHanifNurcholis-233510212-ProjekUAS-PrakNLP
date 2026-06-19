from fastapi import FastAPI, UploadFile, File, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.routing import APIRouter
import pandas as pd
import io
import os
import uuid
from typing import List, Dict, Any, Optional
from datetime import datetime
from .graph.workflow import BIAgentWorkflow
from .models.schemas import (
    ChatRequest, ChatResponse, KPIResponse, 
    UploadResponse, HealthResponse, ErrorResponse
)
from .services.data_processor import data_processor
from .core.session_store import session_store
from .core.logging import Logger
from .core.config import settings, langsmith_enabled

from .api.sessions import router as sessions_router
from .api.datasets import router as datasets_router
from .api.chat import router as chat_router
from .api.kpi import router as kpi_router

logger = Logger().get_logger('main')

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="AI-powered Business Intelligence Copilot with Multi-Agent System"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(sessions_router)
app.include_router(datasets_router)
app.include_router(chat_router)
app.include_router(kpi_router)

bi_workflow = BIAgentWorkflow()

dataframes_cache: Dict[str, pd.DataFrame] = {}

def get_active_dataframe(session_id: Optional[str]) -> Optional[pd.DataFrame]:
    if session_id:
        return dataframes_cache.get(session_id)
    return None

def get_session_id(session_id: Optional[str] = Header(default=None)) -> str:
    if session_id is None:
        session_id = str(uuid.uuid4())
    return session_id

@app.on_event("startup")
async def startup_event():
    logger.info(f"{settings.PROJECT_NAME} v{settings.VERSION} starting up...")
    logger.info(f"Ollama Host: {settings.OLLAMA_HOST}")
    logger.info(f"Ollama Model: {settings.OLLAMA_MODEL}")
    if langsmith_enabled:
        logger.info(f"LangSmith Tracing: ENABLED (Project: {settings.LANGCHAIN_PROJECT})")
    else:
        logger.info("LangSmith Tracing: DISABLED")

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("Shutting down...")
    session_store.close()

@app.post("/api/upload", response_model=UploadResponse)
async def upload_file(
    file: UploadFile = File(...),
    session_id: Optional[str] = Header(default=None)
):
    try:
        session_id = get_session_id(session_id)
        logger.info(f"Upload request: {file.filename} (session: {session_id})")
        
        if not file.filename:
            raise HTTPException(status_code=400, detail="No filename provided")
        
        content = await file.read()
        
        is_valid, message = data_processor.validate_upload(file.filename, content)
        if not is_valid:
            logger.warning(f"Upload validation failed: {message}")
            raise HTTPException(status_code=400, detail=message)
        
        file_extension = file.filename.split('.')[-1].lower()
        
        if file_extension == 'csv':
            df = pd.read_csv(io.BytesIO(content))
        elif file_extension in ['xlsx', 'xls']:
            df = pd.read_excel(io.BytesIO(content))
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format")
        
        if df.empty:
            raise HTTPException(status_code=400, detail="Uploaded file is empty")
        
        dataframes_cache[session_id] = df
        
        session_store.save_dataframe_metadata(
            session_id, 
            file.filename, 
            len(df), 
            list(df.columns)
        )
        
        kpis = data_processor.calculate_kpis(df)
        
        logger.info(f"Upload successful: {file.filename} ({len(df)} rows), session: {session_id}")
        
        return UploadResponse(
            success=True,
            filename=file.filename,
            rows=len(df),
            columns=list(df.columns),
            kpis=kpis
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Upload error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    session_id: Optional[str] = Header(default=None, alias="session-id")
):
    try:
        df = get_active_dataframe(session_id)
        
        if df is None:
            raise HTTPException(
                status_code=400, 
                detail="No data loaded. Please upload a file first."
            )
        
        logger.info(f"Chat request: {request.message[:50]}... (session: {session_id or 'auto'})")
        
        response_text = await bi_workflow.process_query(
            query=request.message,
            df=df,
            chat_history=request.history
        )
        
        logger.info(f"Chat response generated (length: {len(response_text)})")
        
        return ChatResponse(
            response=response_text,
            timestamp=datetime.utcnow()
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Chat error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/kpis")
async def get_kpis(session_id: Optional[str] = Header(default=None, alias="session-id")):
    try:
        df = get_active_dataframe(session_id)
        
        if df is None:
            raise HTTPException(status_code=400, detail="No data loaded")
        
        kpis = data_processor.calculate_kpis(df)
        return kpis
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"KPIs error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/insights")
async def get_insights(session_id: Optional[str] = Header(default=None, alias="session-id")):
    try:
        df = get_active_dataframe(session_id)
        
        if df is None:
            raise HTTPException(status_code=400, detail="No data loaded")
        
        insights = await bi_workflow.generate_insights(df)
        return {"insights": insights}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Insights error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/executive-summary")
async def get_executive_summary(session_id: Optional[str] = Header(default=None, alias="session-id")):
    try:
        df = get_active_dataframe(session_id)
        
        if df is None:
            raise HTTPException(status_code=400, detail="No data loaded")
        
        summary = await bi_workflow.generate_executive_summary(df)
        return {"summary": summary}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Executive summary error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/health", response_model=HealthResponse)
async def health_check(session_id: Optional[str] = Header(default=None)):
    try:
        df = get_active_dataframe(session_id)
        data_loaded = df is not None
        
        return HealthResponse(
            status="healthy",
            data_loaded=data_loaded
        )
    except Exception as e:
        logger.error(f"Health check error: {e}")
        return HealthResponse(status="unhealthy", data_loaded=False)

@app.get("/api/opportunities")
async def get_opportunities(session_id: Optional[str] = Header(default=None, alias="session-id")):
    try:
        df = get_active_dataframe(session_id)
        
        if df is None:
            raise HTTPException(status_code=400, detail="No data loaded")
        
        opportunities = await bi_workflow.detect_opportunities(df)
        return opportunities
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Opportunities error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/risks")
async def get_risks(session_id: Optional[str] = Header(default=None, alias="session-id")):
    try:
        df = get_active_dataframe(session_id)
        
        if df is None:
            raise HTTPException(status_code=400, detail="No data loaded")
        
        risks = await bi_workflow.detect_risks(df)
        return risks
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Risks error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/ask-why")
async def ask_why(
    question: str,
    session_id: Optional[str] = Header(default=None, alias="session-id")
):
    try:
        df = get_active_dataframe(session_id)
        
        if df is None:
            raise HTTPException(status_code=400, detail="No data loaded")
        
        kpis = data_processor.calculate_kpis(df)
        insights = await bi_workflow.generate_insights(df)
        
        context = {
            "query": question,
            "df": df,
            "kpis": kpis,
            "insights": insights
        }
        
        explanation = await bi_workflow.explain(question, context)
        return {"explanation": explanation, "question": question}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Ask why error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/trends")
async def get_trends(session_id: Optional[str] = Header(default=None, alias="session-id")):
    try:
        df = get_active_dataframe(session_id)
        
        if df is None:
            raise HTTPException(status_code=400, detail="No data loaded")
        
        from .agents.trend_agent import TrendAgent
        agent = TrendAgent()
        trends = await agent.analyze_trends(df)
        return trends
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Trends error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/predictions")
async def get_predictions(
    periods: int = 3,
    session_id: Optional[str] = Header(default=None, alias="session-id")
):
    try:
        df = get_active_dataframe(session_id)
        
        if df is None:
            raise HTTPException(status_code=400, detail="No data loaded")
        
        from .agents.prediction_agent import PredictionAgent
        agent = PredictionAgent()
        predictions = await agent.predict_sales(df, periods)
        return predictions
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Predictions error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/whatif")
async def whatif_simulation(
    scenario: str,
    percentage: float,
    session_id: Optional[str] = Header(default=None, alias="session-id")
):
    try:
        df = get_active_dataframe(session_id)
        
        if df is None:
            raise HTTPException(status_code=400, detail="No data loaded")
        
        from .agents.whatif_agent import WhatIfAgent
        agent = WhatIfAgent()
        
        if scenario == "price_increase":
            result = await agent.simulate_price_increase(df, percentage)
        elif scenario == "volume_increase":
            result = await agent.simulate_volume_increase(df, percentage)
        elif scenario == "cost_reduction":
            result = await agent.simulate_cost_reduction(df, percentage)
        elif scenario == "market_decline":
            result = await agent.simulate_market_decline(df, percentage)
        else:
            raise HTTPException(status_code=400, detail=f"Unknown scenario: {scenario}")
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"What-if simulation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/documents/upload")
async def upload_document(
    title: str,
    content: str,
    session_id: Optional[str] = Header(default=None, alias="session-id")
):
    try:
        from .agents.document_rag_agent import DocumentRAGAgent
        agent = DocumentRAGAgent()
        result = await agent.index_document(title, content)
        return result
    except Exception as e:
        logger.error(f"Document upload error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/documents/query")
async def query_documents(
    query: str,
    n_results: int = 3,
    session_id: Optional[str] = Header(default=None, alias="session-id")
):
    try:
        from .agents.document_rag_agent import DocumentRAGAgent
        agent = DocumentRAGAgent()
        result = await agent.query_context(query, n_results)
        return result
    except Exception as e:
        logger.error(f"Document query error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/weekly-report")
async def get_weekly_report(session_id: Optional[str] = Header(default=None, alias="session-id")):
    try:
        df = get_active_dataframe(session_id)
        
        if df is None:
            raise HTTPException(status_code=400, detail="No data loaded")
        
        from .agents.weekly_report_agent import WeeklyReportAgent
        agent = WeeklyReportAgent()
        report = await agent.generate_weekly_report(df)
        return report
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Weekly report error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/alerts")
async def get_alerts(session_id: Optional[str] = Header(default=None, alias="session-id")):
    try:
        df = get_active_dataframe(session_id)
        
        if df is None:
            raise HTTPException(status_code=400, detail="No data loaded")
        
        from .agents.alert_agent import AlertAgent
        from .services.data_processor import data_processor
        
        kpis = data_processor.calculate_kpis(df)
        agent = AlertAgent()
        alerts = await agent.check_alerts(df, kpis)
        return alerts
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Alerts error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/clear")
async def clear_data(session_id: Optional[str] = Header(default=None)):
    try:
        if session_id:
            if session_id in dataframes_cache:
                del dataframes_cache[session_id]
            session_store.clear_session(session_id)
        else:
            dataframes_cache.clear()
        
        bi_workflow.clear_context()
        
        logger.info(f"Session cleared: {session_id or 'all'}")
        return {"success": True}
        
    except Exception as e:
        logger.error(f"Clear error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
