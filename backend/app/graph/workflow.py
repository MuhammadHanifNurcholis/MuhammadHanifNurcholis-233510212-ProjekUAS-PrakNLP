from typing import TypedDict, Dict, Any, List, Annotated
import operator
import pandas as pd
from ..agents.intent_router import IntentRouter
from ..agents.data_retrieval_agent import DataRetrievalAgent
from ..agents.analytics_agent import AnalyticsAgent
from ..agents.insight_agent import InsightAgent
from ..agents.executive_advisor import ExecutiveAdvisor
from ..agents.response_validator import ResponseValidator
from ..agents.universal_query_handler import UniversalQueryHandler
from ..agents.opportunity_risk_agent import OpportunityRiskAgent
from ..agents.ask_why_agent import AskWhyAgent
from ..services.data_processor import data_processor
from ..services.vector_store import vector_store
from ..core.logging import Logger

logger = Logger().get_logger('workflow')

# ─── Agent State Definition ────────────────────────────────────────────────────


class AgentState(TypedDict):
    """State untuk LangGraph workflow"""
    query: str
    df: pd.DataFrame
    chat_history: List[Dict]
    intent: str
    intent_entities: Dict[str, Any]
    confidence_score: float
    retrieved_data: Dict[str, Any]
    analytics_result: Dict[str, Any]
    insights: List[str]
    opportunities: List[Dict[str, Any]]
    risks: List[Dict[str, Any]]
    executive_summary: str
    recommendations: List[str]
    final_response: str
    is_valid: bool
    kpis: Dict[str, Any]
    error: str | None


# ─── Agent Functions (Async for LangGraph) ─────────────────────────────────────


async def intent_router_agent(state: AgentState) -> AgentState:
    try:
        router = IntentRouter()
        result = await router.route_intent(state["query"])
        
        return {
            **state,
            "intent": result.get("intent", "DATA_QUERY"),
            "intent_entities": result.get("entities", {}),
            "confidence_score": result.get("confidence_score", 0.5),
            "error": None
        }
    except Exception as e:
        logger.error(f"Error in intent_router_agent: {e}")
        return {
            **state,
            "intent": "DATA_QUERY",
            "intent_entities": {},
            "confidence_score": 0.5,
            "error": str(e)
        }


async def data_retrieval_agent(state: AgentState) -> AgentState:
    try:
        agent = DataRetrievalAgent()
        result = await agent.retrieve_data(state["df"], state["query"])
        
        return {
            **state,
            "retrieved_data": result,
            "error": result.get("error") if result.get("status") == "error" else None
        }
    except Exception as e:
        logger.error(f"Error in data_retrieval_agent: {e}")
        return {
            **state,
            "retrieved_data": {},
            "error": str(e)
        }


async def analytics_agent(state: AgentState) -> AgentState:
    try:
        agent = AnalyticsAgent()
        intent = {
            "intent": state["intent"],
            "entities": state["intent_entities"],
            "confidence_score": state["confidence_score"]
        }
        result = await agent.execute_analysis(state["df"], intent)
        
        return {
            **state,
            "analytics_result": result,
            "error": None
        }
    except Exception as e:
        logger.error(f"Error in analytics_agent: {e}")
        return {
            **state,
            "analytics_result": {},
            "error": str(e)
        }


async def insight_agent(state: AgentState) -> AgentState:
    try:
        agent = InsightAgent()
        kpis = state["kpis"]
        df_summary = data_processor.get_summary(state["df"])
        basic_analysis = {
            "summary": {
                "total_rows": len(state["df"]),
                "columns": list(state["df"].columns),
                "kpis": kpis
            }
        }
        
        if state["analytics_result"]:
            basic_analysis["analytics"] = state["analytics_result"]
        
        insights = await agent.generate_insights(df_summary, basic_analysis)
        
        if not isinstance(insights, list):
            insights = []
        
        opp_risk_agent = OpportunityRiskAgent()
        opportunities_result = await opp_risk_agent.detect_opportunities(state["df"], state["kpis"])
        risks_result = await opp_risk_agent.detect_risks(state["df"], state["kpis"])
        
        opportunities = opportunities_result.get("opportunities", []) if isinstance(opportunities_result, dict) else []
        risks = risks_result.get("risks", []) if isinstance(risks_result, dict) else []
        
        return {
            **state,
            "insights": insights,
            "opportunities": opportunities,
            "risks": risks,
            "error": None
        }
    except Exception as e:
        logger.error(f"Error in insight_agent: {e}")
        return {
            **state,
            "insights": [],
            "error": str(e)
        }


