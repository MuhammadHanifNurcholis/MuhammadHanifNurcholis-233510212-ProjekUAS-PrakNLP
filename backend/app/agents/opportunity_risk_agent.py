from typing import Dict, Any, List, Optional
import pandas as pd
import numpy as np
from ..core.logging import Logger
from ..core.column_detector import ColumnDetector
from ..services.llm_service import llm_service

logger = Logger().get_logger('opportunity_risk_agent')

class OpportunityRiskAgent:
    def __init__(self):
        self.column_detector = ColumnDetector()
        self.llm = llm_service.get_llm()
    
    async def detect_opportunities(self, df: pd.DataFrame, kpis: Dict[str, Any]) -> Dict[str, Any]:
        try:
            opportunities = []
            
            growth_opps = self._detect_growth_opportunities(df)
            if growth_opps:
                opportunities.extend(growth_opps)
            
            margin_opps = self._detect_high_margin_opportunities(df)
            if margin_opps:
                opportunities.extend(margin_opps)
            
            volume_opps = self._detect_volume_opportunities(df)
            if volume_opps:
                opportunities.extend(volume_opps)
            
            geographic_opps = self._detect_geographic_opportunities(df)
            if geographic_opps:
                opportunities.extend(geographic_opps)
            
            opportunities.sort(key=lambda x: x.get('priority', 0), reverse=True)
            
            return {
                "opportunities": opportunities[:10],
                "total_found": len(opportunities),
                "categories": {
                    "growth": len([o for o in opportunities if o.get('type') == 'growth']),
                    "margin": len([o for o in opportunities if o.get('type') == 'margin']),
                    "volume": len([o for o in opportunities if o.get('type') == 'volume']),
                    "geographic": len([o for o in opportunities if o.get('type') == 'geographic'])
                }
            }
        except Exception as e:
            logger.error(f"Error detecting opportunities: {e}")
            return {"opportunities": [], "error": str(e)}
    
    def _detect_growth_opportunities(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        try:
            opportunities = []
            revenue_col = self.column_detector.find_revenue_column(df)
            date_col = self.column_detector.find_date_column(df)
            product_col = self.column_detector.find_product_column(df)
            
            if not (revenue_col and date_col and product_col):
                return opportunities
            
            df_copy = df.copy()
            df_copy[date_col] = pd.to_datetime(df_copy[date_col])
            df_copy['month'] = df_copy[date_col].dt.to_period('M')
            
            product_monthly = df_copy.groupby([product_col, 'month'])[revenue_col].sum().reset_index()
            
            for product in df_copy[product_col].unique():
                product_data = product_monthly[product_monthly[product_col] == product]
                
                if len(product_data) >= 3:
                    product_data = product_data.sort_values('month')
                    recent_values = product_data[revenue_col].tail(3).values
                    
                    if len(recent_values) == 3:
                        growth_1 = (recent_values[1] - recent_values[0]) / recent_values[0] if recent_values[0] > 0 else 0
                        growth_2 = (recent_values[2] - recent_values[1]) / recent_values[1] if recent_values[1] > 0 else 0
                        
                        if growth_1 > 0.1 and growth_2 > 0.1:
                            avg_growth = (growth_1 + growth_2) / 2
                            opportunities.append({
                                "type": "growth",
                                "category": "Consistent Growth",
                                "subject": str(product),
                                "description": f"Produk menunjukkan pertumbuhan konsisten {avg_growth*100:.1f}% per bulan",
                                "metric": float(avg_growth),
                                "priority": 8,
                                "recommendation": f"Tingkatkan stok dan promosi untuk {product}"
                            })
            
            return opportunities
        except Exception as e:
            logger.error(f"Error detecting growth opportunities: {e}")
            return []
    
    def _detect_high_margin_opportunities(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        try:
            opportunities = []
            revenue_col = self.column_detector.find_revenue_column(df)
            cost_col = self.column_detector.find_cost_column(df)
            product_col = self.column_detector.find_product_column(df)
            
            if not (revenue_col and cost_col and product_col):
                return opportunities
            
            product_metrics = df.groupby(product_col).agg({
                revenue_col: 'sum',
                cost_col: 'sum'
            }).reset_index()
            
            product_metrics['margin'] = (product_metrics[revenue_col] - product_metrics[cost_col]) / product_metrics[revenue_col]
            product_metrics['margin_pct'] = product_metrics['margin'] * 100
            
            high_margin = product_metrics[product_metrics['margin'] > 0.3].sort_values('margin', ascending=False)
            
            for _, row in high_margin.head(5).iterrows():
                opportunities.append({
                    "type": "margin",
                    "category": "High Margin Product",
                    "subject": str(row[product_col]),
                    "description": f"Margin tinggi {row['margin_pct']:.1f}% dengan revenue Rp {row[revenue_col]:,.0f}",
                    "metric": float(row['margin']),
                    "priority": 9,
                    "recommendation": f"Fokus penjualan {row[product_col]} untuk maksimalkan profit"
                })
            
            return opportunities
        except Exception as e:
            logger.error(f"Error detecting margin opportunities: {e}")
            return []
    
    def _detect_volume_opportunities(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        try:
            opportunities = []
            product_col = self.column_detector.find_product_column(df)
            quantity_col = self.column_detector.find_quantity_column(df)
            
            if not (product_col and quantity_col):
                return opportunities
            
            product_qty = df.groupby(product_col)[quantity_col].sum().sort_values(ascending=False)
            total_qty = product_qty.sum()
            
            for product, qty in product_qty.head(3).items():
                share = (qty / total_qty * 100) if total_qty > 0 else 0
                
                if share > 15:
                    opportunities.append({
                        "type": "volume",
                        "category": "High Volume Product",
                        "subject": str(product),
                        "description": f"Volume tinggi {qty:,.0f} unit ({share:.1f}% dari total)",
                        "metric": float(qty),
                        "priority": 7,
                        "recommendation": f"Pastikan supply chain {product} stabil untuk memenuhi demand"
                    })
            
            return opportunities
        except Exception as e:
            logger.error(f"Error detecting volume opportunities: {e}")
            return []
    
    def _detect_geographic_opportunities(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        try:
            opportunities = []
            location_col = self.column_detector.find_location_column(df)
            revenue_col = self.column_detector.find_revenue_column(df)
            
            if not (location_col and revenue_col):
                return opportunities
            
            location_revenue = df.groupby(location_col)[revenue_col].sum().sort_values(ascending=False)
            total_revenue = location_revenue.sum()
            
            for location, revenue in location_revenue.head(3).items():
                share = (revenue / total_revenue * 100) if total_revenue > 0 else 0
                
                if share > 10:
                    opportunities.append({
                        "type": "geographic",
                        "category": "Strong Location Performance",
                        "subject": str(location),
                        "description": f"Performa kuat dengan revenue Rp {revenue:,.0f} ({share:.1f}% dari total)",
                        "metric": float(revenue),
                        "priority": 6,
                        "recommendation": f"Replikasi strategi sukses {location} ke wilayah lain"
                    })
            
            return opportunities
        except Exception as e:
            logger.error(f"Error detecting geographic opportunities: {e}")
            return []
    
    async def detect_risks(self, df: pd.DataFrame, kpis: Dict[str, Any]) -> Dict[str, Any]:
        try:
            risks = []
            
            declining_risks = self._detect_declining_products(df)
            if declining_risks:
                risks.extend(declining_risks)
            
            concentration_risks = self._detect_concentration_risk(df)
            if concentration_risks:
                risks.extend(concentration_risks)
            
            anomaly_risks = self._detect_statistical_anomalies(df)
            if anomaly_risks:
                risks.extend(anomaly_risks)
            
            dependency_risks = self._detect_dependency_risk(df)
            if dependency_risks:
                risks.extend(dependency_risks)
            
            risks.sort(key=lambda x: x.get('priority', 0), reverse=True)
            
            return {
                "risks": risks[:10],
                "total_found": len(risks),
                "categories": {
                    "declining": len([r for r in risks if r.get('type') == 'declining']),
                    "concentration": len([r for r in risks if r.get('type') == 'concentration']),
                    "anomaly": len([r for r in risks if r.get('type') == 'anomaly']),
                    "dependency": len([r for r in risks if r.get('type') == 'dependency'])
                }
            }
        except Exception as e:
            logger.error(f"Error detecting risks: {e}")
            return {"risks": [], "error": str(e)}
    
    def _detect_declining_products(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        try:
            risks = []
            revenue_col = self.column_detector.find_revenue_column(df)
            date_col = self.column_detector.find_date_column(df)
            product_col = self.column_detector.find_product_column(df)
            
            if not (revenue_col and date_col and product_col):
                return risks
            
            df_copy = df.copy()
            df_copy[date_col] = pd.to_datetime(df_copy[date_col])
            df_copy['month'] = df_copy[date_col].dt.to_period('M')
            
            product_monthly = df_copy.groupby([product_col, 'month'])[revenue_col].sum().reset_index()
            
            for product in df_copy[product_col].unique():
                product_data = product_monthly[product_monthly[product_col] == product]
                
                if len(product_data) >= 3:
                    product_data = product_data.sort_values('month')
                    recent_values = product_data[revenue_col].tail(3).values
                    
                    if len(recent_values) == 3:
                        decline_1 = (recent_values[0] - recent_values[1]) / recent_values[0] if recent_values[0] > 0 else 0
                        decline_2 = (recent_values[1] - recent_values[2]) / recent_values[1] if recent_values[1] > 0 else 0
                        
                        if decline_1 > 0.2 or decline_2 > 0.2:
                            total_decline = ((recent_values[0] - recent_values[2]) / recent_values[0]) * 100 if recent_values[0] > 0 else 0
                            risks.append({
                                "type": "declining",
                                "category": "Penurunan Signifikan",
                                "subject": str(product),
                                "description": f"Penjualan {product} menurun {total_decline:.1f}% dalam 3 bulan terakhir",
                                "metric": float(total_decline),
                                "priority": 9,
                                "recommendation": f"Evaluasi strategi pemasaran dan harga untuk {product}"
                            })
            
            return risks
        except Exception as e:
            logger.error(f"Error detecting declining products: {e}")
            return []
    
    def _detect_concentration_risk(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        try:
            risks = []
            revenue_col = self.column_detector.find_revenue_column(df)
            product_col = self.column_detector.find_product_column(df)
            category_col = self.column_detector.find_category_column(df)
            
            if product_col and revenue_col:
                product_revenue = df.groupby(product_col)[revenue_col].sum().sort_values(ascending=False)
                total_revenue = product_revenue.sum()
                
                if len(product_revenue) > 1:
                    top_share = float(product_revenue.iloc[0] / total_revenue * 100)
                    top3_share = float(product_revenue.head(3).sum() / total_revenue * 100)
                    
                    if top_share > 40:
                        risks.append({
                            "type": "concentration",
                            "category": "Product Concentration",
                            "subject": str(product_revenue.index[0]),
                            "description": f"Ketergantungan tinggi pada 1 produk ({top_share:.1f}% dari total revenue)",
                            "metric": float(top_share),
                            "priority": 8,
                            "recommendation": "Diversifikasi portofolio untuk mengurangi risiko ketergantungan produk"
                        })
                    
                    if top3_share > 70 and top_share <= 40:
                        risks.append({
                            "type": "concentration",
                            "category": "Category Concentration",
                            "subject": "Top 3 Products",
                            "description": f"Top 3 produk menyumbang {top3_share:.1f}% dari total revenue",
                            "metric": float(top3_share),
                            "priority": 6,
                            "recommendation": "Kembangkan produk baru untuk mengurangi konsentrasi pendapatan"
                        })
            
            if category_col and revenue_col:
                category_revenue = df.groupby(category_col)[revenue_col].sum().sort_values(ascending=False)
                total_revenue = category_revenue.sum()
                
                if len(category_revenue) > 1:
                    top_cat_share = float(category_revenue.iloc[0] / total_revenue * 100)
                    
                    if top_cat_share > 50:
                        risks.append({
                            "type": "concentration",
                            "category": "Category Dependency",
                            "subject": str(category_revenue.index[0]),
                            "description": f"Ketergantungan pada kategori {category_revenue.index[0]} ({top_cat_share:.1f}% dari total)",
                            "metric": float(top_cat_share),
                            "priority": 7,
                            "recommendation": "Diversifikasi ke kategori lain untuk mengurangi risiko"
                        })
            
            return risks
        except Exception as e:
            logger.error(f"Error detecting concentration risk: {e}")
            return []
    
    def _detect_statistical_anomalies(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        try:
            risks = []
            revenue_col = self.column_detector.find_revenue_column(df)
            date_col = self.column_detector.find_date_column(df)
            
            if not (revenue_col and date_col):
                return risks
            
            df_copy = df.copy()
            df_copy[date_col] = pd.to_datetime(df_copy[date_col])
            df_copy['month'] = df_copy[date_col].dt.to_period('M')
            
            monthly = df_copy.groupby('month')[revenue_col].sum()
            
            if len(monthly) >= 3:
                mean_val = monthly.mean()
                std_val = monthly.std()
                
                for period, value in monthly.items():
                    z_score = (value - mean_val) / std_val if std_val > 0 else 0
                    
                    if abs(z_score) > 2:
                        direction = "lonjakan" if z_score > 0 else "penurunan"
                        risks.append({
                            "type": "anomaly",
                            "category": "Statistical Anomaly",
                            "subject": str(period),
                            "description": f"Terjadi {direction} signifikan pada {period} (z-score: {z_score:.2f})",
                            "metric": float(z_score),
                            "priority": 9,
                            "recommendation": f"Investigasi penyebab {direction} pada {period}"
                        })
            
            return risks
        except Exception as e:
            logger.error(f"Error detecting anomalies: {e}")
            return []
    
    def _detect_dependency_risk(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        try:
            risks = []
            revenue_col = self.column_detector.find_revenue_column(df)
            location_col = self.column_detector.find_location_column(df)
            category_col = self.column_detector.find_category_column(df)
            
            if location_col and revenue_col:
                location_revenue = df.groupby(location_col)[revenue_col].sum().sort_values(ascending=False)
                total_revenue = location_revenue.sum()
                
                if len(location_revenue) > 1:
                    top_loc_share = float(location_revenue.iloc[0] / total_revenue * 100)
                    
                    if top_loc_share > 50:
                        risks.append({
                            "type": "dependency",
                            "category": "Location Dependency",
                            "subject": str(location_revenue.index[0]),
                            "description": f"Ketergantungan pada satu wilayah ({top_loc_share:.1f}% dari total)",
                            "metric": float(top_loc_share),
                            "priority": 8,
                            "recommendation": f"Kembangkan pasar di luar {location_revenue.index[0]} untuk mitigasi risiko"
                        })
            
            if category_col and revenue_col:
                categories = df.groupby(category_col)[revenue_col].sum().sort_values(ascending=False)
                total = categories.sum() if categories.sum() > 0 else 1
                
                if len(categories) >= 2:
                    category_shares = [(cat, rev / total * 100) for cat, rev in categories.items()]
                    declining_cats = []
                    
                    for cat, _ in category_shares[:3]:
                        cat_data = df[df[category_col] == cat]
                        if len(cat_data) > 0:
                            declining_cats.append({
                                "subject": str(cat),
                                "share": float(categories[cat] / total * 100)
                            })
                    
                    if any(c["share"] < 5 for c in declining_cats):
                        for c in declining_cats:
                            if c["share"] < 5:
                                risks.append({
                                    "type": "dependency",
                                    "category": "Underperforming Category",
                                    "subject": c["subject"],
                                    "description": f"Kategori {c['subject']} kontribusi hanya {c['share']:.1f}% dari total",
                                    "metric": float(c["share"]),
                                    "priority": 5,
                                    "recommendation": f"Evaluasi strategi atau pertimbangkan restrukturisasi kategori {c['subject']}"
                                })
            
            return risks
        except Exception as e:
            logger.error(f"Error detecting dependency risk: {e}")
            return []
