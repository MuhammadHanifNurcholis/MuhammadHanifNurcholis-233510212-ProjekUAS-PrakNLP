from typing import Dict, Any
import pandas as pd
from datetime import datetime, timedelta
from ..core.logging import Logger
from ..core.column_detector import ColumnDetector
from ..services.data_processor import data_processor

logger = Logger().get_logger('weekly_report_agent')

class WeeklyReportAgent:
    def __init__(self):
        self.column_detector = ColumnDetector()
    
    async def generate_weekly_report(self, df: pd.DataFrame) -> Dict[str, Any]:
        try:
            revenue_col = self.column_detector.find_revenue_column(df)
            date_col = self.column_detector.find_date_column(df)
            
            if not (revenue_col and date_col):
                return {"error": "Required columns not found"}
            
            df_copy = df.copy()
            df_copy[date_col] = pd.to_datetime(df_copy[date_col])
            df_copy = df_copy.sort_values(date_col)
            
            latest_date = df_copy[date_col].max()
            start_of_week = latest_date - timedelta(days=7)
            
            this_week = df_copy[df_copy[date_col] >= start_of_week]
            last_week = df_copy[(df_copy[date_col] >= start_of_week - timedelta(days=7)) & 
                               (df_copy[date_col] < start_of_week)]
            
            current_revenue = this_week[revenue_col].sum()
            previous_revenue = last_week[revenue_col].sum()
            
            growth = ((current_revenue - previous_revenue) / previous_revenue * 100) if previous_revenue > 0 else 0
            
            top_products = self._get_top_products(this_week, revenue_col, n=5)
            top_categories = self._get_top_categories(this_week, revenue_col, n=5)
            top_locations = self._get_top_locations(this_week, revenue_col, n=5)
            
            alerts = []
            if growth < -10:
                alerts.append({"type": "decline", "message": f"Penjualan menurun {abs(growth):.1f}% vs minggu lalu"})
            if len(top_products) > 0 and top_products[0].get('share', 0) > 50:
                alerts.append({"type": "concentration", "message": "Top 1 produk menyumbang >50% revenue"})
            
            report = {
                "report_date": latest_date.strftime("%Y-%m-%d"),
                "period": "minggu ini",
                "revenue": {
                    "current": float(current_revenue),
                    "previous": float(previous_revenue),
                    "growth_percentage": float(growth),
                    "direction": "increasing" if growth > 0 else "decreasing"
                },
                "top_products": top_products,
                "top_categories": top_categories,
                "top_locations": top_locations,
                "alerts": alerts,
                "disclaimer": "Laporan mingguan otomatis berdasarkan data terkini"
            }
            
            return report
        
        except Exception as e:
            logger.error(f"Error generating weekly report: {e}")
            return {"error": str(e)}
    
    def _get_top_products(self, df: pd.DataFrame, revenue_col: str, n: int = 5) -> list:
        try:
            product_col = self.column_detector.find_product_column(df)
            if not product_col:
                return []
            
            result = []
            product_sales = df.groupby(product_col)[revenue_col].sum().sort_values(ascending=False)
            total_revenue = df[revenue_col].sum()
            
            for i, (product, revenue) in enumerate(product_sales.head(n).items()):
                share = (revenue / total_revenue * 100) if total_revenue > 0 else 0
                result.append({
                    "rank": i + 1,
                    "product": str(product),
                    "revenue": float(revenue),
                    "share_percentage": float(share)
                })
            
            return result
        except Exception:
            return []
    
    def _get_top_categories(self, df: pd.DataFrame, revenue_col: str, n: int = 5) -> list:
        try:
            category_col = self.column_detector.find_category_column(df)
            if not category_col:
                return []
            
            result = []
            cat_sales = df.groupby(category_col)[revenue_col].sum().sort_values(ascending=False)
            
            for i, (cat, revenue) in enumerate(cat_sales.head(n).items()):
                result.append({
                    "rank": i + 1,
                    "category": str(cat),
                    "revenue": float(revenue)
                })
            
            return result
        except Exception:
            return []
    
    def _get_top_locations(self, df: pd.DataFrame, revenue_col: str, n: int = 5) -> list:
        try:
            location_col = self.column_detector.find_location_column(df)
            if not location_col:
                return []
            
            result = []
            loc_sales = df.groupby(location_col)[revenue_col].sum().sort_values(ascending=False)
            
            for i, (loc, revenue) in enumerate(loc_sales.head(n).items()):
                result.append({
                    "rank": i + 1,
                    "location": str(loc),
                    "revenue": float(revenue)
                })
            
            return result
        except Exception:
            return []
