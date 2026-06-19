'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Area, 
  AreaChart,
  BarChart,
  Bar,
  Legend,
  ComposedChart
} from 'recharts';
import { 
  Loader2, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  BarChart3,
  LineChart as LineChartIcon,
  PieChart,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Zap,
  Clock,
  Activity,
  Info
} from 'lucide-react';

interface TrendPoint {
  period: string;
  revenue: number;
  transactions: number;
  avg_transaction: number;
}

interface TrendChartProps {
  height?: number;
  showControls?: boolean;
}

export default function TrendChart({ height = 280, showControls = true }: TrendChartProps) {
  const [data, setData] = useState<TrendPoint[]>([]);
  const [growth, setGrowth] = useState(0);
  const [direction, setDirection] = useState('stable');
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState<'revenue' | 'transactions' | 'avg'>('revenue');
  const [chartStyle, setChartStyle] = useState<'area' | 'line' | 'bar'>('area');
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [showStats, setShowStats] = useState(true);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? '';
  const sessionId = typeof window !== 'undefined' ? localStorage.getItem('bi-session-id') : null;

  useEffect(() => {
    const fetchTrends = async () => {
      try {
        const headers: HeadersInit = {};
        if (sessionId) headers['session-id'] = sessionId;
        const res = await fetch(`${apiUrl}/api/trends`, { headers });
        if (res.ok) {
          const json = await res.json();
          if (json.trend_data) {
            setData(json.trend_data);
            setGrowth(json.growth_percentage || 0);
            setDirection(json.direction || 'stable');
          }
        }
      } catch (e) {
        console.error('Error fetching trends:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchTrends();
  }, []);

  // Calculate statistics
  const stats = useMemo(() => {
    if (data.length === 0) return null;
    
    const values = data.map(d => chartType === 'revenue' ? d.revenue : chartType === 'transactions' ? d.transactions : d.avg_transaction);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const latest = values[values.length - 1];
    const first = values[0];
    const change = first !== 0 ? ((latest - first) / first) * 100 : 0;
    
    return { max, min, avg, latest, change };
  }, [data, chartType]);

  if (loading) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-12"
      >
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-blue-500/20 blur-xl animate-pulse" />
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin relative" />
        </div>
        <p className="text-sm text-gray-400 mt-3">Loading trend data...</p>
      </motion.div>
    );
  }

  if (data.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center"
      >
        <div className="w-16 h-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Activity className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Belum Ada Data Trend</h3>
        <p className="text-sm text-gray-400">Upload data untuk melihat trend bisnis Anda</p>
      </motion.div>
    );
  }

  const chartData = data.map(d => ({
    period: d.period,
    revenue: Math.round(d.revenue / 1000000 * 100) / 100,
    transactions: d.transactions,
    avg: Math.round(d.avg_transaction / 1000 * 100) / 100
  }));

  const TrendIcon = direction === 'increasing' ? TrendingUp : direction === 'decreasing' ? TrendingDown : Minus;
  const trendColor = direction === 'increasing' ? 'text-emerald-500' : direction === 'decreasing' ? 'text-red-500' : 'text-gray-500';
  const trendBg = direction === 'increasing' ? 'from-emerald-400 to-emerald-600' : direction === 'decreasing' ? 'from-red-400 to-red-600' : 'from-gray-400 to-gray-600';

  const getChartColor = () => {
    return direction === 'increasing' ? '#10b981' : direction === 'decreasing' ? '#ef4444' : '#6b7280';
  };

  const getChartGradient = () => {
    return direction === 'increasing' ? 'from-emerald-500 to-emerald-600' : direction === 'decreasing' ? 'from-red-500 to-red-600' : 'from-gray-500 to-gray-600';
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const value = payload[0].value;
      const labelText = chartType === 'revenue' ? `Rp ${value.toFixed(1)}M` : 
                        chartType === 'transactions' ? `${value.toLocaleString()} trx` : 
                        `Rp ${value.toFixed(1)}K`;
      
      return (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl shadow-lg p-4 min-w-[140px]"
        >
          <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
          <p className="text-lg font-bold text-gray-800">{labelText}</p>
          {data.length > 1 && (
            <p className="text-xs text-gray-400 mt-1">
              {chartType === 'revenue' ? 'Revenue' : chartType === 'transactions' ? 'Transactions' : 'Average'}
            </p>
          )}
        </motion.div>
      );
    }
    return null;
  };

  const renderChart = () => {
    const color = getChartColor();
    const dataKey = chartType === 'revenue' ? 'revenue' : chartType === 'transactions' ? 'transactions' : 'avg';
    
    if (chartStyle === 'bar') {
      return (
        <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="period" tick={{ fontSize: 10, fill: '#9ca3af' }} />
          <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey={dataKey} 
            fill={color} 
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      );
    }

    if (chartStyle === 'line') {
      return (
        <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="period" tick={{ fontSize: 10, fill: '#9ca3af' }} />
          <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} />
          <Tooltip content={<CustomTooltip />} />
          <Line 
            type="monotone" 
            dataKey={dataKey} 
            stroke={color} 
            strokeWidth={3}
            dot={{ fill: color, r: 4 }}
            activeDot={{ r: 6, fill: color }}
          />
        </LineChart>
      );
    }

    // Area chart (default)
    return (
      <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
        <defs>
          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.2} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="period" tick={{ fontSize: 10, fill: '#9ca3af' }} />
        <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} />
        <Tooltip content={<CustomTooltip />} />
        <Area 
          type="monotone" 
          dataKey={dataKey} 
          stroke={color} 
          fillOpacity={1} 
          fill="url(#colorValue)" 
          strokeWidth={3}
        />
      </AreaChart>
    );
  };

  const formatNumber = (num: number) => {
    if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
    return num.toString();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-shadow duration-300"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <motion.div 
            whileHover={{ rotate: [0, -10, 10, 0] }}
            className={`p-2.5 rounded-xl bg-gradient-to-br ${trendBg} shadow-lg`}
          >
            <TrendIcon className="w-5 h-5 text-white" />
          </motion.div>
          <div>
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              Trend Analysis
              <span className={`text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600`}>
                {data.length} periods
              </span>
            </h3>
            <div className="flex items-center gap-3 mt-0.5">
              <span className={`text-xs font-semibold ${trendColor} flex items-center gap-1`}>
                {direction === 'increasing' ? <ArrowUpRight className="w-3 h-3" /> : 
                 direction === 'decreasing' ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                {direction === 'increasing' ? '+' : ''}{growth.toFixed(1)}% growth
              </span>
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Latest: {data[data.length - 1]?.period}
              </span>
            </div>
          </div>
        </div>

        {showControls && (
          <div className="flex items-center gap-2 flex-wrap">
            {/* Chart Type */}
            <div className="flex gap-0.5 bg-gray-100 rounded-lg p-0.5">
              <button 
                onClick={() => setChartType('revenue')} 
                className={`px-3 py-1.5 text-xs rounded-md transition ${
                  chartType === 'revenue' 
                    ? 'bg-white shadow-sm text-blue-700 font-medium' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Revenue
              </button>
              <button 
                onClick={() => setChartType('transactions')} 
                className={`px-3 py-1.5 text-xs rounded-md transition ${
                  chartType === 'transactions' 
                    ? 'bg-white shadow-sm text-blue-700 font-medium' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Transaksi
              </button>
              <button 
                onClick={() => setChartType('avg')} 
                className={`px-3 py-1.5 text-xs rounded-md transition ${
                  chartType === 'avg' 
                    ? 'bg-white shadow-sm text-blue-700 font-medium' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Avg
              </button>
            </div>

            {/* Chart Style */}
            <div className="flex gap-0.5 bg-gray-100 rounded-lg p-0.5">
              <button 
                onClick={() => setChartStyle('area')} 
                className={`p-1.5 rounded-md transition ${
                  chartStyle === 'area' ? 'bg-white shadow-sm text-blue-700' : 'text-gray-400 hover:text-gray-600'
                }`}
                title="Area Chart"
              >
                <PieChart className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setChartStyle('line')} 
                className={`p-1.5 rounded-md transition ${
                  chartStyle === 'line' ? 'bg-white shadow-sm text-blue-700' : 'text-gray-400 hover:text-gray-600'
                }`}
                title="Line Chart"
              >
                <LineChartIcon className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setChartStyle('bar')} 
                className={`p-1.5 rounded-md transition ${
                  chartStyle === 'bar' ? 'bg-white shadow-sm text-blue-700' : 'text-gray-400 hover:text-gray-600'
                }`}
                title="Bar Chart"
              >
                <BarChart3 className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setShowStats(!showStats)}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Stats Summary */}
      <AnimatePresence>
        {showStats && stats && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 grid grid-cols-2 sm:grid-cols-4 gap-3 overflow-hidden"
          >
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Latest</p>
              <p className="text-sm font-bold text-gray-800">{formatNumber(stats.latest)}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Average</p>
              <p className="text-sm font-bold text-gray-800">{formatNumber(stats.avg)}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Highest</p>
              <p className="text-sm font-bold text-emerald-600">{formatNumber(stats.max)}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Change</p>
              <p className={`text-sm font-bold ${stats.change >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {stats.change >= 0 ? '+' : ''}{stats.change.toFixed(1)}%
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chart */}
      <div className={`h-${height}`} style={{ height: `${height}px` }}>
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <motion.span 
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className={`w-1.5 h-1.5 rounded-full ${direction === 'increasing' ? 'bg-emerald-400' : direction === 'decreasing' ? 'bg-red-400' : 'bg-gray-400'}`}
            />
            <span className="text-xs text-gray-400">
              {direction === 'increasing' ? 'Uptrend' : direction === 'decreasing' ? 'Downtrend' : 'Stable'}
            </span>
          </div>
          <span className="text-xs text-gray-300">|</span>
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-yellow-400" />
            AI-powered analysis
          </span>
        </div>
        <div className="text-xs text-gray-400 flex items-center gap-1">
          <Zap className="w-3 h-3 text-blue-400" />
          {chartType === 'revenue' ? 'Revenue' : chartType === 'transactions' ? 'Transactions' : 'Average'} trend
        </div>
      </div>
    </motion.div>
  );
}