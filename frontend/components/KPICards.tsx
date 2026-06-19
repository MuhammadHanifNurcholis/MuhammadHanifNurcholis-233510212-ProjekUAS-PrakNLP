'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  DollarSign, 
  ShoppingBag, 
  TrendingUp, 
  Package, 
  TrendingDown, 
  RefreshCw,
  Award,
  Clock,
  Sparkles,
  BarChart3,
  Zap,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

interface KPIs {
  total_revenue: { value: number; formatted: string };
  total_transactions: number;
  average_transaction_value: { value: number; formatted: string };
  top_product?: { name: string; revenue: number; formatted: string; top_product_share?: number };
  top_category?: { name: string; revenue: number };
  top_location?: { name: string; revenue: number };
}

interface KPICardsProps {
  kpis: KPIs;
  onRefresh?: () => void;
  lastUpdated?: Date | null;
  isRefreshing?: boolean;
}

export default function KPICards({ kpis, onRefresh, lastUpdated, isRefreshing = false }: KPICardsProps) {
  const [prevValues, setPrevValues] = useState<Record<string, any>>({});
  const [changedFields, setChangedFields] = useState<Record<string, boolean>>({});
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const timeoutRefs = useRef<Record<string, NodeJS.Timeout>>({});

  // Track changes
  useEffect(() => {
    if (kpis) {
      const newPrevValues: Record<string, any> = {};
      const newChangedFields: Record<string, boolean> = {};
      
      if (prevValues.total_revenue !== kpis.total_revenue?.value) {
        newChangedFields.total_revenue = true;
        newPrevValues.total_revenue = kpis.total_revenue?.value;
      }
      
      if (prevValues.total_transactions !== kpis.total_transactions) {
        newChangedFields.total_transactions = true;
        newPrevValues.total_transactions = kpis.total_transactions;
      }
      
      if (prevValues.average_transaction_value !== kpis.average_transaction_value?.value) {
        newChangedFields.average_transaction_value = true;
        newPrevValues.average_transaction_value = kpis.average_transaction_value?.value;
      }
      
      if (prevValues.top_product !== kpis.top_product?.name) {
        newChangedFields.top_product = true;
        newPrevValues.top_product = kpis.top_product?.name;
        if (kpis.top_product?.revenue) {
          newPrevValues.top_product_revenue = kpis.top_product.revenue;
        }
      }

      setChangedFields(prev => ({ ...prev, ...newChangedFields }));
      setPrevValues(prev => ({ ...prev, ...newPrevValues }));

      Object.keys(newChangedFields).forEach(key => {
        if (timeoutRefs.current[key]) {
          clearTimeout(timeoutRefs.current[key]);
        }
        timeoutRefs.current[key] = setTimeout(() => {
          setChangedFields(prev => ({ ...prev, [key]: false }));
        }, 2500);
      });
    }

    return () => {
      Object.values(timeoutRefs.current).forEach(clearTimeout);
    };
  }, [kpis]);

  const calculateTrend = (currentValue: number, previousValue?: number) => {
    if (!previousValue || previousValue === 0 || previousValue === currentValue) {
      return null;
    }
    const change = ((currentValue - previousValue) / previousValue) * 100;
    return {
      value: `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`,
      positive: change >= 0,
      change: change
    };
  };

  const getPerformanceLabel = (change?: number) => {
    if (!change) return null;
    if (change > 10) return { text: 'Excellent!', color: 'text-emerald-600' };
    if (change > 5) return { text: 'Good', color: 'text-blue-600' };
    if (change > 0) return { text: 'Stable', color: 'text-amber-600' };
    if (change > -5) return { text: 'Declining', color: 'text-orange-600' };
    return { text: 'Critical', color: 'text-red-600' };
  };

  const cards = [
    {
      id: 'total_revenue',
      title: 'Total Omzet',
      value: kpis.total_revenue?.formatted || 'Rp 0',
      rawValue: kpis.total_revenue?.value || 0,
      icon: DollarSign,
      gradient: 'from-blue-500 to-indigo-600',
      lightBg: 'bg-blue-50',
      textColor: 'text-blue-600',
      iconBg: 'bg-gradient-to-br from-blue-100 to-indigo-100',
      trend: calculateTrend(
        kpis.total_revenue?.value || 0,
        prevValues.total_revenue
      ),
      isChanged: changedFields.total_revenue,
      description: 'Total pendapatan keseluruhan',
    },
    {
      id: 'total_transactions',
      title: 'Total Transaksi',
      value: kpis.total_transactions?.toLocaleString() || '0',
      rawValue: kpis.total_transactions || 0,
      icon: ShoppingBag,
      gradient: 'from-emerald-500 to-teal-600',
      lightBg: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      iconBg: 'bg-gradient-to-br from-emerald-100 to-teal-100',
      trend: calculateTrend(
        kpis.total_transactions || 0,
        prevValues.total_transactions
      ),
      isChanged: changedFields.total_transactions,
      description: 'Jumlah total transaksi',
    },
    {
      id: 'average_transaction_value',
      title: 'Rata-rata Transaksi',
      value: kpis.average_transaction_value?.formatted || 'Rp 0',
      rawValue: kpis.average_transaction_value?.value || 0,
      icon: TrendingUp,
      gradient: 'from-purple-500 to-pink-600',
      lightBg: 'bg-purple-50',
      textColor: 'text-purple-600',
      iconBg: 'bg-gradient-to-br from-purple-100 to-pink-100',
      trend: calculateTrend(
        kpis.average_transaction_value?.value || 0,
        prevValues.average_transaction_value
      ),
      isChanged: changedFields.average_transaction_value,
      description: 'Nilai rata-rata per transaksi',
    },
    {
      id: 'top_product',
      title: 'Produk Terlaris',
      value: kpis.top_product?.name || 'N/A',
      rawValue: kpis.top_product?.revenue || 0,
      icon: Package,
      gradient: 'from-orange-500 to-amber-600',
      lightBg: 'bg-orange-50',
      textColor: 'text-orange-600',
      iconBg: 'bg-gradient-to-br from-orange-100 to-amber-100',
      subtitle: kpis.top_product?.formatted || 'N/A',
      trend: calculateTrend(
        kpis.top_product?.revenue || 0,
        prevValues.top_product_revenue
      ),
      isChanged: changedFields.top_product,
      topProductShare: kpis.top_product?.top_product_share,
      description: 'Produk dengan pendapatan tertinggi',
      iconEnd: <Award className="w-4 h-4 text-yellow-400" />,
    },
  ];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        ease: [0.22, 1, 0.36, 1] as const
      }
    }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-4"
    >
      {/* Header */}
      <motion.div 
        variants={cardVariants}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-gray-400" />
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
              Key Performance Indicators
            </h2>
          </div>
          {lastUpdated && (
            <motion.span 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-1.5 text-xs text-gray-400 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full border border-gray-200/50 shadow-sm"
            >
              <Clock className="w-3.5 h-3.5" />
              {lastUpdated.toLocaleTimeString()}
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-1" />
            </motion.span>
          )}
        </div>
        {onRefresh && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white/80 backdrop-blur-sm border border-gray-200/50 rounded-xl hover:bg-gray-50 hover:border-gray-300 shadow-sm transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
            {isRefreshing && (
              <span className="text-xs text-blue-500">Updating...</span>
            )}
          </motion.button>
        )}
      </motion.div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((card) => (
          <motion.div
            key={card.id}
            variants={cardVariants}
            onHoverStart={() => setHoveredCard(card.id)}
            onHoverEnd={() => setHoveredCard(null)}
            className={`relative overflow-hidden bg-white rounded-2xl shadow-sm border border-gray-200/50 p-6 transition-all duration-500 group ${
              card.isChanged ? 'ring-2 ring-blue-400 ring-opacity-50 shadow-lg shadow-blue-100/50' : ''
            } ${hoveredCard === card.id ? 'shadow-xl -translate-y-1' : ''}`}
          >
            {/* Animated Background Gradient */}
            <motion.div 
              className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 transition-opacity duration-500`}
              animate={{ opacity: hoveredCard === card.id ? 0.06 : 0 }}
            />
            
            {/* Decorative Blob */}
            <motion.div 
              className={`absolute -top-12 -right-12 w-32 h-32 rounded-full bg-gradient-to-br ${card.gradient} opacity-[0.06]`}
              animate={{ 
                scale: hoveredCard === card.id ? 1.2 : 1,
                opacity: hoveredCard === card.id ? 0.12 : 0.06
              }}
              transition={{ duration: 0.4 }}
            />
            
            {/* Change Indicator */}
            {card.isChanged && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute top-3 right-3"
              >
                <span className="flex items-center gap-1 px-2 py-1 bg-blue-500 text-white text-[10px] font-bold rounded-full shadow-lg">
                  <Sparkles className="w-3 h-3" />
                  NEW
                </span>
              </motion.div>
            )}

            <div className="relative z-10">
              {/* Header with Icon and Trend */}
              <div className="flex items-start justify-between mb-4">
                <motion.div 
                  className={`p-3 rounded-xl ${card.iconBg} shadow-sm`}
                  whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
                  transition={{ duration: 0.4 }}
                >
                  <card.icon className={`w-5 h-5 ${card.textColor}`} />
                </motion.div>
                
                <div className="flex flex-col items-end gap-1.5">
                  {card.trend && (
                    <motion.div 
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                        card.trend.positive 
                          ? 'bg-emerald-100 text-emerald-700' 
                          : 'bg-red-100 text-red-700'
                      } ${card.isChanged ? 'scale-110' : ''}`}
                    >
                      {card.trend.positive ? (
                        <ArrowUpRight className="w-3 h-3" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3" />
                      )}
                      {card.trend.value}
                    </motion.div>
                  )}
                  
                  {card.trend && getPerformanceLabel(card.trend.change) && (
                    <span className={`text-[10px] font-semibold ${
                      getPerformanceLabel(card.trend.change)?.color
                    }`}>
                      {getPerformanceLabel(card.trend.change)?.text}
                    </span>
                  )}
                </div>
              </div>
              
              {/* Title with Icon */}
              <div className="flex items-center gap-2 mb-1.5">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  {card.title}
                </p>
                {card.iconEnd}
              </div>
              
              {/* Value with Animation */}
              <div className="flex items-end gap-2 mb-1.5">
                <AnimatePresence mode="wait">
                  <motion.p 
                    key={card.value}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ 
                      opacity: 1, 
                      y: 0,
                      scale: card.isChanged ? 1.05 : 1
                    }}
                    transition={{ duration: 0.3 }}
                    className={`text-2xl font-bold text-gray-900 transition-all duration-500 ${
                      card.isChanged ? 'text-blue-600' : ''
                    }`}
                  >
                    {card.value}
                  </motion.p>
                </AnimatePresence>
                {card.isChanged && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-xs font-medium text-green-500"
                  >
                    ● Updated
                  </motion.span>
                )}
              </div>
              
              {/* Description */}
              <p className="text-xs text-gray-400 mt-1">
                {card.description}
              </p>
              
              {/* Subtitle (for top product) */}
              {card.subtitle && (
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs text-gray-500 font-medium truncate mt-1"
                >
                  {card.subtitle}
                </motion.p>
              )}

              {/* Progress Bar for Top Product Share */}
              {card.id === 'top_product' && card.topProductShare !== undefined && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mt-3"
                >
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <span className="flex items-center gap-1">
                      <span>Market Share</span>
                    </span>
                    <span className="font-medium text-gray-700">
                      {card.topProductShare.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(card.topProductShare, 100)}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className={`h-full rounded-full bg-gradient-to-r ${card.gradient}`}
                    />
                  </div>
                </motion.div>
              )}

              {/* Hover Glow Effect */}
              <motion.div 
                className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${card.gradient} opacity-0`}
                animate={{ opacity: hoveredCard === card.id ? 0.05 : 0 }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}