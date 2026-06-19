from typing import Dict, Any, List
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser
from ..services.llm_service import llm_service
from ..core.logging import Logger

logger = Logger().get_logger('insight_agent')

class InsightAgent:
    def __init__(self):
        self.llm = llm_service.get_llm()
    
    async def generate_insights(self, df_summary: Dict[str, Any], analysis_result: Dict[str, Any]) -> List[str]:
        if self.llm is None:
            logger.warning("LLM not available, returning empty insights")
            return []
        
        try:
            prompt = PromptTemplate(
                template="""Generate key insights STRICTLY based on provided business data.

DATA SUMMARY (AKTUAL):
{summary}

ANALYSIS RESULTS (AKTUAL):
{analysis}

CRITICAL RULES (must follow):
- ONLY use numbers, facts, and metrics SHOWN in Data Summary / Analysis Results above
- DO NOT invent, assume, or hallucinate ANY data
- DO NOT mention trends, growth, or comparisons unless the data explicitly shows period-over-period data
- DO NOT add interpretations beyond what the data directly states
- If data is insufficient: return ONLY "• Data yang tersedia tidak cukup untuk insight yang bermakna."

Generate MAXIMUM 2 insights that:
1. Are DIRECTLY supported by the numbers in the provided data
2. Use actual numbers/facts from Data Summary or Analysis Results
3. Are simple factual observations (no predictions, no comparisons unless data shows it)

FORMAT: Each insight MUST start with "•" followed by a single factual sentence.

EXAMPLES (CORRECT - use ONLY data shown):
• Data shows total rows and columns exactly as listed in the provided summary.
• Top product and its revenue exactly as shown in the provided analysis results.

EXAMPLES (WRONG - DO NOT do):
• Revenue increased compared to last month. (unless period data shown)
• Product A shows a growing trend. (unless trend data shown)
• Customer satisfaction is high. (unless satisfaction data shown)

If NO valid insight possible from data:
• Data yang tersedia tidak cukup untuk insight yang bermakna.

Insights:""",
                input_variables=["summary", "analysis"]
            )
            
            chain = prompt | self.llm | StrOutputParser()
            result = await chain.ainvoke({
                "summary": str(df_summary),
                "analysis": str(analysis_result)
            })
            
            insights = [line.strip() for line in result.split('\n') if line.strip().startswith('•')]
            logger.info(f"Generated {len(insights)} insights")
            return insights
            
        except Exception as e:
            logger.error(f"Error generating insights: {e}")
            return []
    
    async def identify_anomalies(self, df_summary: Dict[str, Any], historical_data: Dict[str, Any]) -> List[str]:
        anomalies = []
        
        if 'growth_percentage' in df_summary:
            growth = df_summary['growth_percentage']
            if abs(growth) > 30:
                anomalies.append(f"Significant {growth:.1f}% {'increase' if growth > 0 else 'decrease'} detected")
        
        return anomalies
