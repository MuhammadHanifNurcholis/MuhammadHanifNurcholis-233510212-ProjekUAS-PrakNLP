from fastapi import APIRouter, HTTPException
from .datasets import datasets_db
from ..services.data_processor import data_processor

router = APIRouter(prefix="/api/kpi", tags=["kpi"])


@router.get("/{dataset_id}")
def get_kpis(dataset_id: str):
    if dataset_id not in datasets_db:
        raise HTTPException(status_code=404, detail="Dataset not found")

    dataset = datasets_db[dataset_id]
    df = dataset["dataframe"]

    kpis = data_processor.calculate_kpis(df)

    return {
        "dataset_id": dataset_id,
        "from_cache": False,
        "kpis": kpis,
    }


@router.delete("/{dataset_id}/cache")
def clear_kpi_cache(dataset_id: str):
    if dataset_id not in datasets_db:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return {"message": "Cache cleared"}