async def executive_advisor_agent(state: AgentState) -> AgentState:
    try:
        agent = ExecutiveAdvisor()
        
        basic_analysis = {
            "summary": {
                "total_rows": len(state["df"]),
                "columns": list(state["df"].columns),
                "kpis": state["kpis"]
            }
        }
        if state["analytics_result"]:
            basic_analysis["analytics"] = state["analytics_result"]
        
        recommendations = await agent.generate_recommendations(basic_analysis, state["insights"])
        summary = await agent.create_executive_summary(
            state["kpis"], 
            state["insights"], 
            recommendations
        )
        
        if not isinstance(recommendations, list):
            recommendations = []
        if not isinstance(summary, str):
            summary = ""
        
        return {
            **state,
            "executive_summary": summary,
            "recommendations": recommendations,
            "error": None
        }
    except Exception as e:
        logger.error(f"Error in executive_advisor_agent: {e}")
        return {
            **state,
            "executive_summary": "",
            "recommendations": [],
            "error": str(e)
        }


async def response_formatter_agent(state: AgentState) -> AgentState:
    try:
        handler = UniversalQueryHandler()
        final_response = await handler.handle_query(
            query=state.get("query", ""),
            df=state["df"],
            kpis=state.get("kpis", {}),
            analytics=state.get("analytics_result", {})
        )

        validator = ResponseValidator()
        validation_data = state.get("analytics_result") if state.get("analytics_result") is not None else state.get("kpis", {})
        is_valid, validation_error = await validator.validate_response(
            final_response,
            validation_data
        )

        if not is_valid:
            final_response = await handler.handle_query(
                query=state.get("query", ""),
                df=state["df"],
                kpis=state.get("kpis", {}),
                analytics={}
            )
            final_response += f"\n\n*Catatan: Jawaban dibatasi pada data yang tersedia.*"

        return {
            **state,
            "final_response": final_response,
            "is_valid": is_valid,
            "error": None if is_valid else validation_error
        }
    except Exception as e:
        logger.error(f"Error in response_formatter_agent: {e}")
        return {
            **state,
            "final_response": "Maaf, saya belum bisa menjawab pertanyaan itu berdasarkan data yang tersedia. Coba tanyakan metrik seperti omzet, produk terlaris, kategori, cabang, tren, risiko, atau rekomendasi bisnis.",
            "is_valid": False,
            "error": str(e)
        }


# ─── Workflow Builder ──────────────────────────────────────────────────────────


def build_workflow():
    from langgraph.graph import StateGraph, END
    
    workflow = StateGraph(AgentState)
    
    workflow.add_node("intent_router", intent_router_agent)
    workflow.add_node("data_retrieval", data_retrieval_agent)
    workflow.add_node("analytics_agent", analytics_agent)
    workflow.add_node("insight_agent", insight_agent)
    workflow.add_node("executive_advisor", executive_advisor_agent)
    workflow.add_node("response_validator", response_formatter_agent)
    
    workflow.set_entry_point("intent_router")
    workflow.add_edge("intent_router", "data_retrieval")
    workflow.add_edge("data_retrieval", "analytics_agent")
    workflow.add_edge("analytics_agent", "insight_agent")
    workflow.add_edge("insight_agent", "executive_advisor")
    workflow.add_edge("executive_advisor", "response_validator")
    workflow.add_edge("response_validator", END)
    
    return workflow.compile()


