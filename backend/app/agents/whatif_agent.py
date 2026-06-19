from typing import Dict, Any
import pandas as pd
from ..core.logging import Logger
from ..core.column_detector import ColumnDetector

logger = Logger().get_logger('whatif_agent')

class WhatIfAgent:
    def __init__(self):
        self.column_detector = ColumnDetector()
    
    async def simulate_price_increase(self, df: pd.DataFrame, increase_pct: float) -> Dict[str, Any]:
        try:
            revenue_col = self.column_detector.find_revenue_column(df)
            if not revenue_col:
                return {"error": "Revenue column not found"}
            
            current_revenue = df[revenue_col].sum()
            simulated_revenue = current_revenue * (1 + increase_pct / 100)
            revenue_increase = simulated_revenue - current_revenue
            
            return {
                "scenario": f"Price increase {increase_pct}%",
                "current_revenue": float(current_revenue),
                "simulated_revenue": float(simulated_revenue),
                "revenue_increase": float(revenue_increase),
                "percentage_change": float(increase_pct),
                "disclaimer": "SIMULASI - Hasil ini adalah estimasi asumsi ideal, bukan prediksi pasti"
            }
        except Exception as e:
            logger.error(f"Error in price increase simulation: {e}")
            return {"error": str(e)}
    
    async def simulate_volume_increase(self, df: pd.DataFrame, increase_pct: float) -> Dict[str, Any]:
        try:
            revenue_col = self.column_detector.find_revenue_column(df)
            quantity_col = self.column_detector.find_quantity_column(df)
            
            if not revenue_col:
                return {"error": "Revenue column not found"}
            
            current_revenue = df[revenue_col].sum()
            current_qty = len(df) if not quantity_col else df[quantity_col].sum()
            
            simulated_revenue = current_revenue * (1 + increase_pct / 100)
            simulated_qty = current_qty * (1 + increase_pct / 100)
            revenue_increase = simulated_revenue - current_revenue
            
            return {
                "scenario": f"Sales volume increase {increase_pct}%",
                "current_revenue": float(current_revenue),
                "current_volume": float(current_qty),
                "simulated_revenue": float(simulated_revenue),
                "simulated_volume": float(simulated_qty),
                "revenue_increase": float(revenue_increase),
                "percentage_change": float(increase_pct),
                "disclaimer": "SIMULASI - Asumsi: volume dan revenue meningkat proporsional"
            }
        except Exception as e:
            logger.error(f"Error in volume increase simulation: {e}")
            return {"error": str(e)}
    
    async def simulate_cost_reduction(self, df: pd.DataFrame, reduction_pct: float) -> Dict[str, Any]:
        try:
            revenue_col = self.column_detector.find_revenue_column(df)
            cost_col = self.column_detector.find_cost_column(df)
            
            if not revenue_col:
                return {"error": "Revenue column not found"}
            
            current_revenue = df[revenue_col].sum()
            current_cost = df[cost_col].sum() if cost_col else current_revenue * 0.6
            current_profit = current_revenue - current_cost
            
            simulated_cost = current_cost * (1 - reduction_pct / 100)
            simulated_profit = current_revenue - simulated_cost
            profit_increase = simulated_profit - current_profit
            
            return {
                "scenario": f"Cost reduction {reduction_pct}%",
                "current_revenue": float(current_revenue),
                "current_cost": float(current_cost),
                "current_profit": float(current_profit),
                "simulated_cost": float(simulated_cost),
                "simulated_profit": float(simulated_profit),
                "profit_increase": float(profit_increase),
                "percentage_change": float(reduction_pct),
                "disclaimer": "SIMULASI - Asumsi: revenue tetap, hanya cost yang berkurang"
            }
        except Exception as e:
            logger.error(f"Error in cost reduction simulation: {e}")
            return {"error": str(e)}
    
    async def simulate_market_decline(self, df: pd.DataFrame, decline_pct: float) -> Dict[str, Any]:
        try:
            revenue_col = self.column_detector.find_revenue_column(df)
            if not revenue_col:
                return {"error": "Revenue column not found"}
            
            current_revenue = df[revenue_col].sum()
            simulated_revenue = current_revenue * (1 - decline_pct / 100)
            revenue_loss = current_revenue - simulated_revenue
            
            return {
                "scenario": f"Market decline {decline_pct}%",
                "current_revenue": float(current_revenue),
                "simulated_revenue": float(simulated_revenue),
                "revenue_loss": float(revenue_loss),
                "percentage_change": float(-decline_pct),
                "disclaimer": "SIMULASI - Skenario worst-case: semua kategori terpengaruh sama"
            }
        except Exception as e:
            logger.error(f"Error in market decline simulation: {e}")
            return {"error": str(e)}
