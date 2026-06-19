'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Target, 
  AlertTriangle, 
  Zap, 
  TrendingUp, 
  ChevronRight,
  RefreshCw,
  Clock,
  Lightbulb,
  Rocket,
  Star,
  ArrowUpRight,
  BarChart3,
  Filter,
  X,
  Search,
  Sparkles,
  CheckCircle,
  Award
} from 'lucide-react';

interface OpportunitiesPanelProps {
  opportunities: Array<{
    type: string;
    category: string;
    subject: string;
    description: string;
    metric: number;
    priority: number;
    recommendation: string;
  }>;
  onOpportunityClick?: (opportunity: any) => void;
}

export default function OpportunitiesPanel({ opportunities, onOpportunityClick }: OpportunitiesPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'priority' | 'metric'>('priority');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'growth': return 'from-emerald-500 to-teal-600';
      case 'margin': return 'from-purple-500 to-pink-600';
      case 'volume': return 'from-blue-500 to-cyan-600';
      case 'geographic': return 'from-orange-500 to-amber-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getTypeLightColor = (type: string) => {
    switch (type) {
      case 'growth': return 'bg-emerald-50 border-emerald-200 text-emerald-700';
      case 'margin': return 'bg-purple-50 border-purple-200 text-purple-700';
      case 'volume': return 'bg-blue-50 border-blue-200 text-blue-700';
      case 'geographic': return 'bg-orange-50 border-orange-200 text-orange-700';
      default: return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'growth': return <TrendingUp className="w-5 h-5" />;
      case 'margin': return <Lightbulb className="w-5 h-5" />;
      case 'volume': return <Zap className="w-5 h-5" />;
      case 'geographic': return <Target className="w-5 h-5" />;
      default: return <Rocket className="w-5 h-5" />;
    }
  };

  const getPriorityLabel = (priority: number) => {
    if (priority >= 8) return { label: 'High', color: 'text-red-600 bg-red-100 border-red-200' };
    if (priority >= 6) return { label: 'Medium', color: 'text-yellow-600 bg-yellow-100 border-yellow-200' };
    return { label: 'Low', color: 'text-emerald-600 bg-emerald-100 border-emerald-200' };
  };

  const getMetricLabel = (metric: number, type: string) => {
    if (type === 'growth' || type === 'margin') {
      return `${metric > 1 ? metric.toFixed(1) : (metric * 100).toFixed(1)}%`;
    }
    return metric.toFixed(1);
  };

  // Filter and sort opportunities
  const filteredOpportunities = opportunities
    .filter(opp => {
      const matchesSearch = opp.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           opp.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           opp.category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType ? opp.type === filterType : true;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      if (sortBy === 'priority') return b.priority - a.priority;
      return b.metric - a.metric;
    });

  // Get unique types for filter
  const uniqueTypes = Array.from(new Set(opportunities.map(opp => opp.type)));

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

  if (opportunities.length === 0) {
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
          className="w-20 h-20 bg-gradient-to-br from-emerald-50 to-green-100 rounded-2xl flex items-center justify-center mx-auto mb-5"
        >
          <Target className="w-10 h-10 text-emerald-500" />
        </motion.div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">Belum Ada Opportunity</h3>
        <p className="text-gray-400 text-sm max-w-md mx-auto leading-relaxed">
          Upload data untuk mendapatkan insight opportunity dan peluang bisnis
        </p>
        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-300">
          <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
          <span>Menunggu data untuk dianalisis</span>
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
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600">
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
        </div>
        
        <div className="relative px-6 py-5 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div 
                whileHover={{ rotate: [0, -10, 10, 0] }}
                className="p-2 bg-white/20 rounded-xl backdrop-blur-sm"
              >
                <Target className="w-5 h-5 text-white" />
              </motion.div>
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  AI Opportunity Detection
                  <span className="px-2 py-0.5 bg-white/20 rounded-full text-[10px] font-medium text-white/90">
                    {opportunities.length}
                  </span>
                </h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <motion.span 
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="w-1.5 h-1.5 bg-green-400 rounded-full"
                  />
                  <p className="text-xs text-emerald-100">Live detection • {opportunities.length} opportunities found</p>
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
                {sortBy === 'priority' ? 'Priority' : 'Metric'}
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
              placeholder="Search opportunities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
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
              onClick={() => setFilterType(null)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                filterType === null
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              All
            </button>
            {uniqueTypes.map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type === filterType ? null : type)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all capitalize ${
                  filterType === type
                    ? `bg-emerald-600 text-white shadow-md`
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          
          <span className="text-xs text-gray-400 ml-auto">
            {filteredOpportunities.length} of {opportunities.length}
          </span>
        </div>
      </motion.div>

      {/* Opportunities List */}
      <div className="divide-y divide-gray-100/80 max-h-[450px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400">
        {filteredOpportunities.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Tidak ada opportunity yang sesuai</p>
            <p className="text-sm text-gray-400 mt-1">Coba ubah filter atau kata kunci pencarian</p>
          </div>
        ) : (
          filteredOpportunities.map((opp, idx) => {
            const isExpanded = expandedId === idx;
            const priorityInfo = getPriorityLabel(opp.priority);
            const metricLabel = getMetricLabel(opp.metric, opp.type);
            
            return (
              <motion.div
                key={idx}
                variants={itemVariants}
                whileHover={{ x: 4 }}
                className={`px-6 py-4 hover:bg-gradient-to-r hover:from-emerald-50 hover:to-transparent transition-all duration-200 cursor-pointer ${
                  isExpanded ? 'bg-emerald-50/30' : ''
                }`}
                onClick={() => {
                  setExpandedId(isExpanded ? null : idx);
                  onOpportunityClick?.(opp);
                }}
              >
                <div className="flex items-start gap-4">
                  {/* Icon with animation */}
                  <motion.div 
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className={`mt-0.5 flex-shrink-0 p-2.5 rounded-xl bg-gradient-to-br ${getTypeColor(opp.type)} text-white shadow-lg`}
                  >
                    {getTypeIcon(opp.type)}
                  </motion.div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-800">
                          {opp.subject}
                        </span>
                        {opp.priority >= 8 && (
                          <motion.span
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 1, repeat: Infinity }}
                          >
                            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                          </motion.span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${priorityInfo.color}`}>
                          {priorityInfo.label}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${getTypeLightColor(opp.type)} border`}>
                          {opp.category}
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
                        {isExpanded ? opp.description : (
                          opp.description.length > 80 ? opp.description.slice(0, 80) + '...' : opp.description
                        )}
                      </motion.p>
                    </AnimatePresence>
                    
                    {/* Metric Bar */}
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex-1 max-w-[150px]">
                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(opp.metric * 10, 100)}%` }}
                            transition={{ duration: 1, delay: 0.2 }}
                            className={`h-full rounded-full bg-gradient-to-r ${getTypeColor(opp.type)}`}
                          />
                        </div>
                      </div>
                      <span className="text-xs font-medium text-gray-700">
                        {metricLabel}
                      </span>
                      <span className="text-[10px] text-gray-400">metric</span>
                    </div>
                    
                    {/* Recommendation - shown when expanded */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="mt-3 p-3 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-200"
                        >
                          <div className="flex items-start gap-2">
                            <Lightbulb className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-xs font-semibold text-emerald-800 mb-0.5">💡 Recommendation</p>
                              <p className="text-sm text-emerald-700 leading-relaxed">
                                {opp.recommendation}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    {/* Tags */}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full bg-gray-50 border border-gray-100 text-gray-500 capitalize`}>
                        {opp.type}
                      </span>
                      <span className="text-[10px] text-gray-400 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        Priority: {opp.priority}/10
                      </span>
                    </div>
                  </div>
                  
                  {/* Action indicator */}
                  <motion.div 
                    className="flex-shrink-0 mt-1"
                    animate={{ x: isExpanded ? 5 : 0 }}
                  >
                    <ChevronRight className={`w-5 h-5 text-emerald-500 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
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
                className="w-1.5 h-1.5 rounded-full bg-emerald-400"
              />
              <motion.span 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                className="w-1.5 h-1.5 rounded-full bg-teal-400"
              />
              <motion.span 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
                className="w-1.5 h-1.5 rounded-full bg-cyan-400"
              />
            </div>
            <p className="text-xs text-gray-500">
              {filteredOpportunities.length} opportunities detected
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              AI-powered
            </span>
            <span className="w-px h-4 bg-gray-300" />
            <span className="flex items-center gap-1">
              <CheckCircle className="w-3 h-3 text-emerald-400" />
              Real-time
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}