class BIAgentWorkflow:
    def __init__(self):
        try:
            self.graph = build_workflow()
            logger.info("BIAgentWorkflow with LangGraph initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize BIAgentWorkflow: {e}")
            raise
    
    async def process_query(self, query: str, df: pd.DataFrame, chat_history: List[Dict] = None) -> str:
        try:
            logger.info(f"Processing query: {query[:100]}...")
            
            if not query or not query.strip():
                return "Silahkan berikan pertanyaan yang valid tentang data bisnis Anda."
            
            if df is None or df.empty:
                return "Tidak ada data yang dimuat. Silahkan upload file terlebih dahulu."
            
            kpis = data_processor.calculate_kpis(df)
            
            initial_state = AgentState(
                query=query,
                df=df,
                chat_history=chat_history or [],
                intent="",
                intent_entities={},
                confidence_score=0.0,
                retrieved_data={},
                analytics_result={},
                insights=[],
                opportunities=[],
                risks=[],
                executive_summary="",
                recommendations=[],
                final_response="",
                is_valid=False,
                kpis=kpis,
                error=None
            )
            
            result = await self.graph.ainvoke(initial_state)
            
            if result.get("error"):
                logger.error(f"Workflow error: {result['error']}")
            
            return result.get("final_response", "Terjadi kesalahan saat memproses pertanyaan Anda.")
            
        except Exception as e:
            logger.error(f"Error processing query: {e}", exc_info=True)
            return f"Maaf, terjadi kesalahan saat memproses pertanyaan Anda: {str(e)}"
    
    async def generate_insights(self, df: pd.DataFrame) -> List[str]:
        try:
            if df is None or df.empty:
                return []
            
            kpis = data_processor.calculate_kpis(df)
            df_summary = data_processor.get_summary(df)
            basic_analysis = {
                "summary": {
                    "total_rows": len(df),
                    "columns": list(df.columns)
                }
            }
            
            agent = InsightAgent()
            insights = await agent.generate_insights(df_summary, basic_analysis)
            return insights if isinstance(insights, list) else []
            
        except Exception as e:
            logger.error(f"Error generating insights: {e}")
            return []
    
    async def detect_opportunities(self, df: pd.DataFrame) -> Dict[str, Any]:
        try:
            if df is None or df.empty:
                return {"opportunities": [], "error": "No data available"}
            
            kpis = data_processor.calculate_kpis(df)
            agent = OpportunityRiskAgent()
            result = await agent.detect_opportunities(df, kpis)
            return result
        except Exception as e:
            logger.error(f"Error detecting opportunities: {e}")
            return {"opportunities": [], "error": str(e)}
    
    async def detect_risks(self, df: pd.DataFrame) -> Dict[str, Any]:
        try:
            if df is None or df.empty:
                return {"risks": [], "error": "No data available"}
            
            kpis = data_processor.calculate_kpis(df)
            agent = OpportunityRiskAgent()
            result = await agent.detect_risks(df, kpis)
            return result
        except Exception as e:
            logger.error(f"Error detecting risks: {e}")
            return {"risks": [], "error": str(e)}
    
    async def explain(self, question: str, context: Dict[str, Any]) -> str:
        try:
            agent = AskWhyAgent()
            explanation = await agent.explain(question, context)
            return explanation
        except Exception as e:
            logger.error(f"Error in explain: {e}")
            return f"Error: {str(e)}"
    
    async def generate_executive_summary(self, df: pd.DataFrame) -> str:
        try:
            if df is None or df.empty:
                return "Tidak ada data untuk dianalisis."
            
            kpis = data_processor.calculate_kpis(df)
            df_summary = data_processor.get_summary(df)
            
            basic_analysis = {
                "summary": {
                    "total_rows": len(df),
                    "columns": list(df.columns)
                }
            }
            
            insights = await self.generate_insights(df)
            recommendations = []
            
            agent = ExecutiveAdvisor()
            summary = await agent.create_executive_summary(kpis, insights, recommendations)
            
            return summary if isinstance(summary, str) else "Tidak ada ringkasan eksekutif yang tersedia."
            
        except Exception as e:
            logger.error(f"Error generating executive summary: {e}")
            return f"Error generating summary: {str(e)}"
    
    def store_data_context(self, df: pd.DataFrame):
        try:
            vector_store.add_documents(df)
            logger.info("Data stored in vector store")
        except Exception as e:
            logger.error(f"Error storing data in vector store: {e}")
    
    def clear_context(self):
        try:
            vector_store.clear()
            logger.info("Context cleared")
        except Exception as e:
            logger.error(f"Error clearing context: {e}")
