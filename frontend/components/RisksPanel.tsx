'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Activity, 
  ChevronRight,
  Search,
  Filter,
  X,
  Clock,
  TrendingUp,
  TrendingDown,
  Zap,
  AlertCircle,
  CheckCircle,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  Bell
} from 'lucide-react';

interface RisksPanelProps {
  risks: Array<{
    type: string;
    category: string;
    subject: string;
    description: string;
    metric: number;
    priority: number;
    recommendation: string;
  }>;
  onRiskClick?: (risk: any) => void;
}

export default function RisksPanel({ risks, onRiskClick }: RisksPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'priority' | 'metric'>('priority');

  const getPriorityInfo = (priority: number) => {
    if (priority >= 9) {
      return { 
        gradient: 'from-red-500 to-rose-600',
        light: 'bg-red-50 border-red-200 text-red-700',
        label: 'Critical',
        icon: AlertTriangle,
        glow: 'shadow-red-500/20'
      };
    }
    if (priority >= 7) {
      return { 
        gradient: 'from-orange-500 to-amber-600',
        light: 'bg-orange-50 border-orange-200 text-orange-700',
        label: 'High',
        icon: AlertCircle,
        glow: 'shadow-orange-500/20'
      };
    }
    if (priority >= 5) {
      return { 
        gradient: 'from-yellow-500 to-yellow-600',
        light: 'bg-yellow-50 border-yellow-200 text-yellow-700',
        label: 'Medium',
        icon: Activity,
        glow: 'shadow-yellow-500/20'
      };
    }
    return { 
      gradient: 'from-blue-500 to-cyan-600',
      light: 'bg-blue-50 border-blue-200 text-blue-700',
      label: 'Low',
      icon: CheckCircle,
      glow: 'shadow-blue-500/20'
    };
  };

  const getRiskIcon = (type: string) => {
    switch (type) {
      case 'anomaly': return <Activity className="w-5 h-5" />;
      case 'decline': return <TrendingDown className="w-5 h-5" />;
      case 'stagnation': return <BarChart3 className="w-5 h-5" />;
      case 'volatility': return <Zap className="w-5 h-5" />;
      default: return <AlertTriangle className="w-5 h-5" />;
    }
  };

  const getRiskEmoji = (type: string) => {
    switch (type) {
      case 'anomaly': return '🚨';
      case 'decline': return '📉';
      case 'stagnation': return '⏸️';
      case 'volatility': return '⚡';
      default: return '⚠️';
    }
  };

  // Filter and sort risks
  const filteredRisks = risks
    .filter(risk => {
      const matchesSearch = risk.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           risk.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           risk.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPriority = filterPriority ? 
        getPriorityInfo(risk.priority).label.toLowerCase() === filterPriority.toLowerCase() : 
        true;
      return matchesSearch && matchesPriority;
    })
    .sort((a, b) => {
      if (sortBy === 'priority') return b.priority - a.priority;
      return b.metric - a.metric;
    });

  // Get unique priority levels for filter
  const priorityLevels = Array.from(
    new Set(risks.map(risk => getPriorityInfo(risk.priority).label))
  );

  // Count critical risks
  const criticalCount = risks.filter(r => r.priority >= 8).length;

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
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3,
        ease: [0.22, 1, 0.36, 1] as const
      }
    }
  };

  if (!risks.length) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-200/50 p-12 text-center hover:shadow-lg transition-shadow"
      >
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-20 h-20 bg-gradient-to-br from-green-50 to-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-5"
        >
          <ShieldAlert className="w-10 h-10 text-emerald-500" />
        </motion.div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">Tidak Ada Risiko Besar</h3>
        <p className="text-gray-400 text-sm max-w-md mx-auto leading-relaxed">
          Sistem belum mendeteksi risiko signifikan dari data saat ini
        </p>
        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-300">
          <span className="w-2 h-2 rounded-full bg-green-300 animate-pulse" />
          <span>Sistem dalam kondisi aman</span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="bg-white rounded-2xl shadow-sm border border-gray-200/50 overflow-hidden hover:shadow-lg transition-shadow duration-300"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-red-600 via-rose-600 to-orange-600">
          {/* Animated particles */}
          <div className="absolute inset-0 opacity-20">
            {[...Array(15)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-white rounded-full"
                animate={{
                  x: [Math.random() * 100, Math.random() * 100],
                  y: [Math.random() * 100, Math.random() * 100],
                  opacity: [0.3, 0.8, 0.3],
                }}
                transition={{
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
              />
            ))}
          </div>
          
          {/* Alert pulse animation */}
          {criticalCount > 0 && (
            <motion.div
              className="absolute inset-0"
              animate={{ 
                backgroundColor: ['rgba(255,0,0,0)', 'rgba(255,0,0,0.05)', 'rgba(255,0,0,0)'] 
              }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          )}
        </div>
        
        <div className="relative px-6 py-5 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div 
                whileHover={{ rotate: [0, -10, 10, 0] }}
                className="p-2 bg-white/20 rounded-xl backdrop-blur-sm relative"
              >
                <ShieldAlert className="w-5 h-5 text-white" />
                {criticalCount > 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-[10px] text-white font-bold flex items-center justify-center shadow-lg"
                  >
                    {criticalCount}
                  </motion.div>
                )}
              </motion.div>
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  Risk Detection
                  <span className="px-2 py-0.5 bg-white/20 rounded-full text-[10px] font-medium text-white/90">
                    {risks.length}
                  </span>
                </h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <motion.span 
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className={`w-1.5 h-1.5 rounded-full ${criticalCount > 0 ? 'bg-red-400' : 'bg-green-400'}`}
                  />
                  <p className="text-xs text-red-100">
                    {criticalCount > 0 ? `${criticalCount} critical risks detected` : 'Early warning system active'}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSortBy(sortBy === 'priority' ? 'metric' : 'priority')}
                className="px-3 py-1.5 bg-white/20 rounded-lg backdrop-blur-sm text-white text-xs font-medium hover:bg-white/30 transition-colors flex items-center gap-1.5"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                {sortBy === 'priority' ? 'Priority' : 'Impact'}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants} className="px-6 py-3 bg-gray-50/50 border-b border-gray-100">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[150px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search risks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setFilterPriority(null)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                filterPriority === null
                  ? 'bg-red-600 text-white shadow-md'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              All
            </button>
            {priorityLevels.map(level => (
              <button
                key={level}
                onClick={() => setFilterPriority(level === filterPriority ? null : level)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  filterPriority === level
                    ? 'bg-red-600 text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
          
          <span className="text-xs text-gray-400 ml-auto">
            {filteredRisks.length} of {risks.length}
          </span>
        </div>
      </motion.div>

      {/* Risks List */}
      <div className="divide-y divide-gray-100/80 max-h-[450px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400">
        {filteredRisks.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Tidak ada risiko yang sesuai</p>
            <p className="text-sm text-gray-400 mt-1">Coba ubah filter atau kata kunci pencarian</p>
          </div>
        ) : (
          filteredRisks.map((risk, idx) => {
            const isExpanded = expandedId === idx;
            const priorityInfo = getPriorityInfo(risk.priority);
            const IconComponent = priorityInfo.icon;
            
            return (
              <motion.div
                key={idx}
                variants={itemVariants}
                whileHover={{ x: 4 }}
                className={`px-6 py-4 hover:bg-gradient-to-r hover:from-red-50 hover:to-transparent transition-all duration-200 cursor-pointer ${
                  isExpanded ? 'bg-red-50/30' : ''
                } ${risk.priority >= 8 ? 'border-l-4 border-red-500' : ''}`}
                onClick={() => {
                  setExpandedId(isExpanded ? null : idx);
                  onRiskClick?.(risk);
                }}
              >
                <div className="flex items-start gap-4">
                  {/* Icon with animation */}
                  <motion.div 
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className={`mt-0.5 flex-shrink-0 p-2.5 rounded-xl bg-gradient-to-br ${priorityInfo.gradient} text-white shadow-lg ${priorityInfo.glow}`}
                  >
                    {getRiskIcon(risk.type)}
                  </motion.div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-800">
                          {risk.subject}
                        </span>
                        {risk.priority >= 8 && (
                          <motion.span
                            animate={{ 
                              scale: [1, 1.2, 1],
                              rotate: [0, 5, -5, 0]
                            }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                          >
                            <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                          </motion.span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${priorityInfo.light}`}>
                          {priorityInfo.label}
                        </span>
                        <span className="text-xs text-gray-400 px-2 py-0.5 rounded-full bg-gray-50 border border-gray-200">
                          {risk.category}
                        </span>
                      </div>
                    </div>
                    
                    <AnimatePresence mode="wait">
                      <motion.p 
                        key={isExpanded ? 'expanded' : 'collapsed'}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-sm text-gray-700 leading-relaxed"
                      >
                        {isExpanded ? risk.description : (
                          risk.description.length > 80 ? risk.description.slice(0, 80) + '...' : risk.description
                        )}
                      </motion.p>
                    </AnimatePresence>
                    
                    {/* Metric and Priority Bars */}
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">Impact</span>
                        <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(risk.metric * 10, 100)}%` }}
                            transition={{ duration: 1, delay: 0.2 }}
                            className={`h-full rounded-full bg-gradient-to-r ${priorityInfo.gradient}`}
                          />
                        </div>
                        <span className="text-xs font-medium text-gray-600">
                          {risk.metric > 1 ? `${risk.metric.toFixed(1)}%` : `${(risk.metric * 100).toFixed(1)}%`}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">Priority</span>
                        <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${(risk.priority / 10) * 100}%` }}
                            transition={{ duration: 1, delay: 0.3 }}
                            className={`h-full rounded-full bg-gradient-to-r ${priorityInfo.gradient}`}
                          />
                        </div>
                        <span className="text-xs font-medium text-gray-600">
                          {risk.priority}/10
                        </span>
                      </div>
                    </div>
                    
                    {/* Recommendation - shown when expanded */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="mt-3 p-3 bg-gradient-to-r from-red-50 to-rose-50 rounded-xl border border-red-200"
                        >
                          <div className="flex items-start gap-2">
                            <Bell className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-xs font-semibold text-red-800 mb-0.5">🔔 Recommended Action</p>
                              <p className="text-sm text-red-700 leading-relaxed">
                                {risk.recommendation}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    {/* Tags */}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full bg-gray-50 border border-gray-100 text-gray-500 capitalize flex items-center gap-1`}>
                        {getRiskEmoji(risk.type)} {risk.type}
                      </span>
                      <span className="text-[10px] text-gray-400 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        Priority: {risk.priority}/10
                      </span>
                      {risk.priority >= 8 && (
                        <span className="text-[10px] text-red-500 flex items-center gap-1">
                          <AlertCircle className="w-2.5 h-2.5" />
                          Requires immediate attention
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {/* Action indicator */}
                  <motion.div 
                    className="flex-shrink-0 mt-1"
                    animate={{ x: isExpanded ? 5 : 0 }}
                  >
                    <ChevronRight className={`w-5 h-5 text-red-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                  </motion.div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <motion.div 
        variants={itemVariants}
        className="bg-gray-50/80 px-6 py-3 border-t border-gray-200/50"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <motion.span 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-1.5 h-1.5 rounded-full bg-red-400"
              />
              <motion.span 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                className="w-1.5 h-1.5 rounded-full bg-orange-400"
              />
              <motion.span 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
                className="w-1.5 h-1.5 rounded-full bg-yellow-400"
              />
            </div>
            <p className="text-xs text-gray-500">
              {filteredRisks.length} risks detected
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              AI-powered
            </span>
            <span className="w-px h-4 bg-gray-300" />
            <span className={`flex items-center gap-1 ${criticalCount > 0 ? 'text-red-500' : 'text-green-500'}`}>
              <AlertCircle className="w-3 h-3" />
              {criticalCount > 0 ? `${criticalCount} critical` : 'All clear'}
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}