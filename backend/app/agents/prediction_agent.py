from typing import Dict, Any, List
import pandas as pd
from ..core.logging import Logger
from ..core.column_detector import ColumnDetector

logger = Logger().get_logger('prediction_agent')

class PredictionAgent:
    def __init__(self):
        self.column_detector = ColumnDetector()
    
    async def predict_sales(self, df: pd.DataFrame, periods: int = 3) -> Dict[str, Any]:
        try:
            revenue_col = self.column_detector.find_revenue_column(df)
            date_col = self.column_detector.find_date_column(df)
            
            if not (revenue_col and date_col):
                return {"error": "Required columns not found"}
            
            df_copy = df.copy()
            df_copy[date_col] = pd.to_datetime(df_copy[date_col])
            df_copy = df_copy.sort_values(date_col)
            
            monthly = df_copy.groupby(df_copy[date_col].dt.to_period('M'))[revenue_col].sum()
            
            if len(monthly) < 2:
                return {"error": "Insufficient data for prediction (need at least 2 months)"}
            
            recent_values = monthly.tail(6).values
            values_list = recent_values.tolist()
            
            mean_val = float(pd.Series(values_list).mean())
            std_val = float(pd.Series(values_list).std())
            
            trend_slope = 0
            if len(values_list) >= 2:
                diff = values_list[-1] - values_list[-2]
                trend_slope = diff / len(values_list) if len(values_list) > 1 else 0
            
            forecast = []
            for i in range(1, periods + 1):
                forecast_value = mean_val + (trend_slope * i)
                forecast.append({
                    "period": i,
                    "predicted_revenue": round(forecast_value, 2),
                    "low_confidence": round(forecast_value - 1.96 * std_val, 2),
                    "high_confidence": round(forecast_value + 1.96 * std_val, 2)
                })
            
            return {
                "prediction_type": "linear_trend",
                "historical_avg": round(mean_val, 2),
                "historical_std": round(std_val, 2),
                "trend_slope": round(trend_slope, 2),
                "forecast": forecast,
                "confidence_level": 0.95,
                "disclaimer": "Prediksi berbasis tren historis. Hasil ini bersifat estimasi, bukan jaminan."
            }
        
        except Exception as e:
            logger.error(f"Error in prediction: {e}")
            return {"error": str(e)}
    
    async def predict_growth_rate(self, df: pd.DataFrame) -> Dict[str, Any]:
        try:
            revenue_col = self.column_detector.find_revenue_column(df)
            date_col = self.column_detector.find_date_column(df)
            
            if not (revenue_col and date_col):
                return {"error": "Required columns not found"}
            
            df_copy = df.copy()
            df_copy[date_col] = pd.to_datetime(df_copy[date_col])
            monthly = df_copy.groupby(df_copy[date_col].dt.to_period('M'))[revenue_col].sum()
            
            if len(monthly) < 2:
                return {"error": "Insufficient data"}
            
            monthly_values = monthly.values
            growth_rates = []
            
            for i in range(1, len(monthly_values)):
                if monthly_values[i-1] > 0:
                    rate = (monthly_values[i] - monthly_values[i-1]) / monthly_values[i-1]
                    growth_rates.append(rate)
            
            avg_growth = float(pd.Series(growth_rates).mean()) * 100
            current_value = float(monthly_values[-1])
            next_month_pred = current_value * (1 + pd.Series(growth_rates).mean())
            
            return {
                "average_monthly_growth_rate": round(avg_growth, 2),
                "current_revenue": round(current_value, 2),
                "projected_next_month": round(next_month_pred, 2),
                "disclaimer": "Prediksi berdasarkan rata-rata pertumbuhan historis."
            }
        
        except Exception as e:
            logger.error(f"Error in growth prediction: {e}")
            return {"error": str(e)}
