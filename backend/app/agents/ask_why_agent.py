from typing import Dict, Any, List
from ..core.logging import Logger
from ..services.llm_service import llm_service
from ..core.column_detector import ColumnDetector

logger = Logger().get_logger('ask_why_agent')

class AskWhyAgent:
    def __init__(self):
        self.llm = llm_service.get_llm()
        self.column_detector = ColumnDetector()
    
    async def explain(self, query: str, context: Dict[str, Any]) -> str:
        try:
            if self.llm is None:
                return self._get_fallback_explanation(query, context)
            
            explanation = await self._generate_explanation(query, context)
            return explanation
        
        except Exception as e:
            logger.error(f"Error in ask_why_agent: {e}")
            return self._get_fallback_explanation(query, context)
    
    async def _generate_explanation(self, query: str, context: Dict[str, Any]) -> str:
        try:
            query_lower = query.lower()
            
            if 'turun' in query_lower or 'menurun' in query_lower or 'drop' in query_lower or 'decline' in query_lower:
                return await self._explain_decline(query, context)
            elif 'kenaikan' in query_lower or 'naik' in query_lower or 'increase' in query_lower:
                return await self._explain_increase(query, context)
            elif 'mengapa' in query_lower or 'kenapa' in query_lower or 'why' in query_lower:
                return await self._explain_general(query, context)
            else:
                return await self._explain_general(query, context)
        
        except Exception as e:
            logger.error(f"Error generating explanation: {e}")
            return self._get_fallback_explanation(query, context)
    
    async def _explain_decline(self, query: str, context: Dict[str, Any]) -> str:
        try:
            analytics = context.get('analytics_result', {})
            insights = context.get('insights', [])
            df_summary = context.get('df_summary', {})
            
            prompt = f"""Pertanyaan pengguna: "{query}"

Analisis Data:
{str(analytics)}

Insight yang Ditemukan:
{str(insights)}

Deskripsi Dataset:
{str(df_summary)}

Berdasarkan data yang tersedia, jelaskan:
1. Faktor apa yang mungkin menyebabkan penurunan tersebut?
2. Apakah ada korelasi dengan kategori, produk, atau wilayah tertentu?
3. Apa keterbatasan analisis ini?

Berikan penjelasan dalam bahasa Indonesia yang:
- Berbasis fakta data yang tersedia
- Menyebutkan korelasi yang ditemukan
- Menyatakan jika penyebab pasti tidak dapat dipastikan tanpa informasi tambahan
- Tidak membuat asumsi tanpa dasar data

Jawaban:"""
            
            response = await self.llm.ainvoke([{"role": "user", "content": prompt}])
            return response.content
        
        except Exception as e:
            logger.error(f"Error explaining decline: {e}")
            return self._get_fallback_explanation(query, context)
    
    async def _explain_increase(self, query: str, context: Dict[str, Any]) -> str:
        try:
            analytics = context.get('analytics_result', {})
            insights = context.get('insights', [])
            df_summary = context.get('df_summary', {})
            
            prompt = f"""Pertanyaan pengguna: "{query}"

Analisis Data:
{str(analytics)}

Insight yang Ditemukan:
{str(insights)}

Deskripsi Dataset:
{str(df_summary)}

Berdasarkan data yang tersedia, jelaskan:
1. Faktor apa yang mungkin menyebabkan kenaikan tersebut?
2. Apakah ada korelasi dengan kategori, produk, atau wilayah tertentu?
3. Apa keterbatasan analisis ini?

Berikan penjelasan dalam bahasa Indonesia yang:
- Berbasis fakta data yang tersedia
- Menyebutkan korelasi yang ditemukan
- Menyatakan jika penyebab pasti tidak dapat dipastikan tanpa informasi tambahan
- Tidak membuat asumsi tanpa dasar data

Jawaban:"""
            
            response = await self.llm.ainvoke([{"role": "user", "content": prompt}])
            return response.content
        
        except Exception as e:
            logger.error(f"Error explaining increase: {e}")
            return self._get_fallback_explanation(query, context)
    
    async def _explain_general(self, query: str, context: Dict[str, Any]) -> str:
        try:
            analytics = context.get('analytics_result', {})
            insights = context.get('insights', [])
            
            prompt = f"""Pertanyaan pengguna: "{query}"

Hasil Analisis Data:
{str(analytics)}

Insight yang Ditemukan:
{str(insights)}

Berdasarkan data yang tersedia, jelaskan:
1. Apa yang mungkin menjadi penyebab dari temuan ini?
2. Apakah ada pola atau korelasi yang terlihat?
3. Apa keterbatasan dari analisis ini?

Berikan penjelasan dalam bahasa Indonesia yang:
- Berbasis fakta data yang tersedia
- Menyebutkan korelasi yang ditemukan
- Menyatakan jika penyebab pasti tidak dapat dipastikan tanpa informasi tambahan
- Tidak membuat asumsi tanpa dasar data

Jawaban:"""
            
            response = await self.llm.ainvoke([{"role": "user", "content": prompt}])
            return response.content
        
        except Exception as e:
            logger.error(f"Error explaining general: {e}")
            return self._get_fallback_explanation(query, context)
    
    def _get_fallback_explanation(self, query: str, context: Dict[str, Any]) -> str:
        return f"""Berdasarkan data yang tersedia, saya tidak dapat memberikan penjelasan pasti untuk pertanyaan "{query}".

Analisis ini hanya menunjukkan korelasi pada data yang tersedia dan tidak dapat memastikan penyebab bisnis tanpa informasi tambahan.

Untuk penjelasan yang lebih akurat, pertimbangkan:
- Data historis yang lebih panjang
- Informasi eksternal (pasar, kompetitor, event)
- Data kualitatif (survey, feedback pelanggan)"""
