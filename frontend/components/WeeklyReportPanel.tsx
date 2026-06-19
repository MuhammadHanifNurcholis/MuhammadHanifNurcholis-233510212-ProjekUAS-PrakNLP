'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Package, 
  MapPin, 
  FolderOpen, 
  Loader2, 
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Zap,
  Clock,
  Award,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Crown,
  Target,
  AlertTriangle,
  CheckCircle,
  Info,
  Download,
  Share2
} from 'lucide-react';

interface WeeklyReport {
  report_date: string;
  period: string;
  revenue: {
    current: number;
    previous: number;
    growth_percentage: number;
    direction: string;
  };
  top_products: any[];
  top_categories: any[];
  top_locations: any[];
  alerts: any[];
}

interface WeeklyReportPanelProps {
  onRefresh?: () => void;
  onExport?: () => void;
}

export default function WeeklyReportPanel({ onRefresh, onExport }: WeeklyReportPanelProps) {
  const [report, setReport] = useState<WeeklyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [animated, setAnimated] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? '';
  const sessionId = typeof window !== 'undefined' ? localStorage.getItem('bi-session-id') : null;

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const headers: HeadersInit = {};
        if (sessionId) headers['session-id'] = sessionId;
        const res = await fetch(`${apiUrl}/api/weekly-report`, { headers });
        if (res.ok) {
          const json = await res.json();
          if (!json.error) setReport(json);
        }
      } catch (e) {
        console.error('Error fetching weekly report:', e);
      } finally {
        setLoading(false);
        setTimeout(() => setAnimated(true), 300);
      }
    };
    fetchReport();
  }, []);

  const formatCurrency = (value: number) => {
    if (value >= 1e9) return `Rp ${(value / 1e9).toFixed(1)}M`;
    if (value >= 1e6) return `Rp ${(value / 1e6).toFixed(1)}M`;
    return `Rp ${value.toLocaleString()}`;
  };

  const formatCompactCurrency = (value: number) => {
    if (value >= 1e9) return `${(value / 1e9).toFixed(1)}M`;
    if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
    return value.toLocaleString();
  };

  const getPerformanceLevel = (growth: number) => {
    if (growth > 15) return { label: 'Excellent', icon: Crown, color: 'text-emerald-600', bg: 'bg-emerald-100' };
    if (growth > 5) return { label: 'Good', icon: Target, color: 'text-blue-600', bg: 'bg-blue-100' };
    if (growth > 0) return { label: 'Stable', icon: CheckCircle, color: 'text-amber-600', bg: 'bg-amber-100' };
    if (growth > -10) return { label: 'Declining', icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-100' };
    return { label: 'Critical', icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100' };
  };

  if (loading) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-12 bg-white rounded-2xl shadow-sm border border-gray-100"
      >
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-indigo-500/20 blur-xl animate-pulse" />
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin relative" />
        </div>
        <p className="text-sm text-gray-400 mt-3">Generating weekly report...</p>
      </motion.div>
    );
  }

  if (!report) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center"
      >
        <div className="w-16 h-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <FileText className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Belum Ada Laporan</h3>
        <p className="text-sm text-gray-400">Upload data untuk melihat laporan mingguan</p>
      </motion.div>
    );
  }

  const isUp = report.revenue.direction === 'increasing';
  const TrendIcon = isUp ? TrendingUp : TrendingDown;
  const performance = getPerformanceLevel(report.revenue.growth_percentage);
  const PerformanceIcon = performance.icon;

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
        className="relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600">
          {/* Animated particles */}
          <div className="absolute inset-0 opacity-20">
            {[...Array(12)].map((_, i) => (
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
                <FileText className="w-5 h-5 text-white" />
              </motion.div>
              <div>
                <h3 className="font-semibold text-white flex items-center gap-2">
                  Weekly Report
                  <span className="px-2 py-0.5 bg-white/20 rounded-full text-[10px] font-medium text-white/90">
                    {report.period}
                  </span>
                </h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <Calendar className="w-3 h-3 text-indigo-200" />
                  <span className="text-xs text-indigo-100">{report.report_date}</span>
                  <span className="w-px h-3 bg-white/20" />
                  <span className="text-xs text-indigo-200 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Updated just now
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {onExport && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onExport}
                  className="px-3 py-1.5 bg-white/20 rounded-lg backdrop-blur-sm text-white text-xs font-medium hover:bg-white/30 transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export
                </motion.button>
              )}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setExpanded(!expanded)}
                className="px-3 py-1.5 bg-white/20 rounded-lg backdrop-blur-sm text-white text-xs font-medium hover:bg-white/30 transition-colors flex items-center gap-1.5"
              >
                {expanded ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    Less
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    Details
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Stats */}
      <motion.div 
        variants={itemVariants}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6"
      >
        {/* Revenue Card */}
        <motion.div 
          whileHover={{ y: -2 }}
          className="relative overflow-hidden p-5 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-400/10 rounded-full blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue This Week</p>
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Sparkles className="w-4 h-4 text-yellow-400" />
              </motion.div>
            </div>
            <p className="text-2xl font-bold text-gray-800">
              {formatCurrency(report.revenue.current)}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Previous: {formatCurrency(report.revenue.previous)}
            </p>
          </div>
        </motion.div>

        {/* Growth Card */}
        <motion.div 
          whileHover={{ y: -2 }}
          className={`relative overflow-hidden p-5 rounded-xl border ${
            isUp ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'
          }`}
        >
          <div className="absolute top-0 right-0 w-32 h-32 opacity-10 rounded-full blur-2xl" 
               style={{ backgroundColor: isUp ? '#10b981' : '#ef4444' }} 
          />
          <div className="relative">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Growth vs Last Week</p>
              <div className={`p-1.5 rounded-lg ${performance.bg}`}>
                <PerformanceIcon className={`w-4 h-4 ${performance.color}`} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <TrendIcon className={`w-5 h-5 ${isUp ? 'text-emerald-500' : 'text-red-500'}`} />
              <p className={`text-2xl font-bold ${isUp ? 'text-emerald-600' : 'text-red-600'}`}>
                {isUp ? '+' : ''}{report.revenue.growth_percentage.toFixed(1)}%
              </p>
            </div>
            <p className={`text-xs font-medium mt-1 ${performance.color}`}>
              {performance.label}
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* Expanded Details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="px-6 pb-6"
          >
            <div className="pt-4 border-t border-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Top Products */}
                <motion.div 
                  variants={itemVariants}
                  className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 bg-blue-100 rounded-lg">
                      <Package className="w-4 h-4 text-blue-600" />
                    </div>
                    <span className="text-xs font-semibold text-gray-700">Top Products</span>
                    <span className="ml-auto text-[10px] text-gray-400">{report.top_products.length}</span>
                  </div>
                  <div className="space-y-2">
                    {report.top_products.slice(0, 5).map((p, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold ${
                            i === 0 ? 'text-yellow-500' : 
                            i === 1 ? 'text-gray-400' : 
                            i === 2 ? 'text-amber-600' : 'text-gray-400'
                          }`}>
                            #{i + 1}
                          </span>
                          <span className="text-gray-700">{p.product}</span>
                        </div>
                        <span className="text-xs font-medium text-gray-600">
                          {formatCompactCurrency(p.revenue)}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                {/* Top Categories */}
                <motion.div 
                  variants={itemVariants}
                  className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 bg-purple-100 rounded-lg">
                      <FolderOpen className="w-4 h-4 text-purple-600" />
                    </div>
                    <span className="text-xs font-semibold text-gray-700">Top Categories</span>
                    <span className="ml-auto text-[10px] text-gray-400">{report.top_categories.length}</span>
                  </div>
                  <div className="space-y-2">
                    {report.top_categories.slice(0, 5).map((c, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold ${
                            i === 0 ? 'text-yellow-500' : 
                            i === 1 ? 'text-gray-400' : 
                            i === 2 ? 'text-amber-600' : 'text-gray-400'
                          }`}>
                            #{i + 1}
                          </span>
                          <span className="text-gray-700">{c.category}</span>
                        </div>
                        <span className="text-xs font-medium text-gray-600">
                          {formatCompactCurrency(c.revenue)}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                {/* Top Locations */}
                <motion.div 
                  variants={itemVariants}
                  className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4 border border-emerald-100"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 bg-emerald-100 rounded-lg">
                      <MapPin className="w-4 h-4 text-emerald-600" />
                    </div>
                    <span className="text-xs font-semibold text-gray-700">Top Locations</span>
                    <span className="ml-auto text-[10px] text-gray-400">{report.top_locations.length}</span>
                  </div>
                  <div className="space-y-2">
                    {report.top_locations.slice(0, 5).map((l, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold ${
                            i === 0 ? 'text-yellow-500' : 
                            i === 1 ? 'text-gray-400' : 
                            i === 2 ? 'text-amber-600' : 'text-gray-400'
                          }`}>
                            #{i + 1}
                          </span>
                          <span className="text-gray-700">{l.location}</span>
                        </div>
                        <span className="text-xs font-medium text-gray-600">
                          {formatCompactCurrency(l.revenue)}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* Alerts Section */}
              {report.alerts && report.alerts.length > 0 && (
                <motion.div 
                  variants={itemVariants}
                  className="mt-4 p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-100"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-semibold text-gray-700">Alerts & Recommendations</span>
                    <span className="ml-auto text-[10px] bg-amber-200 text-amber-700 px-2 py-0.5 rounded-full">
                      {report.alerts.length}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {report.alerts.slice(0, 3).map((alert, i) => (
                      <div key={i} className="text-xs text-gray-600 flex items-start gap-2">
                        <span className="text-amber-400 mt-0.5">•</span>
                        <span>{alert.message}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <motion.div 
        variants={itemVariants}
        className="px-6 py-3 bg-gray-50/80 border-t border-gray-100 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <motion.span 
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className={`w-1.5 h-1.5 rounded-full ${isUp ? 'bg-emerald-400' : 'bg-red-400'}`}
            />
            <span className="text-xs text-gray-500">
              {isUp ? 'Uptrend' : 'Downtrend'}
            </span>
          </div>
          <span className="text-xs text-gray-300">|</span>
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Zap className="w-3 h-3 text-blue-400" />
            AI-generated report
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-yellow-400" />
            Weekly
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