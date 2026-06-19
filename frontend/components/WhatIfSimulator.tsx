'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calculator, 
  Loader2, 
  TrendingUp, 
  DollarSign, 
  Package, 
  AlertTriangle,
  Sparkles,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Target,
  Crown,
  Info,
  CheckCircle,
  AlertCircle,
  BarChart3,
  Sliders,
  Play,
  RefreshCw,
  FileText
} from 'lucide-react';

interface WhatIfResult {
  scenario: string;
  current_revenue?: number;
  simulated_revenue?: number;
  revenue_increase?: number;
  revenue_loss?: number;
  current_profit?: number;
  simulated_profit?: number;
  profit_increase?: number;
  disclaimer: string;
  recommendations?: string[];
  confidence_score?: number;
}

interface WhatIfSimulatorProps {
  onSimulate?: (result: WhatIfResult) => void;
}

export default function WhatIfSimulator({ onSimulate }: WhatIfSimulatorProps) {
  const [scenario, setScenario] = useState('price_increase');
  const [percentage, setPercentage] = useState(10);
  const [result, setResult] = useState<WhatIfResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [animated, setAnimated] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? '';
  const sessionId = typeof window !== 'undefined' ? localStorage.getItem('bi-session-id') : null;

  const runSimulation = async () => {
    setLoading(true);
    setResult(null);
    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(sessionId ? { 'session-id': sessionId } : {})
      };
      const res = await fetch(`${apiUrl}/api/whatif?scenario=${scenario}&percentage=${percentage}`, { 
        method: 'POST',
        headers: headers
      });
      if (res.ok) {
        const json = await res.json();
        setResult(json);
        onSimulate?.(json);
        setTimeout(() => setAnimated(true), 200);
      }
    } catch (e) {
      console.error('What-if error:', e);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value?: number) => {
    if (value == null) return '-';
    if (value >= 1e9) return `Rp ${(value / 1e9).toFixed(1)}M`;
    if (value >= 1e6) return `Rp ${(value / 1e6).toFixed(1)}M`;
    return `Rp ${value.toLocaleString()}`;
  };

  const formatCompactCurrency = (value?: number) => {
    if (value == null) return '-';
    if (value >= 1e9) return `${(value / 1e9).toFixed(1)}M`;
    if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
    return value.toLocaleString();
  };

  const scenarios = [
    { 
      value: 'price_increase', 
      label: 'Harga Naik', 
      icon: DollarSign, 
      color: 'emerald',
      gradient: 'from-emerald-500 to-teal-600',
      description: 'Menaikkan harga produk',
      impact: 'Revenue'
    },
    { 
      value: 'volume_increase', 
      label: 'Volume Naik', 
      icon: Package, 
      color: 'blue',
      gradient: 'from-blue-500 to-cyan-600',
      description: 'Meningkatkan volume penjualan',
      impact: 'Volume'
    },
    { 
      value: 'cost_reduction', 
      label: 'Biaya Turun', 
      icon: TrendingUp, 
      color: 'purple',
      gradient: 'from-purple-500 to-pink-600',
      description: 'Mengurangi biaya operasional',
      impact: 'Profit'
    },
    { 
      value: 'market_decline', 
      label: 'Market Turun', 
      icon: AlertTriangle, 
      color: 'red',
      gradient: 'from-red-500 to-rose-600',
      description: 'Penurunan pasar',
      impact: 'Revenue'
    },
  ];

  const getScenarioColor = (value: string) => {
    const scenario = scenarios.find(s => s.value === value);
    return scenario?.gradient || 'from-gray-500 to-gray-600';
  };

  const getScenarioIcon = (value: string) => {
    const scenario = scenarios.find(s => s.value === value);
    const Icon = scenario?.icon || Calculator;
    return <Icon className="w-4 h-4" />;
  };

  const getChangeColor = (value?: number) => {
    if (!value) return 'text-gray-400';
    return value > 0 ? 'text-emerald-600' : value < 0 ? 'text-red-600' : 'text-gray-400';
  };

  const getChangeIcon = (value?: number) => {
    if (!value) return <Minus className="w-4 h-4" />;
    return value > 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />;
  };

  const getConfidenceLabel = (score?: number) => {
    if (!score) return { label: 'N/A', color: 'text-gray-400', bg: 'bg-gray-100' };
    if (score >= 80) return { label: 'High', color: 'text-emerald-600', bg: 'bg-emerald-100' };
    if (score >= 60) return { label: 'Medium', color: 'text-amber-600', bg: 'bg-amber-100' };
    return { label: 'Low', color: 'text-red-600', bg: 'bg-red-100' };
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3,
        ease: [0.22, 1, 0.36, 1] as const
      }
    }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow duration-300"
    >
      {/* Header */}
      <motion.div 
        variants={itemVariants}
        className="px-6 py-5 bg-gradient-to-br from-violet-50 via-fuchsia-50 to-purple-50 border-b border-violet-100"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div 
              whileHover={{ rotate: [0, -10, 10, 0] }}
              className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-lg"
            >
              <Calculator className="w-5 h-5 text-white" />
            </motion.div>
            <div>
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                What-if Simulator
                <span className="px-2 py-0.5 bg-violet-200 text-violet-700 rounded-full text-[10px] font-medium">
                  AI
                </span>
              </h3>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-yellow-400" />
                Simulasi skenario bisnis dengan AI
              </p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white/50 rounded-lg transition"
          >
            <Sliders className="w-4 h-4" />
          </motion.button>
        </div>
      </motion.div>

      {/* Scenario Selection */}
      <motion.div 
        variants={itemVariants}
        className="p-6"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {scenarios.map(s => {
            const Icon = s.icon;
            const isActive = scenario === s.value;
            
            return (
              <motion.button
                key={s.value}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setScenario(s.value)}
                className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                  isActive 
                    ? `border-${s.color}-400 bg-${s.color}-50 shadow-md` 
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeScenario"
                    className={`absolute inset-0 rounded-xl bg-gradient-to-br ${s.gradient} opacity-5`}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <div className="relative">
                  <div className={`p-2 rounded-lg ${isActive ? `bg-${s.color}-100` : 'bg-gray-100'} inline-block mb-2`}>
                    <Icon className={`w-4 h-4 ${isActive ? `text-${s.color}-600` : 'text-gray-400'}`} />
                  </div>
                  <p className={`text-sm font-semibold ${isActive ? `text-${s.color}-700` : 'text-gray-700'}`}>
                    {s.label}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{s.description}</p>
                  {isActive && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-2 right-2"
                    >
                      <CheckCircle className={`w-4 h-4 text-${s.color}-500`} />
                    </motion.div>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-4">
          <div className="flex-1">
            <label className="text-xs font-medium text-gray-500 block mb-1.5">
              Persentase Perubahan (%)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="-50"
                max="50"
                value={percentage}
                onChange={(e) => setPercentage(Number(e.target.value))}
                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-500"
              />
              <motion.span 
                key={percentage}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="min-w-[60px] text-center font-bold text-violet-600 text-lg"
              >
                {percentage}%
              </motion.span>
            </div>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            onClick={runSimulation}
            disabled={loading}
            className="self-end px-6 py-2.5 bg-gradient-to-r from-violet-500 to-fuchsia-600 text-white rounded-xl text-sm font-medium hover:shadow-lg transition-all disabled:opacity-60 flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            {loading ? 'Menghitung...' : 'Simulasi'}
          </motion.button>
        </div>

        {/* Advanced Options */}
        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 mt-2 space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                  <Info className="w-3.5 h-3.5" />
                  Advanced Settings
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-gray-400 block mb-1">Time Horizon</label>
                    <select className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500">
                      <option>1 Month</option>
                      <option>3 Months</option>
                      <option selected>6 Months</option>
                      <option>12 Months</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 block mb-1">Confidence Level</label>
                    <select className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500">
                      <option>High (90%)</option>
                      <option selected>Medium (75%)</option>
                      <option>Low (60%)</option>
                    </select>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mt-6"
            >
              <div className="p-5 rounded-xl bg-gradient-to-br from-violet-50 to-fuchsia-50 border-2 border-violet-200 relative overflow-hidden">
                {/* Decorative */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-violet-400/10 rounded-full blur-2xl" />
                
                <div className="relative">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <motion.div
                        animate={{ rotate: [0, 5, -5, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        {getScenarioIcon(scenario)}
                      </motion.div>
                      <p className="text-sm font-semibold text-violet-700">
                        {scenarios.find(s => s.value === scenario)?.label}
                      </p>
                      <span className="text-xs text-violet-400 ml-2">
                        {percentage}% change
                      </span>
                    </div>
                    {result.confidence_score && (
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-500">Confidence</span>
                        <div className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${getConfidenceLabel(result.confidence_score).bg} ${getConfidenceLabel(result.confidence_score).color}`}>
                          {getConfidenceLabel(result.confidence_score).label}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="bg-white/60 rounded-xl p-3 border border-violet-100">
                      <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Current</p>
                      <p className="text-lg font-bold text-gray-800 mt-1">
                        {formatCurrency(result.current_revenue || result.current_profit)}
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {result.current_revenue ? 'Revenue' : 'Profit'}
                      </p>
                    </div>
                    
                    <div className="bg-white/60 rounded-xl p-3 border border-violet-100">
                      <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Simulated</p>
                      <p className="text-lg font-bold text-violet-700 mt-1">
                        {formatCurrency(result.simulated_revenue || result.simulated_profit)}
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {result.simulated_revenue ? 'Revenue' : 'Profit'}
                      </p>
                    </div>
                    
                    <div className="bg-white/60 rounded-xl p-3 border border-violet-100">
                      <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Impact</p>
                      <div className={`flex items-center gap-1 mt-1 ${getChangeColor(result.revenue_increase || result.profit_increase)}`}>
                        {getChangeIcon(result.revenue_increase || result.profit_increase)}
                        <span className="text-lg font-bold">
                          {result.revenue_increase != null ? 
                            `${result.revenue_increase > 0 ? '+' : ''}${result.revenue_increase.toFixed(1)}%` :
                            result.profit_increase != null ?
                            `${result.profit_increase > 0 ? '+' : ''}${result.profit_increase.toFixed(1)}%` :
                            '0%'
                          }
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-400">
                        {result.revenue_increase ? 'Revenue' : 'Profit'} change
                      </p>
                    </div>
                  </div>

                  {/* Recommendations */}
                  {result.recommendations && result.recommendations.length > 0 && (
                    <div className="bg-white/60 rounded-xl p-3 border border-violet-100 mb-3">
                      <p className="text-[10px] font-semibold text-violet-700 mb-1.5 flex items-center gap-1">
                        <Target className="w-3 h-3" />
                        Recommendations
                      </p>
                      <ul className="space-y-1">
                        {result.recommendations.slice(0, 2).map((rec, i) => (
                          <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                            <span className="text-violet-400 mt-0.5">•</span>
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Disclaimer */}
                  <div className="flex items-start gap-2 p-2 bg-white/60 rounded-lg border border-violet-100">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
                    <p className="text-[10px] text-gray-500 leading-relaxed">
                      {result.disclaimer}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 mt-3">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={runSimulation}
                      className="px-3 py-1.5 text-xs font-medium text-violet-600 bg-white/60 hover:bg-white rounded-lg border border-violet-200 transition flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Refresh
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-white/60 hover:bg-white rounded-lg border border-gray-200 transition flex items-center gap-1.5"
                    >
                      <FileText className="w-3 h-3" />
                      Export
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Footer */}
      <motion.div 
        variants={itemVariants}
        className="px-6 py-3 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between"
      >
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <Zap className="w-3 h-3 text-violet-400" />
          <span>AI-powered simulation</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-yellow-400" />
            Real-time
          </span>
          <span className="w-px h-4 bg-gray-300" />
          <span className="flex items-center gap-1">
            <CheckCircle className="w-3 h-3 text-emerald-400" />
            Verified
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}