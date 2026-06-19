'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Lightbulb, 
  TrendingUp, 
  AlertTriangle, 
  Target, 
  Sparkles, 
  Zap, 
  Brain, 
  BarChart3,
  ChevronDown,
  ChevronUp,
  Info,
  Clock,
  Filter,
  Search,
  X,
  Star,
  ArrowRight
} from 'lucide-react';

interface InsightPanelProps {
  insights: string[];
  onInsightClick?: (insight: string) => void;
}

interface InsightCategory {
  icon: any;
  color: string;
  bgColor: string;
  borderColor: string;
  label: string;
  gradient: string;
  glowColor: string;
}

export default function InsightPanel({ insights, onInsightClick }: InsightPanelProps) {
  const [expandedInsight, setExpandedInsight] = useState<number | null>(null);
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Kategorisasi insight berdasarkan konten
  const categorizeInsight = (insight: string): InsightCategory => {
    const lower = insight.toLowerCase();
    if (lower.includes('growth') || lower.includes('increase') || lower.includes('pertumbuhan') || 
        lower.includes('meningkat') || lower.includes('naik') || lower.includes('positif') ||
        lower.includes('best') || lower.includes('terbaik') || lower.includes('top')) {
      return { 
        icon: TrendingUp, 
        color: 'text-emerald-600',
        bgColor: 'bg-emerald-50',
        borderColor: 'border-emerald-200',
        label: 'Growth',
        gradient: 'from-emerald-50 to-teal-50',
        glowColor: 'shadow-emerald-100/50'
      };
    } else if (lower.includes('decline') || lower.includes('decrease') || lower.includes('penurunan') || 
               lower.includes('turun') || lower.includes('menurun') || lower.includes('negatif') ||
               lower.includes('warning') || lower.includes('peringatan') || lower.includes('risk')) {
      return { 
        icon: AlertTriangle, 
        color: 'text-red-600',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200',
        label: 'Warning',
        gradient: 'from-red-50 to-rose-50',
        glowColor: 'shadow-red-100/50'
      };
    } else if (lower.includes('opportunit') || lower.includes('rekomendasi') || lower.includes('saran') || 
               lower.includes('recommend') || lower.includes('suggest') || lower.includes('ide') ||
               lower.includes('improve') || lower.includes('optimize') || lower.includes('action')) {
      return { 
        icon: Target, 
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        label: 'Opportunity',
        gradient: 'from-blue-50 to-indigo-50',
        glowColor: 'shadow-blue-100/50'
      };
    } else if (lower.includes('trend') || lower.includes('pattern') || lower.includes('pola') || 
               lower.includes('perubahan') || lower.includes('change') || lower.includes('shift')) {
      return { 
        icon: BarChart3, 
        color: 'text-purple-600',
        bgColor: 'bg-purple-50',
        borderColor: 'border-purple-200',
        label: 'Trend',
        gradient: 'from-purple-50 to-pink-50',
        glowColor: 'shadow-purple-100/50'
      };
    } else {
      return { 
        icon: Lightbulb, 
        color: 'text-indigo-600',
        bgColor: 'bg-indigo-50',
        borderColor: 'border-indigo-200',
        label: 'Insight',
        gradient: 'from-indigo-50 to-blue-50',
        glowColor: 'shadow-indigo-100/50'
      };
    }
  };

  // Filter insights based on search and category
  const filteredInsights = insights.filter((insight, idx) => {
    const category = categorizeInsight(insight);
    const matchesSearch = insight.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory ? category.label === filterCategory : true;
    return matchesSearch && matchesCategory;
  });

  // Get unique categories for filter
  const categories = Array.from(
    new Set(insights.map(insight => categorizeInsight(insight).label))
  );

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
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.3,
        ease: [0.22, 1, 0.36, 1] as const
      }
    }
  };

  if (!insights || insights.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-200/50 p-12 text-center hover:shadow-md transition-shadow"
      >
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-20 h-20 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-5"
        >
          <Lightbulb className="w-10 h-10 text-blue-400" />
        </motion.div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">Belum Ada Insight</h3>
        <p className="text-gray-400 text-sm max-w-md mx-auto leading-relaxed">
          Coba tanyakan sesuatu di chat AI atau upload data untuk mendapatkan insight otomatis
        </p>
        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-300">
          <span className="w-2 h-2 rounded-full bg-blue-300 animate-pulse" />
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
      className="bg-white rounded-2xl shadow-sm border border-gray-200/50 overflow-hidden hover:shadow-lg transition-all duration-300"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600">
          {/* Animated particles */}
          <div className="absolute inset-0 opacity-20">
            {[...Array(20)].map((_, i) => (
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
                <Sparkles className="w-5 h-5 text-white" />
              </motion.div>
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  AI Insights Generator
                  <span className="px-2 py-0.5 bg-white/20 rounded-full text-[10px] font-medium text-white/90">
                    {insights.length}
                  </span>
                </h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                  <p className="text-xs text-indigo-100">Live insights from your data</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowFilters(!showFilters)}
                className="p-2 bg-white/20 rounded-lg backdrop-blur-sm hover:bg-white/30 transition-colors"
              >
                <Filter className="w-4 h-4 text-white" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-gray-100"
          >
            <div className="px-6 py-4 bg-gray-50/50 space-y-3">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari insight..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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

              {/* Category Filters */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilterCategory(null)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    filterCategory === null
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  All
                </button>
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat === filterCategory ? null : cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      filterCategory === cat
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Insights List */}
      <div className="divide-y divide-gray-100/80 max-h-[450px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400">
        {filteredInsights.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Tidak ada insight yang sesuai</p>
            <p className="text-sm text-gray-400 mt-1">Coba ubah filter atau kata kunci pencarian</p>
          </div>
        ) : (
          filteredInsights.map((insight, idx) => {
            const category = categorizeInsight(insight);
            const Icon = category.icon;
            const isExpanded = expandedInsight === idx;
            
            return (
              <motion.div 
                key={idx}
                variants={itemVariants}
                whileHover={{ x: 4 }}
                className={`group relative px-6 py-4 hover:bg-gradient-to-r hover:from-gray-50 hover:to-transparent transition-all duration-200 cursor-pointer border-l-4 ${category.borderColor}`}
                onClick={() => onInsightClick?.(insight)}
              >
                <div className="flex items-start gap-4">
                  {/* Icon with animation */}
                  <motion.div 
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className={`mt-0.5 flex-shrink-0 p-2.5 rounded-xl ${category.bgColor} shadow-sm`}
                  >
                    <Icon className={`w-4 h-4 ${category.color}`} />
                  </motion.div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className={`text-xs font-semibold uppercase tracking-wider ${category.color}`}>
                        {category.label}
                      </span>
                      <span className="text-xs text-gray-300">•</span>
                      <span className="text-xs text-gray-400">#{idx + 1}</span>
                      {insight.length > 100 && (
                        <>
                          <span className="text-xs text-gray-300">•</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedInsight(isExpanded ? null : idx);
                            }}
                            className="text-xs text-blue-500 hover:text-blue-700 font-medium flex items-center gap-1"
                          >
                            {isExpanded ? (
                              <>Show less <ChevronUp className="w-3 h-3" /></>
                            ) : (
                              <>Read more <ChevronDown className="w-3 h-3" /></>
                            )}
                          </button>
                        </>
                      )}
                    </div>
                    
                    <AnimatePresence mode="wait">
                      <motion.p 
                        key={isExpanded ? 'expanded' : 'collapsed'}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-gray-800 leading-relaxed text-sm"
                      >
                        {isExpanded ? insight : (
                          insight.length > 100 ? insight.slice(0, 100) + '...' : insight
                        )}
                      </motion.p>
                    </AnimatePresence>

                    {/* Tags */}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100">
                        {category.label}
                      </span>
                      <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        Real-time
                      </span>
                    </div>
                  </div>
                  
                  {/* Action indicators */}
                  <div className="flex-shrink-0 flex items-center gap-2">
                    {onInsightClick && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileHover={{ scale: 1.1 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="opacity-0 group-hover:opacity-100 transition-all duration-300"
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center border border-blue-100">
                          <ArrowRight className="w-3.5 h-3.5 text-blue-500" />
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <motion.div 
        variants={itemVariants}
        className="bg-gray-50/80 px-6 py-3.5 border-t border-gray-200/50"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <motion.span 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-1.5 h-1.5 rounded-full bg-blue-400"
              />
              <motion.span 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                className="w-1.5 h-1.5 rounded-full bg-indigo-400"
              />
              <motion.span 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
                className="w-1.5 h-1.5 rounded-full bg-purple-400"
              />
            </div>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <Brain className="w-3 h-3" />
              AI-powered by LangChain & LangGraph
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              {filteredInsights.length} of {insights.length} shown
            </span>
            <span className="w-px h-4 bg-gray-300"></span>
            <span className="flex items-center gap-1">
              <Info className="w-3 h-3" />
              Click insight for details
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}