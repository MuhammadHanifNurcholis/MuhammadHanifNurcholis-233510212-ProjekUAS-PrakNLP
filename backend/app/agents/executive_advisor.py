from typing import Dict, Any, List
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser
from ..services.llm_service import llm_service
from ..core.logging import Logger

logger = Logger().get_logger('executive_advisor')

class ExecutiveAdvisor:
    def __init__(self):
        self.llm = llm_service.get_llm()
    
    async def generate_recommendations(self, analysis: Dict[str, Any], insights: List[str]) -> str:
        if self.llm is None:
            logger.warning("LLM not available, returning empty recommendations")
            return "Rekomendasi tidak tersedia. Harap pastikan Ollama berjalan."
        
        try:
            prompt = PromptTemplate(
                template="""Anda adalah Business Intelligence Advisor yang HANYA memberikan rekomendasi berdasarkan DATA AKTUAL yang tersedia.

ATURAN KETAT (WAJIB DIIKUTI):
1. HANYA gunakan angka, fakta, dan metrik dari Data Analisis di bawah
2. JANGAN membuat data, angka, atau asumsi baru
3. JANGAN membuat perbandingan jika data perbandingan tidak ada
4. JANGAN membuat prediksi tanpa data historis
5. Jika data tidak cukup, katakan: "Data tidak cukup untuk rekomendasi spesifik"

DATA ANALISIS AKTUAL:
{analysis}

INSIGHT DARI DATA:
{insights}

TUGAS ANDA:
Berikan maksimal 3 rekomendasi yang:
- Berdasarkan HANYA data di atas
- Menyebutkan angka/fakta spesifik dari data
- Actionable dan praktis
- TIDAK membuat asumsi di luar data

FORMAT OUTPUT:
# Rekomendasi Bisnis

## 1. [Judul Rekomendasi]
Berdasarkan data: [sebutkan fakta spesifik dari data]
Rekomendasi: [tindakan konkret]
Alasan: [kenapa rekomendasi ini masuk akal berdasarkan data]

## 2. [Judul Rekomendasi]
...

CONTOH BENAR:
"Berdasarkan data: Produk A menyumbang Rp 500 juta (50% dari total). Rekomendasi: Pastikan stok Produk A selalu tersedia."

CONTOH SALAH (JANGAN LAKUKAN):
"Produk A menunjukkan tren naik dibanding bulan lalu" (jika tidak ada data bulan lalu)
"Pelanggan puas dengan produk ini" (jika tidak ada data kepuasan)

Rekomendasi:""",
                input_variables=["analysis", "insights"]
            )
            
            chain = prompt | self.llm | StrOutputParser()
            recommendations = await chain.ainvoke({
                "analysis": str(analysis),
                "insights": '\n'.join(insights)
            })
            
            logger.info("Generated recommendations")
            return recommendations
            
        except Exception as e:
            logger.error(f"Error generating recommendations: {e}")
            return f"Error generating recommendations: {e}"
    
    async def create_executive_summary(self, kpis: Dict[str, Any], insights: List[str], recommendations: str) -> str:
        if self.llm is None:
            logger.warning("LLM not available, returning fallback summary")
            return self._get_fallback_summary(kpis, insights, recommendations)
        
        try:
            prompt = PromptTemplate(
                template="""Anda adalah Eksekutif Bisnis yang mengutamakan AKURASI dan OBJEKTIVITAS.

RULES PENTING:
1. HANYA gunakan data yang TERSEDIA di bawah
2. JANGAN buat data baru, angka, atau asumsi
3. JANGAN buat kesimpulan tanpa dasar data
4. Jika data tidak cukup, katakan jujur: "Data tidak cukup untuk ringkasan"
5. JANGAN buat ringkasan panjang jika data sederhana

DATA KPI AKTUAL:
{kpis}

INSIGHT DARI DATA:
{insights}

REKOMENDASI:
{recommendations}

TUGAS ANDA:
Buat ringkasan eksekutif maksimal 3 paragraf yang:
- Berdasarkan HANYA data KPI di atas
- Gunakan angka-angka AKTUAL dari data
- Tidak menambahkan informasi di luar data
- Gunakan Bahasa Indonesia formal

Jika data KPI tidak ada atau tidak cukup, katakan: "Data KPI tidak tersedia untuk ringkasan."

Ringkasan Eksekutif:""",
                input_variables=["kpis", "insights", "recommendations"]
            )
            
            chain = prompt | self.llm | StrOutputParser()
            summary = await chain.ainvoke({
                "kpis": str(kpis),
                "insights": '\n'.join(insights),
                "recommendations": recommendations
            }, timeout=60.0)
            
            logger.info("Generated executive summary")
            return summary
            
        except Exception as e:
            logger.error(f"Error creating executive summary: {e}, using fallback")
            return self._get_fallback_summary(kpis, insights, recommendations)
    
    def _get_fallback_summary(self, kpis: Dict[str, Any], insights: List[str], recommendations: str) -> str:
        try:
            summary_parts = [
                "# Ringkasan Eksekutif",
                "",
                "Berdasarkan analisis data yang tersedia:",
                ""
            ]
            
            if isinstance(kpis, dict):
                summary_parts.append("## Indikator Kinerja Utama")
                for key, value in kpis.items():
                    if isinstance(value, dict) and 'formatted' in value:
                        summary_parts.append(f"- {key.replace('_', ' ').title()}: {value['formatted']}")
                    elif value is not None:
                        summary_parts.append(f"- {key.replace('_', ' ').title()}: {value}")
                summary_parts.append("")
            
            if insights:
                summary_parts.append("## Wawasan Utama")
                for insight in insights[:5]:
                    summary_parts.append(f"- {insight}")
                summary_parts.append("")
            
            summary_parts.append("## Status Bisnis")
            summary_parts.append("- Data telah berhasil dianalisis")
            summary_parts.append("- Wawasan AI lebih lanjut sedang dihasilkan")
            summary_parts.append("- Metrik dashboard tersedia di atas")
            
            return '\n'.join(summary_parts)
        except Exception as e:
            logger.error(f"Error creating fallback summary: {e}")
            return "Ringkasan eksekutif sedang dihasilkan. Silakan refresh halaman dalam beberapa saat."
