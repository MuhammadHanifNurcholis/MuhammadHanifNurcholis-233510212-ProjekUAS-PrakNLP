from typing import Dict, Any, List
import pandas as pd
from ..core.logging import Logger
from ..core.column_detector import ColumnDetector

logger = Logger().get_logger('trend_agent')

class TrendAgent:
    def __init__(self):
        self.column_detector = ColumnDetector()
    
    async def analyze_trends(self, df: pd.DataFrame) -> Dict[str, Any]:
        try:
            revenue_col = self.column_detector.find_revenue_column(df)
            date_col = self.column_detector.find_date_column(df)
            
            if not (revenue_col and date_col):
                return {"error": "Required columns not found"}
            
            df_copy = df.copy()
            df_copy[date_col] = pd.to_datetime(df_copy[date_col])
            df_copy = df_copy.sort_values(date_col)
            
            monthly_data = df_copy.groupby(df_copy[date_col].dt.to_period('M'))[revenue_col].agg(['sum', 'count', 'mean']).reset_index()
            monthly_data.columns = ['period', 'revenue', 'transactions', 'avg_transaction']
            monthly_data['period'] = monthly_data['period'].astype(str)
            
            trend_data = []
            for _, row in monthly_data.iterrows():
                trend_data.append({
                    "period": row['period'],
                    "revenue": float(row['revenue']),
                    "transactions": int(row['transactions']),
                    "avg_transaction": float(row['avg_transaction'])
                })
            
            if len(trend_data) >= 2:
                current = trend_data[-1]['revenue']
                previous = trend_data[-2]['revenue']
                growth = ((current - previous) / previous * 100) if previous > 0 else 0
                direction = "increasing" if growth > 0 else "decreasing"
            else:
                growth = 0
                direction = "stable"
            
            return {
                "trend_data": trend_data,
                "growth_percentage": float(growth),
                "direction": direction,
                "total_periods": len(trend_data)
            }
        
        except Exception as e:
            logger.error(f"Error analyzing trends: {e}")
            return {"error": str(e)}
