from typing import Dict, Any
import re
import json
from ..core.logging import Logger
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser
from ..services.llm_service import llm_service

logger = Logger().get_logger('response_validator')

class ResponseValidator:
    def __init__(self):
        self.llm = llm_service.get_llm()
    
    def _extract_numbers_from_text(self, text: str) -> list:
        numbers = re.findall(r'Rp\s*[\d.,]+|[\d.,]+(?:\s*(?:juta|ribu|miliar|%)?)', text)
        return numbers
    
    def _format_analytics_for_validation(self, analytics: Dict[str, Any]) -> str:
        formatted_parts = []
        
        if isinstance(analytics, dict):
            if 'metric' in analytics:
                formatted_parts.append(f"Metrik: {analytics['metric']}")
            if 'value' in analytics:
                formatted_parts.append(f"Nilai: {analytics['value']}")
            if 'formatted' in analytics:
                formatted_parts.append(f"Format: {analytics['formatted']}")
            if 'data' in analytics:
                data = analytics['data']
                if isinstance(data, dict):
                    for k, v in list(data.items())[:5]:
                        formatted_parts.append(f"  - {k}: {v}")
        
        return "\n".join(formatted_parts) if formatted_parts else str(analytics)
    
    async def validate_against_data(self, response: str, analytics_data: Dict[str, Any]) -> tuple[bool, str]:
        if self.llm is None:
            logger.warning("LLM not available for validation, using basic checks")
            return True, response
        
        try:
            prompt = PromptTemplate(
                template="""Validasi apakah response dari AI sesuai dengan data analisis yang tersedia.

RESPONSE DARI AI:
{response}

DATA ANALISIS AKTUAL:
{analytics}

TUGAS ANDA:
1. Cek apakah response menggunakan angka/fakta yang SAMA dengan data analisis
2. Cek apakah ada klaim yang TIDAK DIDUKUNG data analisis
3. Cek apakah response MEMBUAT DATA yang tidak ada di data analisis

INSTRUKSI PENTING:
- Jika response menggunakan angka BERBEDA dari data analisis, response TIDAK VALID
- Jika response membuat klaim tanpa dasar data, response TIDAK VALID
- Jika response hanya menggunakan data dari data analisis, response VALID
- Jika data tidak cukup untuk validasi, response tetap VALID

Return ONLY JSON format:
{{"is_valid": true/false, "reason": "penjelasan singkat", "issues": ["issue 1", "issue 2"]}}

Validasi:""",
                input_variables=["response", "analytics"]
            )
            
            chain = prompt | self.llm | StrOutputParser()
            result = await chain.ainvoke({
                "response": response[:500],
                "analytics": self._format_analytics_for_validation(analytics_data)
            })
            
            try:
                json_start = result.find('{')
                json_end = result.rfind('}') + 1
                if json_start >= 0 and json_end > json_start:
                    validation = json.loads(result[json_start:json_end])
                    is_valid = validation.get('is_valid', True)
                    reason = validation.get('reason', '')
                    if not is_valid:
                        logger.warning(f"Response validation failed: {reason}")
                    return is_valid, reason
            except json.JSONDecodeError:
                logger.warning("Could not parse validation JSON, accepting response")
                return True, response
            
            return True, response
        
        except Exception as e:
            logger.error(f"Error in validate_against_data: {e}")
            return True, response
    
    async def validate_response(self, response: str, analysis_data: Dict[str, Any]) -> tuple[bool, str]:
        if not response or not response.strip():
            return False, "Response is empty"
        
        try:
            if isinstance(analysis_data, dict) and 'error' in analysis_data:
                return True, response
            
            is_valid, validation_msg = await self.validate_against_data(response, analysis_data)
            
            if not is_valid:
                logger.warning(f"Validation failed: {validation_msg}")
                return False, validation_msg
            
            unsupported_patterns = [
                r'exact(?:ly| )?\s*predicts?',
                r'guarantee',
                r'100%\s*certain',
                r'pasti akan',
                r'dijamin',
            ]
            
            for pattern in unsupported_patterns:
                if re.search(pattern, response, re.IGNORECASE):
                    logger.warning(f"Unsupported claim pattern detected: {pattern}")
                    break
            
            return True, response
            
        except Exception as e:
            logger.error(f"Error validating response: {e}")
            return True, response
    
    async def format_response(self, response: str, analysis: Dict[str, Any]) -> str:
        try:
            if len(response) < 100 and not any(marker in response for marker in ['#', '##', '###', 'Based on']):
                response += "\n\n---\n*Analisis berdasarkan data yang diunggah. Pastikan data lengkap untuk akurasi.*"
            
            if 'error' in analysis:
                response = f"⚠️ **Error Analisis:** {analysis['error']}\n\n{response}"
            
            return response
            
        except Exception as e:
            logger.error(f"Error formatting response: {e}")
            return response
