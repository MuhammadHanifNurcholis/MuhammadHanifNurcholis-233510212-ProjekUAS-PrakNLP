'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, 
  Bell, 
  Info, 
  Shield, 
  Loader2, 
  X, 
  Zap,
  CheckCircle,
  Clock,
  AlertCircle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Filter,
  Eye,
  EyeOff,
  Activity,
  FileWarning
} from 'lucide-react';

interface Alert {
  type: string;
  severity: string;
  title: string;
  message: string;
  priority: number;
  action: string;
  timestamp?: string;
}

interface AlertsPanelProps {
  onAlertClick?: (alert: Alert) => void;
  maxHeight?: string;
}

export default function AlertsPanel({ onAlertClick, maxHeight = 'max-h-80' }: AlertsPanelProps) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState<number[]>([]);
  const [expandedAlert, setExpandedAlert] = useState<number | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? '';
  const sessionId = typeof window !== 'undefined' ? localStorage.getItem('bi-session-id') : null;

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const headers: HeadersInit = {};
        if (sessionId) headers['session-id'] = sessionId;
        const res = await fetch(`${apiUrl}/api/alerts`, { headers });
        if (res.ok) {
          const json = await res.json();
          setAlerts(json.alerts || []);
          setLastUpdated(new Date());
        }
      } catch (e) {
        console.error('Error fetching alerts:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();

    const interval = setInterval(fetchAlerts, 30000);
    return () => clearInterval(interval);
  }, []);

  const getSeverityInfo = (severity: string) => {
    switch (severity) {
      case 'critical':
        return { 
          icon: Zap, 
          color: 'text-red-500',
          bg: 'bg-red-50 border-red-200',
          light: 'bg-red-100 text-red-700',
          glow: 'shadow-red-500/20',
          gradient: 'from-red-500 to-rose-500',
          label: 'Critical'
        };
      case 'warning':
        return { 
          icon: AlertTriangle, 
          color: 'text-orange-500',
          bg: 'bg-orange-50 border-orange-200',
          light: 'bg-orange-100 text-orange-700',
          glow: 'shadow-orange-500/20',
          gradient: 'from-orange-500 to-amber-500',
          label: 'Warning'
        };
      case 'info':
        return { 
          icon: Info, 
          color: 'text-blue-500',
          bg: 'bg-blue-50 border-blue-200',
          light: 'bg-blue-100 text-blue-700',
          glow: 'shadow-blue-500/20',
          gradient: 'from-blue-500 to-cyan-500',
          label: 'Info'
        };
      default:
        return { 
          icon: Bell, 
          color: 'text-gray-500',
          bg: 'bg-gray-50 border-gray-200',
          light: 'bg-gray-100 text-gray-700',
          glow: 'shadow-gray-500/20',
          gradient: 'from-gray-500 to-gray-600',
          label: 'General'
        };
    }
  };

  // Filter alerts
  const filteredAlerts = alerts
    .filter((_, i) => !dismissed.includes(i))
    .filter(alert => filterSeverity ? alert.severity === filterSeverity : true);

  // Show limited alerts if not showing all
  const displayAlerts = showAll ? filteredAlerts : filteredAlerts.slice(0, 3);

  // Count alerts by severity
  const criticalCount = alerts.filter(a => a.severity === 'critical').length;
  const warningCount = alerts.filter(a => a.severity === 'warning').length;
  const infoCount = alerts.filter(a => a.severity === 'info').length;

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

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
        <Loader2 className="w-8 h-8 text-gray-400 animate-spin mx-auto" />
        <p className="text-sm text-gray-500 mt-2">Loading alerts...</p>
      </div>
    );
  }

  if (alerts.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center hover:shadow-lg transition-shadow"
      >
        <motion.div 
          animate={{ 
            scale: [1, 1.05, 1],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-16 h-16 bg-gradient-to-br from-green-50 to-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4"
        >
          <Shield className="w-8 h-8 text-emerald-500" />
        </motion.div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Semua Aman</h3>
        <p className="text-sm text-gray-400 max-w-sm mx-auto">
          Tidak ada alert yang perlu diperhatikan saat ini
        </p>
        <div className="mt-3 flex items-center justify-center gap-2 text-xs text-gray-300">
          <span className="w-2 h-2 rounded-full bg-green-300 animate-pulse" />
          <span>Sistem berjalan normal</span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="relative"
    >
      {/* Alert Count Badge */}
      {criticalCount > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-2 -right-2 z-10"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-red-500 rounded-full blur-sm animate-pulse" />
            <div className="relative w-6 h-6 bg-gradient-to-br from-red-500 to-rose-500 rounded-full flex items-center justify-center shadow-lg">
              <span className="text-[10px] font-bold text-white">{criticalCount}</span>
            </div>
          </div>
        </motion.div>
      )}

      <motion.div 
        variants={itemVariants}
        className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow duration-300"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-br from-gray-50 to-white border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div 
                whileHover={{ rotate: [0, -10, 10, 0] }}
                className="p-2 bg-gradient-to-br from-orange-100 to-amber-100 rounded-xl"
              >
                <Bell className="w-5 h-5 text-orange-500" />
              </motion.div>
              <div>
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                  Smart Alerts
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                    {filteredAlerts.length}
                  </span>
                </h3>
                <div className="flex items-center gap-3 mt-0.5">
                  {criticalCount > 0 && (
                    <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {criticalCount} critical
                    </span>
                  )}
                  {warningCount > 0 && (
                    <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
                      {warningCount} warnings
                    </span>
                  )}
                  {lastUpdated && (
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {lastUpdated.toLocaleTimeString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Filter Button */}
              <button
                onClick={() => setFilterSeverity(filterSeverity === 'critical' ? null : 'critical')}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  filterSeverity === 'critical'
                    ? 'bg-red-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {filterSeverity === 'critical' ? '✓ Critical' : 'Filter'}
              </button>
              
              {/* Show All Toggle */}
              {filteredAlerts.length > 3 && (
                <button
                  onClick={() => setShowAll(!showAll)}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all flex items-center gap-1"
                >
                  {showAll ? (
                    <>
                      <EyeOff className="w-3 h-3" />
                      Less
                    </>
                  ) : (
                    <>
                      <Eye className="w-3 h-3" />
                      All
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Alerts List */}
        <div className={`px-4 py-3 space-y-2 ${maxHeight} overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300`}>
          <AnimatePresence mode="popLayout">
            {displayAlerts.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8"
              >
                <Filter className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Tidak ada alert dengan filter ini</p>
              </motion.div>
            ) : (
              displayAlerts.map((alert, idx) => {
                const severityInfo = getSeverityInfo(alert.severity);
                const IconComponent = severityInfo.icon;
                const isExpanded = expandedAlert === idx;

                return (
                  <motion.div
                    key={idx}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    exit={{ opacity: 0, x: 20 }}
                    layout
                    className={`flex items-start gap-3 p-4 rounded-xl border ${severityInfo.bg} group hover:shadow-md transition-all duration-200 ${
                      alert.severity === 'critical' ? 'border-l-4 border-l-red-500' : ''
                    }`}
                    onClick={() => {
                      setExpandedAlert(isExpanded ? null : idx);
                      onAlertClick?.(alert);
                    }}
                  >
                    {/* Icon with animation */}
                    <motion.div 
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className={`mt-0.5 p-2 rounded-xl ${severityInfo.bg} ${severityInfo.glow}`}
                    >
                      <IconComponent className={`w-5 h-5 ${severityInfo.color}`} />
                    </motion.div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-800">
                            {alert.title}
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${severityInfo.light}`}>
                            {severityInfo.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-gray-400">
                            Priority: {alert.priority}/10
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
                          className={`text-sm text-gray-600 leading-relaxed ${isExpanded ? 'mt-1' : 'mt-0.5'}`}
                        >
                          {isExpanded ? alert.message : (
                            alert.message.length > 60 ? alert.message.slice(0, 60) + '...' : alert.message
                          )}
                        </motion.p>
                      </AnimatePresence>
                      
                      {/* Action - shown when expanded */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            className="mt-2 p-2 bg-gray-50 rounded-lg border border-gray-200"
                          >
                            <div className="flex items-start gap-2">
                              <Activity className="w-3.5 h-3.5 text-gray-500 mt-0.5" />
                              <div>
                                <p className="text-[10px] font-semibold text-gray-600">Recommended Action</p>
                                <p className="text-xs text-gray-500 leading-relaxed">{alert.action}</p>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      
                      {/* Tags */}
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span className="text-[10px] text-gray-400 flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" />
                          {alert.timestamp || 'Just now'}
                        </span>
                        <span className="text-[10px] text-gray-400 flex items-center gap-1">
                          <FileWarning className="w-2.5 h-2.5" />
                          {alert.type || 'General'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {/* Expand/Collapse */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedAlert(isExpanded ? null : idx);
                        }}
                        className="p-1 hover:bg-gray-100 rounded-lg transition"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                      
                      {/* Dismiss */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDismissed([...dismissed, idx]);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition p-1 hover:bg-gray-200 rounded-lg"
                      >
                        <X className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600" />
                      </button>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              {criticalCount > 0 && (
                <motion.span 
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="w-1.5 h-1.5 rounded-full bg-red-400"
                />
              )}
              {warningCount > 0 && (
                <motion.span 
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                  className="w-1.5 h-1.5 rounded-full bg-orange-400"
                />
              )}
              {infoCount > 0 && (
                <motion.span 
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }}
                  className="w-1.5 h-1.5 rounded-full bg-blue-400"
                />
              )}
            </div>
            <p className="text-xs text-gray-500">
              {displayAlerts.length} alerts shown
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              AI-powered
            </span>
            <span className="w-px h-4 bg-gray-300" />
            <span className="flex items-center gap-1">
              <CheckCircle className="w-3 h-3 text-green-400" />
              Real-time
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}