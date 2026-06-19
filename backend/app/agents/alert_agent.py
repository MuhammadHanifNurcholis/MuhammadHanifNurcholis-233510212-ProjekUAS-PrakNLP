from typing import Dict, Any, List
import pandas as pd
from ..core.logging import Logger
from ..core.column_detector import ColumnDetector

logger = Logger().get_logger('alert_agent')

class AlertAgent:
    def __init__(self):
        self.column_detector = ColumnDetector()
    
    async def check_alerts(self, df: pd.DataFrame, kpis: Dict[str, Any]) -> Dict[str, Any]:
        try:
            alerts = []
            
            revenue_alerts = self._check_revenue_alerts(df)
            if revenue_alerts:
                alerts.extend(revenue_alerts)
            
            concentration_alerts = self._check_concentration_alerts(df)
            if concentration_alerts:
                alerts.extend(concentration_alerts)
            
            anomaly_alerts = self._check_anomaly_alerts(df)
            if anomaly_alerts:
                alerts.extend(anomaly_alerts)
            
            performance_alerts = self._check_performance_alerts(df, kpis)
            if performance_alerts:
                alerts.extend(performance_alerts)
            
            alerts.sort(key=lambda x: x.get('priority', 0), reverse=True)
            
            return {
                "alerts": alerts[:10],
                "total_alerts": len(alerts),
                "critical_count": len([a for a in alerts if a.get('severity') == 'critical']),
                "warning_count": len([a for a in alerts if a.get('severity') == 'warning']),
                "info_count": len([a for a in alerts if a.get('severity') == 'info'])
            }
        except Exception as e:
            logger.error(f"Error checking alerts: {e}")
            return {"alerts": [], "error": str(e)}
    
    def _check_revenue_alerts(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        try:
            alerts = []
            revenue_col = self.column_detector.find_revenue_column(df)
            date_col = self.column_detector.find_date_column(df)
            
            if not (revenue_col and date_col):
                return alerts
            
            df_copy = df.copy()
            df_copy[date_col] = pd.to_datetime(df_copy[date_col])
            monthly = df_copy.groupby(df_copy[date_col].dt.to_period('M'))[revenue_col].sum()
            
            if len(monthly) >= 2:
                current = monthly.iloc[-1]
                previous = monthly.iloc[-2]
                decline_pct = ((previous - current) / previous * 100) if previous > 0 else 0
                
                if decline_pct > 20:
                    alerts.append({
                        "type": "revenue_decline",
                        "severity": "critical",
                        "title": "Penurunan Revenue Signifikan",
                        "message": f"Revenue turun {decline_pct:.1f}% dari bulan sebelumnya",
                        "priority": 10,
                        "action": "Evaluasi strategi penjualan dan identifikasi penyebab"
                    })
                elif decline_pct > 10:
                    alerts.append({
                        "type": "revenue_decline",
                        "severity": "warning",
                        "title": "Penurunan Revenue",
                        "message": f"Revenue turun {decline_pct:.1f}% dari bulan sebelumnya",
                        "priority": 7,
                        "action": "Monitor tren dan siapkan contingency plan"
                    })
            
            return alerts
        except Exception as e:
            logger.error(f"Error checking revenue alerts: {e}")
            return []
    
    def _check_concentration_alerts(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        try:
            alerts = []
            revenue_col = self.column_detector.find_revenue_column(df)
            product_col = self.column_detector.find_product_column(df)
            
            if not (revenue_col and product_col):
                return alerts
            
            product_revenue = df.groupby(product_col)[revenue_col].sum().sort_values(ascending=False)
            total_revenue = product_revenue.sum()
            
            if len(product_revenue) > 1:
                top_share = (product_revenue.iloc[0] / total_revenue * 100) if total_revenue > 0 else 0
                
                if top_share > 50:
                    alerts.append({
                        "type": "concentration_risk",
                        "severity": "warning",
                        "title": "Konsentrasi Produk Tinggi",
                        "message": f"Produk {product_revenue.index[0]} menyumbang {top_share:.1f}% dari total revenue",
                        "priority": 8,
                        "action": "Diversifikasi portofolio produk untuk mengurangi risiko"
                    })
            
            return alerts
        except Exception as e:
            logger.error(f"Error checking concentration alerts: {e}")
            return []
    
    def _check_anomaly_alerts(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        try:
            alerts = []
            revenue_col = self.column_detector.find_revenue_column(df)
            date_col = self.column_detector.find_date_column(df)
            
            if not (revenue_col and date_col):
                return alerts
            
            df_copy = df.copy()
            df_copy[date_col] = pd.to_datetime(df_copy[date_col])
            daily = df_copy.groupby(df_copy[date_col].dt.date)[revenue_col].sum()
            
            if len(daily) >= 7:
                mean_val = daily.mean()
                std_val = daily.std()
                latest = daily.iloc[-1]
                
                z_score = (latest - mean_val) / std_val if std_val > 0 else 0
                
                if abs(z_score) > 2.5:
                    direction = "lonjakan" if z_score > 0 else "penurunan"
                    alerts.append({
                        "type": "anomaly",
                        "severity": "critical",
                        "title": f"Anomali Terdeteksi: {direction.capitalize()}",
                        "message": f"Terjadi {direction} tidak biasa pada transaksi terbaru (z-score: {z_score:.2f})",
                        "priority": 9,
                        "action": f"Investigasi penyebab {direction} dan validasi data"
                    })
            
            return alerts
        except Exception as e:
            logger.error(f"Error checking anomaly alerts: {e}")
            return []
    
    def _check_performance_alerts(self, df: pd.DataFrame, kpis: Dict[str, Any]) -> List[Dict[str, Any]]:
        try:
            alerts = []
            
            total_transactions = kpis.get('total_transactions', 0)
            if total_transactions < 10:
                alerts.append({
                    "type": "low_activity",
                    "severity": "info",
                    "title": "Aktivitas Transaksi Rendah",
                    "message": f"Hanya {total_transactions} transaksi dalam periode ini",
                    "priority": 5,
                    "action": "Review data atau tingkatkan aktivitas penjualan"
                })
            
            return alerts
        except Exception as e:
            logger.error(f"Error checking performance alerts: {e}")
            return []
