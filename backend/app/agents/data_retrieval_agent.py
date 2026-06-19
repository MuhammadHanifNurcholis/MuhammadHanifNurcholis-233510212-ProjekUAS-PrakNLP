from typing import Dict, Any, Optional
import pandas as pd
from ..core.logging import Logger
from ..core.column_detector import ColumnDetector

logger = Logger().get_logger('data_retrieval_agent')

class DataRetrievalAgent:
    def __init__(self):
        self.column_detector = ColumnDetector()
    
    async def retrieve_data(self, df: pd.DataFrame, query: str) -> Dict[str, Any]:
        try:
            if df is None or df.empty:
                return {"error": "No data available", "status": "no_data"}
            
            result = {
                "status": "success",
                "total_rows": len(df),
                "total_columns": len(df.columns),
                "columns": list(df.columns),
                "dtypes": df.dtypes.astype(str).to_dict(),
                "data_summary": self._get_data_summary(df)
            }
            
            revenue_col = self.column_detector.find_revenue_column(df)
            date_col = self.column_detector.find_date_column(df)
            product_col = self.column_detector.find_product_column(df)
            category_col = self.column_detector.find_category_column(df)
            location_col = self.column_detector.find_location_column(df)
            quantity_col = self.column_detector.find_quantity_column(df)
            
            result["detected_columns"] = {
                "revenue": revenue_col,
                "date": date_col,
                "product": product_col,
                "category": category_col,
                "location": location_col,
                "quantity": quantity_col
            }
            
            if revenue_col:
                result["revenue_stats"] = {
                    "total": float(df[revenue_col].sum()),
                    "mean": float(df[revenue_col].mean()),
                    "median": float(df[revenue_col].median()),
                    "min": float(df[revenue_col].min()),
                    "max": float(df[revenue_col].max()),
                    "std": float(df[revenue_col].std())
                }
            
            if date_col:
                df_copy = df.copy()
                try:
                    df_copy[date_col] = pd.to_datetime(df_copy[date_col])
                    result["date_range"] = {
                        "min_date": str(df_copy[date_col].min()),
                        "max_date": str(df_copy[date_col].max()),
                        "days_span": (df_copy[date_col].max() - df_copy[date_col].min()).days
                    }
                except Exception as e:
                    logger.warning(f"Could not parse date column: {e}")
            
            if product_col:
                result["unique_products"] = len(df[product_col].unique())
            
            if category_col:
                result["unique_categories"] = len(df[category_col].unique())
            
            if location_col:
                result["unique_locations"] = len(df[location_col].unique())
            
            numeric_cols = df.select_dtypes(include=['number']).columns.tolist()
            categorical_cols = df.select_dtypes(include=['object']).columns.tolist()
            
            result["column_types"] = {
                "numeric": numeric_cols,
                "categorical": categorical_cols,
                "count_numeric": len(numeric_cols),
                "count_categorical": len(categorical_cols)
            }
            
            result["missing_values"] = {
                col: int(df[col].isna().sum()) 
                for col in df.columns 
                if df[col].isna().sum() > 0
            }
            
            result["memory_usage_mb"] = float(df.memory_usage(deep=True).sum() / (1024 * 1024))
            
            return result
        
        except Exception as e:
            logger.error(f"Error retrieving data: {e}")
            return {"error": str(e), "status": "error"}
    
    def _get_data_summary(self, df: pd.DataFrame) -> Dict[str, Any]:
        try:
            summary = {
                "shape": {"rows": len(df), "columns": len(df.columns)},
                "head": df.head(5).to_dict(orient='records'),
                "dtypes_count": {
                    "numeric": len(df.select_dtypes(include=['number']).columns),
                    "object": len(df.select_dtypes(include=['object']).columns),
                    "datetime": len(df.select_dtypes(include=['datetime64']).columns),
                    "bool": len(df.select_dtypes(include=['bool']).columns)
                }
            }
            return summary
        except Exception as e:
            logger.error(f"Error getting data summary: {e}")
            return {}
    
    async def filter_data(self, df: pd.DataFrame, filters: Dict[str, Any]) -> pd.DataFrame:
        try:
            result_df = df.copy()
            
            for col, value in filters.items():
                if col in result_df.columns:
                    if isinstance(value, list):
                        result_df = result_df[result_df[col].isin(value)]
                    else:
                        result_df = result_df[result_df[col] == value]
            
            logger.info(f"Filtered data: {len(df)} -> {len(result_df)} rows")
            return result_df
        except Exception as e:
            logger.error(f"Error filtering data: {e}")
            return df
    
    async def aggregate_data(self, df: pd.DataFrame, group_by: str, agg_col: str, agg_func: str = "sum") -> Dict[str, Any]:
        try:
            if group_by not in df.columns or agg_col not in df.columns:
                return {"error": "Invalid column names"}
            
            if agg_func == "sum":
                result = df.groupby(group_by)[agg_col].sum()
            elif agg_func == "mean":
                result = df.groupby(group_by)[agg_col].mean()
            elif agg_func == "count":
                result = df.groupby(group_by)[agg_col].count()
            elif agg_func == "min":
                result = df.groupby(group_by)[agg_col].min()
            elif agg_func == "max":
                result = df.groupby(group_by)[agg_col].max()
            else:
                return {"error": f"Unknown aggregation function: {agg_func}"}
            
            return {
                "group_by": group_by,
                "aggregation": agg_func,
                "results": result.sort_values(ascending=False).to_dict()
            }
        except Exception as e:
            logger.error(f"Error aggregating data: {e}")
            return {"error": str(e)}
