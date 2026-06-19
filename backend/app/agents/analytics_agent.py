import pandas as pd

from ..core.logging import Logger
from ..core.config import settings

logger = Logger().get_logger('analytics_agent')

class AnalyticsAgent:
    def __init__(self):
        from ..core.column_detector import ColumnDetector
        self.column_detector = ColumnDetector()
    
    async def execute_analysis(self, df, intent: dict):
        try:
            query = intent.get('entities', {}).get('query', '')
            
            query_lower = query.lower()
            
            if any(x in query_lower for x in ['total revenue', 'total omzet', 'total penjualan', 'berapa omzet', 'berapa penjualan', 'jumlah omzet', 'jumlah penjualan']):
                return self._calculate_total_revenue(df)
            elif any(x in query_lower for x in ['top product', 'produk paling laris', 'produk terlaris', 'produk tertinggi', 'produk terbaik', 'produk dengan pendapatan tertinggi']):
                return self._get_top_products(df)
            elif any(x in query_lower for x in ['total transaksi', 'jumlah transaksi', 'berapa transaksi']):
                return self._calculate_total_transactions(df)
            elif any(x in query_lower for x in ['rata-rata', 'average', 'rerata']):
                return self._calculate_average_transaction(df)
            elif any(x in query_lower for x in ['trend', 'tren', 'pertumbuhan', 'naik', 'turun', 'menurun', 'meningkat']):
                return self._calculate_trends(df)
            elif any(x in query_lower for x in ['top category', 'kategori', 'category']):
                return self._get_top_categories(df)
            elif any(x in query_lower for x in ['top location', 'cabang', 'lokasi', 'kota', 'wilayah', 'area']):
                return self._get_top_locations(df)
            elif any(x in query_lower for x in ['profit', 'keuntungan', 'laba']):
                return self._calculate_profit(df)
            else:
                return await self._general_analysis(df, query)
        except Exception as e:
            logger.error(f"Error in execute_analysis: {e}")
            return {"error": str(e)}
    
    def _calculate_total_revenue(self, df):
        try:
            revenue_col = self.column_detector.find_revenue_column(df)
            if revenue_col:
                total = df[revenue_col].sum()
                return {
                    "metric": "total_revenue",
                    "value": float(total),
                    "formatted": f"Rp {total:,.0f}",
                    "insight": f"Total revenue: Rp {total:,.0f}",
                    "column_used": revenue_col
                }
            return {"error": "Revenue column not found"}
        except Exception as e:
            logger.error(f"Error calculating total revenue: {e}")
            return {"error": str(e)}
    
    def _get_top_products(self, df, n: int = 5):
        try:
            product_col = self.column_detector.find_product_column(df)
            revenue_col = self.column_detector.find_revenue_column(df)
            
            if product_col and revenue_col:
                top_products = df.groupby(product_col)[revenue_col].sum().sort_values(ascending=False).head(n)
                return {
                    "metric": "top_products",
                    "data": top_products.to_dict(),
                    "top_product": list(top_products.keys())[0] if len(top_products) > 0 else None,
                    "top_value": float(top_products.iloc[0]) if len(top_products) > 0 else 0
                }
            return {"error": "Required columns not found"}
        except Exception as e:
            logger.error(f"Error getting top products: {e}")
            return {"error": str(e)}
    
    def _calculate_total_transactions(self, df):
        try:
            return {
                "metric": "total_transactions",
                "value": len(df),
                "formatted": f"{len(df):,}",
                "insight": f"Total transactions: {len(df):,}"
            }
        except Exception as e:
            logger.error(f"Error calculating total transactions: {e}")
            return {"error": str(e)}
    
    def _calculate_average_transaction(self, df):
        try:
            revenue_col = self.column_detector.find_revenue_column(df)
            if revenue_col:
                avg = df[revenue_col].mean()
                return {
                    "metric": "average_transaction",
                    "value": float(avg),
                    "formatted": f"Rp {avg:,.0f}",
                    "insight": f"Average transaction value: Rp {avg:,.0f}"
                }
            return {"error": "Revenue column not found"}
        except Exception as e:
            logger.error(f"Error calculating average transaction: {e}")
            return {"error": str(e)}
    
    def _calculate_trends(self, df):
        try:
            revenue_col = self.column_detector.find_revenue_column(df)
            date_col = self.column_detector.find_date_column(df)
            
            if revenue_col and date_col:
                df_copy = df.copy()
                df_copy[date_col] = pd.to_datetime(df_copy[date_col])
                monthly = df_copy.groupby(df_copy[date_col].dt.to_period('M'))[revenue_col].sum()
                
                if len(monthly) >= 2:
                    current = float(monthly.iloc[-1])
                    previous = float(monthly.iloc[-2])
                    growth = ((current - previous) / previous * 100) if previous != 0 else 0
                    
                    return {
                        "metric": "trend",
                        "current_period": current,
                        "previous_period": previous,
                        "growth_percentage": float(growth),
                        "trend_direction": "increasing" if growth > 0 else "decreasing",
                        "insight": f"Trend: {'Growing' if growth > 0 else 'Declining'} at {abs(growth):.1f}%"
                    }
            return {"error": "Insufficient data for trend analysis"}
        except Exception as e:
            logger.error(f"Error calculating trends: {e}")
            return {"error": str(e)}
    
    def _get_top_categories(self, df, n: int = 5):
        try:
            category_col = self.column_detector.find_category_column(df)
            revenue_col = self.column_detector.find_revenue_column(df)
            
            if category_col and revenue_col:
                top_cats = df.groupby(category_col)[revenue_col].sum().sort_values(ascending=False).head(n)
                return {
                    "metric": "top_categories",
                    "data": top_cats.to_dict()
                }
            return {"error": "Required columns not found"}
        except Exception as e:
            logger.error(f"Error getting top categories: {e}")
            return {"error": str(e)}
    
    def _get_top_locations(self, df, n: int = 5):
        try:
            location_col = self.column_detector.find_location_column(df)
            revenue_col = self.column_detector.find_revenue_column(df)
            
            if location_col and revenue_col:
                top_locs = df.groupby(location_col)[revenue_col].sum().sort_values(ascending=False).head(n)
                return {
                    "metric": "top_locations",
                    "data": top_locs.to_dict()
                }
            return {"error": "Required columns not found"}
        except Exception as e:
            logger.error(f"Error getting top locations: {e}")
            return {"error": str(e)}
    
    def _calculate_profit(self, df):
        try:
            revenue_col = self.column_detector.find_revenue_column(df)
            cost_col = self.column_detector.find_cost_column(df)
            
            if revenue_col and cost_col:
                profit = df[revenue_col].sum() - df[cost_col].sum()
                margin = (profit / df[revenue_col].sum() * 100) if df[revenue_col].sum() != 0 else 0
                
                return {
                    "metric": "profit",
                    "value": float(profit),
                    "formatted": f"Rp {profit:,.0f}",
                    "margin": float(margin),
                    "formatted_margin": f"{margin:.1f}%"
                }
            return {"error": "Revenue or cost column not found"}
        except Exception as e:
            logger.error(f"Error calculating profit: {e}")
            return {"error": str(e)}
    
    async def _general_analysis(self, df, query: str):
        try:
            import duckdb
            
            result = {
                "summary": {
                    "total_rows": len(df),
                    "columns": list(df.columns),
                    "numeric_columns": list(df.select_dtypes(include=['number']).columns),
                    "categorical_columns": list(df.select_dtypes(include=['object']).columns)
                }
            }
            
            conn = duckdb.connect()
            conn.register("data", df)
            
            try:
                table_info = conn.execute("DESCRIBE data").fetchall()
                result['table_info'] = [{'column': r[0], 'type': r[1]} for r in table_info]
            except Exception:
                pass
            
            conn.close()
            
            return result
        except Exception as e:
            logger.error(f"Error in general analysis: {e}")
            return {"error": str(e)}
    
    def _find_revenue_column(self, df):
        return self.column_detector.find_revenue_column(df) if self.column_detector else None
    
    def _find_product_column(self, df):
        return self.column_detector.find_product_column(df) if self.column_detector else None
    
    def _find_date_column(self, df):
        return self.column_detector.find_date_column(df) if self.column_detector else None
    
    def _find_cost_column(self, df):
        return self.column_detector.find_cost_column(df) if self.column_detector else None
