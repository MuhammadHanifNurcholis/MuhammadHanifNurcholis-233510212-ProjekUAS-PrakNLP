from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from typing import List, Optional
import uuid
import io
import pandas as pd
from datetime import datetime
from ..services.data_processor import data_processor
from .sessions import sessions_db

router = APIRouter(prefix="/api/datasets", tags=["datasets"])

datasets_db = {}


@router.post("/upload")
async def upload_dataset(
    file: UploadFile = File(...),
    session_id: str = Form(...),
):
    if session_id not in sessions_db:
        raise HTTPException(status_code=404, detail="Session not found")

    try:
        content = await file.read()
        file_extension = file.filename.split(".")[-1].lower()

        if file_extension == "csv":
            df = pd.read_csv(io.BytesIO(content))
        elif file_extension in ["xlsx", "xls"]:
            df = pd.read_excel(io.BytesIO(content))
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format")

        if df.empty:
            raise HTTPException(status_code=400, detail="Uploaded file is empty")

        dataset_id = str(uuid.uuid4())
        datasets_db[dataset_id] = {
            "id": dataset_id,
            "session_id": session_id,
            "filename": file.filename,
            "file_type": file_extension,
            "row_count": len(df),
            "column_count": len(df.columns),
            "columns": list(df.columns),
            "dataframe": df,
            "created_at": datetime.utcnow().isoformat(),
            "size_mb": len(content) / (1024 * 1024),
        }

        kpis = data_processor.calculate_kpis(df)

        return {
            "id": dataset_id,
            "filename": file.filename,
            "file_type": file_extension,
            "row_count": len(df),
            "column_count": len(df.columns),
            "columns": [{"name": col, "dtype": str(df[col].dtype)} for col in df.columns],
            "size_mb": round(len(content) / (1024 * 1024), 2),
            "kpis": kpis,
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/session/{session_id}", response_model=List[dict])
def get_session_datasets(session_id: str):
    if session_id not in sessions_db:
        raise HTTPException(status_code=404, detail="Session not found")

    return [
        {
            "id": data["id"],
            "filename": data["filename"],
            "file_type": data["file_type"],
            "row_count": data["row_count"],
            "column_count": data["column_count"],
            "columns": [{"name": col, "dtype": str(data["dataframe"][col].dtype)} for col in data["dataframe"].columns],
            "size_mb": round(data["size_mb"], 2),
            "created_at": data["created_at"],
        }
        for data in datasets_db.values()
        if data["session_id"] == session_id
    ]


@router.get("/{dataset_id}/preview")
def preview_dataset(dataset_id: str):
    if dataset_id not in datasets_db:
        raise HTTPException(status_code=404, detail="Dataset not found")

    data = datasets_db[dataset_id]
    df = data["dataframe"]

    return {
        "columns": list(df.columns),
        "rows": df.head(20).to_dict(orient="records"),
        "total_rows": len(df),
    }


@router.delete("/{dataset_id}")
def delete_dataset(dataset_id: str):
    if dataset_id not in datasets_db:
        raise HTTPException(status_code=404, detail="Dataset not found")

    del datasets_db[dataset_id]
    return {"message": "Dataset deleted"}
