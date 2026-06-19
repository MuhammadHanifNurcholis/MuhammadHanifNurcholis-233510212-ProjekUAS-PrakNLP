'use client';

import { useState, useEffect } from 'react';
import KPICards from './KPICards';
import InsightPanel from './InsightPanel';
import OpportunitiesPanel from './OpportunitiesPanel';
import RisksPanel from './RisksPanel';
import AlertsPanel from './AlertsPanel';
import { 
  Loader2, 
  Sparkles, 
  Zap, 
  Brain, 
  Shield,
  Package,
  FolderOpen,
  MapPin,
  Clock,
  RefreshCw,
  Target,
  ShieldAlert,
  Bell
} from 'lucide-react';

interface KPIs {
  total_revenue: { value: number; formatted: string };
  total_transactions: number;
  average_transaction_value: { value: number; formatted: string };
  top_product?: { name: string; revenue: number; formatted: string; top_product_share?: number };
  top_category?: { name: string; revenue: number };
  top_location?: { name: string; revenue: number };
}

interface Opportunity {
  type: string;
  category: string;
  subject: string;
  description: string;
  metric: number;
  priority: number;
  recommendation: string;
}

interface Risk {
  type: string;
  category: string;
  subject: string;
  description: string;
  metric: number;
  priority: number;
  recommendation: string;
}

interface Alert {
  type: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  priority: number;
  action: string;
}

