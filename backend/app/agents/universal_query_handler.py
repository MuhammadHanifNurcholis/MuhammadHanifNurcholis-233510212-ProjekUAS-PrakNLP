from typing import Dict, Any, List
import pandas as pd
import json
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser
from ..services.llm_service import llm_service
from ..core.logging import Logger
from ..core.column_detector import ColumnDetector

logger = Logger().get_logger('universal_query_handler')

class UniversalQueryHandler:
    def __init__(self):
        self.llm = llm_service.get_llm()
        self.column_detector = ColumnDetector()
    
    async def handle_query(self, query: str, df: pd.DataFrame, kpis: Dict[str, Any], analytics: Dict[str, Any]) -> str:
        try:
            if self.llm is None:
                logger.warning("LLM not available")
                return self._fallback_response(query, df, kpis)
            
            df_schema = self._build_schema(df)
            data_context = self._build_data_context(df, kpis, analytics)
            
            prompt = PromptTemplate(
                template="""Anda adalah Business Intelligence Expert yang memahami data bisnis dan memberikan jawaban TEPAT, RAPI, dan PROFESIONAL.

DATASET YANG TERSEDIA:
Kolom: {schema}
Total Baris: {total_rows}

DATA AKTUAL (dari kalkulasi terverifikasi):
{data_context}

PERTANYAAN USER:
{query}

INSTRUKSI:
1. Jawab LANGSUNG pertanyaan user dengan DATA AKTUAL di atas
2. Gunakan format teks biasa yang rapi dan profesional
3. Sertakan angka spesifik jika relevan
4. Tambahkan konteks atau penjelasan singkat
5. JANGAN membuat data yang tidak ada
6. JANGAN spekulasi - gunakan HANYA data di atas
7. JANGAN gunakan emoji, icon, tanda bintang, atau markdown bold

Format jawaban:
- Mulai dengan jawaban langsung ke pertanyaan
- Gunakan daftar bernomor atau bullet sederhana jika diperlukan
- Gunakan judul teks biasa tanpa simbol markdown
- Tambahkan penjelasan singkat di akhir jika perlu
- Maksimal 200 kata kecuali data memerlukan lebih

Jawaban:""",
                input_variables=["schema", "total_rows", "data_context", "query"]
            )
            
            chain = prompt | self.llm | StrOutputParser()
            response = await chain.ainvoke({
                "schema": ", ".join(df.columns),
                "total_rows": len(df),
                "data_context": data_context,
                "query": query
            })
            
            logger.info(f"Universal query handler generated response (length: {len(response)})")
            return response
        
        except Exception as e:
            logger.error(f"Error in universal query handler: {e}")
            return self._fallback_response(query, df, kpis)
    
    def _build_schema(self, df: pd.DataFrame) -> str:
        schema_parts = []
        for col in df.columns:
            dtype = df[col].dtype
            schema_parts.append(f"{col} ({dtype})")
        return ", ".join(schema_parts)
    
    def _build_data_context(self, df: pd.DataFrame, kpis: Dict[str, Any], analytics: Dict[str, Any]) -> str:
        parts = []
        
        parts.append("## KPI Utama")
        if isinstance(kpis.get("total_revenue"), dict):
            parts.append(f"- Total Omzet: {kpis['total_revenue'].get('formatted', 'N/A')}")
        if kpis.get("total_transactions"):
            parts.append(f"- Total Transaksi: {kpis['total_transactions']:,}")
        if isinstance(kpis.get("average_transaction_value"), dict):
            parts.append(f"- Rata-rata Transaksi: {kpis['average_transaction_value'].get('formatted', 'N/A')}")
        
        if kpis.get("top_product") and isinstance(kpis["top_product"], dict):
            tp = kpis["top_product"]
            parts.append(f"- Top Produk: {tp.get('name', 'N/A')} ({tp.get('formatted', 'N/A')})")
        
        if kpis.get("top_category") and isinstance(kpis["top_category"], dict):
            tc = kpis["top_category"]
            parts.append(f"- Top Kategori: {tc.get('name', 'N/A')} (Rp {tc.get('revenue', 0):,.0f})")
        
        if kpis.get("top_location") and isinstance(kpis["top_location"], dict):
            tl = kpis["top_location"]
            parts.append(f"- Top Lokasi: {tl.get('name', 'N/A')} (Rp {tl.get('revenue', 0):,.0f})")
        
        parts.append("\n## Detail Dataset")
        parts.append(f"- Total Data Points: {len(df):,}")
        parts.append(f"- Total Kolom: {len(df.columns)}")
        
        numeric_cols = df.select_dtypes(include=['number']).columns.tolist()
        categorical_cols = df.select_dtypes(include=['object']).columns.tolist()
        parts.append(f"- Kolom Numerik: {len(numeric_cols)}")
        parts.append(f"- Kolom Kategorikal: {len(categorical_cols)}")
        
        if isinstance(analytics, dict) and not analytics.get("error"):
            parts.append("\n## Analytics Results")
            if analytics.get("metric"):
                parts.append(f"- Metric: {analytics['metric']}")
            if analytics.get("value"):
                parts.append(f"- Value: {analytics.get('formatted', analytics['value'])}")
        
        return "\n".join(parts)
    
    def _fallback_response(self, query: str, df: pd.DataFrame, kpis: Dict[str, Any]) -> str:
        parts = []
        query_lower = query.lower()
        
        # Smart matching based on query intent
        if any(x in query_lower for x in ['total', 'berapa', 'omzet', 'penjualan', 'revenue', 'uang', 'duit', 'pendapatan']):
            if isinstance(kpis.get("total_revenue"), dict):
                parts.append(f"Total Omzet: {kpis['total_revenue'].get('formatted', 'N/A')}")
            if kpis.get("total_transactions"):
                parts.append(f"Total Transaksi: {kpis['total_transactions']:,}")
            if isinstance(kpis.get("average_transaction_value"), dict):
                parts.append(f"Rata-rata Transaksi: {kpis['average_transaction_value'].get('formatted', 'N/A')}")
        
        if any(x in query_lower for x in ['produk', 'product', 'terlaris', 'tertinggi', 'terbaik', 'barang', 'item', 'smartphone', 'laptop']):
            if kpis.get("top_product") and isinstance(kpis["top_product"], dict):
                tp = kpis["top_product"]
                parts.append(f"Produk Terlaris: {tp.get('name', 'N/A')} - Pendapatan {tp.get('formatted', 'N/A')} ({tp.get('top_product_share', 0):.1f}% dari total)")
            if kpis.get("top_category") and isinstance(kpis["top_category"], dict):
                tc = kpis["top_category"]
                parts.append(f"Kategori Teratas: {tc.get('name', 'N/A')} - Rp {tc.get('revenue', 0):,.0f}")
        
        if any(x in query_lower for x in ['kategori', 'category', 'jenis', 'tipe']):
            if kpis.get("top_category") and isinstance(kpis["top_category"], dict):
                tc = kpis["top_category"]
                parts.append(f"Kategori Teratas: {tc.get('name', 'N/A')} - Rp {tc.get('revenue', 0):,.0f}")
        
        if any(x in query_lower for x in ['cabang', 'lokasi', 'location', 'kota', 'wilayah', 'area', 'toko', 'store', 'branch']):
            if kpis.get("top_location") and isinstance(kpis["top_location"], dict):
                tl = kpis["top_location"]
                parts.append(f"Lokasi Terbaik: {tl.get('name', 'N/A')} - Rp {tl.get('revenue', 0):,.0f}")
        
        if any(x in query_lower for x in ['tren', 'trend', 'naik', 'turun', 'pertumbuhan', 'growth']):
            parts.append("Analisis Tren: Gunakan fitur Dashboard untuk melihat visualisasi trend penjualan lengkap.")
        
        if any(x in query_lower for x in ['rekomendasi', 'saran', 'advice', 'apa yang harus', 'harus apa', 'langkah', 'strategi']):
            parts.append("Rekomendasi Bisnis: Gunakan Dashboard untuk melihat rekomendasi AI berdasarkan analisis data Anda.")
        
        if any(x in query_lower for x in ['insight', 'wawasan', 'temuan', 'apa yang bisa', 'analisis']):
            parts.append("Insight Otomatis: Gunakan Dashboard untuk melihat insight detail dari data Anda.")
        
        if any(x in query_lower for x in ['risiko', 'risk', 'bahaya', 'ancaman', 'masalah', 'perhatian', 'diwaspadai', 'hati-hati']):
            parts.append("Analisis Risiko: Gunakan Dashboard untuk melihat risiko yang terdeteksi dari data Anda.")
        
        if any(x in query_lower for x in ['peluang', 'opportunity', 'potensi', 'kesempatan']):
            parts.append("Peluang Bisnis: Gunakan Dashboard untuk melihat peluang yang teridentifikasi dari data Anda.")
        
        # Default response if no specific match
        if not parts:
            parts.append("Ringkasan Dataset:")
            parts.append(f"  Total Data: {len(df):,} baris")
            parts.append(f"  Kolom: {', '.join(df.columns)}")
            
            if kpis.get("total_revenue") and isinstance(kpis["total_revenue"], dict):
                parts.append(f"  Total Omzet: {kpis['total_revenue'].get('formatted', 'N/A')}")
            if kpis.get("total_transactions"):
                parts.append(f"  Total Transaksi: {kpis['total_transactions']:,}")
            if kpis.get("top_product") and isinstance(kpis["top_product"], dict):
                tp = kpis["top_product"]
                parts.append(f"  Top Produk: {tp.get('name', 'N/A')} ({tp.get('formatted', 'N/A')})")
        
        return "\n\n".join(parts)
