from pydantic import BaseModel, Field, model_validator
from typing import List, Dict, Any, Optional
from datetime import datetime
import re

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=500)
    history: Optional[List[Dict[str, str]]] = Field(default=None, max_items=50)
    
    @model_validator(mode='after')
    def validate_message(cls, model):
        if not model.message or not model.message.strip():
            raise ValueError('Message cannot be empty or whitespace')
        model.message = model.message.strip()
        return model

class ChatResponse(BaseModel):
    response: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class KPIResponse(BaseModel):
    total_revenue: float = Field(default=0.0)
    total_transactions: int = Field(default=0)
    average_transaction_value: float = Field(default=0.0)
    top_product: Optional[Dict[str, Any]] = Field(default=None)
    top_category: Optional[Dict[str, Any]] = Field(default=None)
    top_location: Optional[Dict[str, Any]] = Field(default=None)
    currency: str = Field(default="IDR")

class InsightResponse(BaseModel):
    insights: List[str] = Field(default_factory=list)
    recommendations: List[str] = Field(default_factory=list)

class UploadResponse(BaseModel):
    success: bool
    filename: str
    rows: int
    columns: List[str]
    kpis: Dict[str, Any] = Field(default_factory=dict)

class HealthResponse(BaseModel):
    status: str
    data_loaded: bool
    uptime: Optional[float] = None

class ErrorResponse(BaseModel):
    error: bool = True
    message: str
    detail: Optional[str] = None

class DataSummary(BaseModel):
    total_rows: int
    total_columns: int
    numeric_columns: List[str]
    categorical_columns: List[str]
    date_columns: List[str]

class IntentClassification(BaseModel):
    intent: str
    entities: Dict[str, Any]
    confidence_score: float = Field(ge=0.0, le=1.0)

class AnalysisResult(BaseModel):
    metric: str
    value: Optional[float] = None
    formatted: Optional[str] = None
    insight: Optional[str] = None
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