export default function Dashboard() {
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [loading, setLoading] = useState(true);
  const [executiveSummary, setExecutiveSummary] = useState<string | null>(null);
  const [insights, setInsights] = useState<string[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [risks, setRisks] = useState<Risk[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? '';
  const sessionId = typeof window !== 'undefined' ? localStorage.getItem('bi-session-id') : null;
  const getHeaders = () => {
    const headers: HeadersInit = {};
    if (sessionId) headers['session-id'] = sessionId;
    return headers;
  };

  const fetchAllData = async () => {
    setLoading(true);
    await Promise.all([
      fetchKPIs(),
      fetchExecutiveSummary(),
      fetchInsights(),
      fetchOpportunities(),
      fetchRisks(),
      fetchAlerts()
    ]);
    setLastUpdated(new Date());
    setLoading(false);
  };

  const fetchKPIs = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/kpis`, { headers: getHeaders() });
      const data = await response.json();
      setKpis(data);
    } catch (error) {
      console.error('Error fetching KPIs:', error);
    }
  };

  const fetchExecutiveSummary = async () => {
    setLoadingSummary(true);
    try {
      const response = await fetch(`${apiUrl}/api/executive-summary`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        setExecutiveSummary(data.summary);
      } else {
        setExecutiveSummary("No data available");
      }
    } catch (error) {
      setExecutiveSummary("AI is analyzing your data...");
    } finally {
      setLoadingSummary(false);
    }
  };

  const fetchInsights = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/insights`, { headers: getHeaders() });
      const data = await response.json();
      setInsights(data.insights || []);
    } catch (error) {
      console.error('Error fetching insights:', error);
    }
  };

  const fetchOpportunities = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/opportunities`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        setOpportunities(data.opportunities || []);
      }
    } catch (error) {
      console.error('Error fetching opportunities:', error);
    }
  };

  const fetchRisks = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/risks`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        setRisks(data.risks || []);
      }
    } catch (error) {
      console.error('Error fetching risks:', error);
    }
  };

  const fetchAlerts = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/alerts`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        setAlerts(data.alerts || []);
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchAllData();
    setIsRefreshing(false);
  };

  useEffect(() => {
    fetchAllData();
    const intervalId = setInterval(() => {
      fetchKPIs();
      fetchOpportunities();
      fetchRisks();
      fetchAlerts();
    }, 10000);
    return () => clearInterval(intervalId);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-blue-500/20 blur-xl animate-pulse"></div>
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin relative" />
        </div>
        <p className="text-gray-500 font-medium">Loading dashboard data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-end gap-4">
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <div className="flex items-center gap-2 text-sm text-gray-400 bg-gray-50 px-4 py-2 rounded-full border border-gray-200">
              <Clock className="w-4 h-4" />
              <span>Updated: {lastUpdated.toLocaleTimeString()}</span>
            </div>
          )}
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-full hover:bg-gray-50 hover:border-gray-300 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
           </button>
        </div>
      </div>

      {/* Executive Summary */}
      <div className="relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-2xl shadow-xl"></div>
        <div className="absolute inset-0 opacity-10">
          <div className="w-full h-full" style={{
            backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '20px 20px'
          }}></div>
        </div>
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-2xl animate-float"></div>
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/10 rounded-full blur-2xl animate-float-delayed"></div>
        </div>

        <div className="relative p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-xl font-bold text-white">Executive Summary</h2>
            <div className="ml-auto flex items-center gap-2">
              <span className="px-3 py-1 bg-white/20 rounded-full text-xs text-white/90 backdrop-blur-sm flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" />
                AI Generated
              </span>
            </div>
          </div>

          {loadingSummary ? (
            <div className="flex items-center justify-center py-8">
              <div className="flex items-center gap-3 text-white/80">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Analyzing data with AI...</span>
              </div>
            </div>
          ) : (
            <div className="prose prose-invert max-w-none">
              <div className="text-white/90 leading-relaxed whitespace-pre-wrap">
                {executiveSummary || "No data available. Please upload a dataset."}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      {kpis && <KPICards kpis={kpis} onRefresh={handleRefresh} lastUpdated={lastUpdated} isRefreshing={isRefreshing} />}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Opportunities Panel */}
        <div className="group">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-500" />
              AI Opportunity Detection
            </h3>
            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">
              {opportunities.length} Found
            </span>
          </div>
          <OpportunitiesPanel opportunities={opportunities} />
        </div>

        {/* Risks Panel */}
        <div className="group">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-red-500" />
              Risk Detection
            </h3>
            <span className="px-2.5 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
              {risks.length} Found
            </span>
          </div>
          <RisksPanel risks={risks} />
        </div>

        {/* Alerts Panel */}
        <div className="group">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Bell className="w-5 h-5 text-purple-500" />
              Smart Alerts
            </h3>
            <span className="px-2.5 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
              {alerts.length} Active
            </span>
          </div>
          <AlertsPanel />
        </div>

        {/* Additional Metrics Grid */}
        <div className="grid grid-cols-1 gap-6">
          {/* Top Product */}
          {kpis?.top_product && (
            <div className="group bg-white rounded-2xl shadow-sm border border-gray-200/50 p-6 hover:shadow-xl transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl group-hover:scale-110 transition-transform">
                  <Package className="w-6 h-6 text-blue-600" />
                </div>
                <span className="text-xs font-medium text-gray-400 bg-gray-50 px-3 py-1 rounded-full border border-gray-200">
                  Top Performer
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Top Product</h3>
              <p className="text-2xl font-bold text-gray-900 mb-2">{kpis.top_product.name}</p>
              <p className="text-gray-600 font-medium">{kpis.top_product.formatted}</p>
              {kpis.top_product.top_product_share && (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
                    <span>Revenue Share</span>
                    <span className="font-medium text-gray-700">{kpis.top_product.top_product_share.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" style={{ width: `${Math.min(kpis.top_product.top_product_share, 100)}%` }}></div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Top Category */}
          {kpis?.top_category && (
            <div className="group bg-white rounded-2xl shadow-sm border border-gray-200/50 p-6 hover:shadow-xl transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl group-hover:scale-110 transition-transform">
                  <FolderOpen className="w-6 h-6 text-purple-600" />
                </div>
                <span className="text-xs font-medium text-gray-400 bg-gray-50 px-3 py-1 rounded-full border border-gray-200">
                  Category Lead
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Top Category</h3>
              <p className="text-2xl font-bold text-gray-900">{kpis.top_category.name}</p>
              <p className="text-sm text-gray-500 mt-2">Highest performing category</p>
            </div>
          )}

          {/* Top Location */}
          {kpis?.top_location && (
            <div className="group bg-white rounded-2xl shadow-sm border border-gray-200/50 p-6 hover:shadow-xl transition-all">
              <div className="flex items-start justify-between mb-4">
                <div className="p-2.5 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl group-hover:scale-110 transition-transform">
                  <MapPin className="w-6 h-6 text-emerald-600" />
                </div>
                <span className="text-xs font-medium text-gray-400 bg-gray-50 px-3 py-1 rounded-full border border-gray-200">
                  Top Region
                </span>
              </div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Top Location</h3>
              <p className="text-2xl font-bold text-gray-900">{kpis.top_location.name}</p>
              <p className="text-sm text-gray-500 mt-2">Best performing location</p>
            </div>
          )}

          {/* Security & Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-2xl border border-yellow-200/50 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-4">
                <div className="p-2.5 bg-yellow-100 rounded-xl flex-shrink-0">
                  <Shield className="w-5 h-5 text-yellow-700" />
                </div>
                <div>
                  <h4 className="font-semibold text-yellow-900 flex items-center gap-2">
                    <span>Data Privacy</span>
                    <span className="px-2 py-0.5 bg-yellow-200 text-yellow-800 text-xs rounded-full">Secure</span>
                  </h4>
                  <p className="text-sm text-yellow-800 mt-1">All data processed</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-200/50 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-4">
                <div className="p-2.5 bg-blue-100 rounded-xl flex-shrink-0">
                  <Zap className="w-5 h-5 text-blue-700" />
                </div>
                <div>
                  <h4 className="font-semibold text-blue-900 flex items-center gap-2">
                    <span>AI Insights</span>
                    <span className="px-2 py-0.5 bg-blue-200 text-blue-800 text-xs rounded-full">Live</span>
                  </h4>
                  <p className="text-sm text-blue-800 mt-1">Real-time analysis with Groq AI</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Insights Panel */}
      <InsightPanel insights={insights} />
    </div>
  );
}
