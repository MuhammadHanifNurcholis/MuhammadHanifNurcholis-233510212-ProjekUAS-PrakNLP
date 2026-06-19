'use client';

import { useState, useEffect } from 'react';
import FileUpload from '@/components/FileUpload';
import Dashboard from '@/components/Dashboard';
import ChatInterface from '@/components/ChatInterface';
import { 
  Upload, 
  MessageSquare, 
  LayoutDashboard, 
  X, 
  CheckCircle, 
  AlertCircle,
  Sparkles,
  Database,
  BarChart3,
  Bot,
  Menu,
  ChevronRight,
  CloudUpload,
  Trash2,
  RefreshCw
} from 'lucide-react';

type Tab = 'upload' | 'dashboard' | 'chat';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('upload');
  const [dataLoaded, setDataLoaded] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{type: 'success' | 'error' | 'info'; message: string} | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? '';

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    const checkData = async () => {
      try {
        const response = await fetch(`${apiUrl}/api/health`);
        const data = await response.json();
        setDataLoaded(data.data_loaded);
        if (data.data_loaded) {
          setActiveTab('dashboard');
        }
      } catch (error) {
        console.error('Backend not available:', error);
      } finally {
        setIsLoading(false);
      }
    };
    checkData();
  }, [apiUrl]);

  const handleUploadSuccess = (filename: string, kpis?: any, uploadSessionId?: string) => {
    setDataLoaded(true);
    setFileName(filename);
    if (uploadSessionId) {
      setSessionId(uploadSessionId);
      localStorage.setItem('bi-session-id', uploadSessionId);
    }
    setActiveTab('dashboard');
    setNotification({ 
      type: 'success', 
      message: `✨ Berhasil memuat data: ${filename}` 
    });
  };

  const handleClearData = async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus semua data?')) return;
    
    try {
      await fetch(`${apiUrl}/api/clear`, { 
        method: 'DELETE',
        headers: sessionId ? { 'session-id': sessionId } : {}
      });
      setDataLoaded(false);
      setFileName(null);
      setSessionId(null);
      localStorage.removeItem('bi-session-id');
      setActiveTab('upload');
      setNotification({ 
        type: 'info', 
        message: '🗑️ Data berhasil dihapus' 
      });
    } catch (error) {
      console.error('Error clearing data:', error);
      setNotification({ 
        type: 'error', 
        message: '❌ Gagal menghapus data' 
      });
    }
  };

  const tabs = [
    { id: 'upload', label: 'Unggah Data', icon: Upload, color: 'from-blue-500 to-cyan-500' },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, color: 'from-violet-500 to-purple-500' },
    { id: 'chat', label: 'AI Chat', icon: MessageSquare, color: 'from-emerald-500 to-teal-500' },
  ];

  const getTabStatus = (tabId: Tab) => {
    if (tabId === 'upload') return 'active';
    if (!dataLoaded) return 'disabled';
    if (activeTab === tabId) return 'active';
    return 'inactive';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-200/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-200/10 rounded-full blur-3xl" />
      </div>

      {/* Notification */}
      {notification && (
        <div
          className={`fixed top-6 right-6 z-50 max-w-md w-full animate-slide-down ${
            notification.type === 'success' 
              ? 'bg-gradient-to-r from-emerald-50 to-green-50 border-emerald-200 text-emerald-800' 
              : notification.type === 'error'
              ? 'bg-gradient-to-r from-rose-50 to-red-50 border-rose-200 text-rose-800'
              : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 text-blue-800'
          } border rounded-2xl px-5 py-4 shadow-2xl flex items-start gap-4 backdrop-blur-sm`}
        >
          <div className="flex-shrink-0 mt-0.5">
            {notification.type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-500" />}
            {notification.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-500" />}
            {notification.type === 'info' && <Sparkles className="w-5 h-5 text-blue-500" />}
          </div>
          <p className="flex-1 text-sm font-medium leading-relaxed">{notification.message}</p>
          <button 
            onClick={() => setNotification(null)} 
            className="flex-shrink-0 opacity-50 hover:opacity-100 transition-opacity"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <header className="relative z-40 bg-white/70 backdrop-blur-xl border-b border-white/40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div 
              className="flex items-center gap-4"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl blur-lg opacity-30 animate-pulse" />
                <div className="relative w-12 h-12 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-xl">BI</span>
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  BI Copilot AI
                </h1>
                <p className="text-xs text-gray-400 font-medium">Analisis Bisnis Cerdas dengan AI</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {dataLoaded && fileName && (
                <div
                  className="hidden md:flex items-center gap-2 text-xs bg-gradient-to-r from-emerald-50 to-green-50 px-4 py-2 rounded-full border border-emerald-200"
                >
                  <Database className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-700 font-medium max-w-[120px] truncate">
                    {fileName}
                  </span>
                  <button
                    onClick={handleClearData}
                    className="ml-1 text-emerald-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              
              {dataLoaded && (
                <button
                  onClick={handleClearData}
                  className="md:hidden p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
              
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <div className="sticky top-0 z-30 bg-white/60 backdrop-blur-md border-b border-white/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1 py-4 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => {
              const status = getTabStatus(tab.id as Tab);
              const isActive = activeTab === tab.id;
              const isDisabled = status === 'disabled';
              
              return (
                <button
                  key={tab.id}
                  onClick={() => !isDisabled && setActiveTab(tab.id as Tab)}
                  disabled={isDisabled}
                  className={`
                    relative flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-medium text-sm transition-all whitespace-nowrap
                    ${isActive 
                      ? 'text-white shadow-lg' 
                      : isDisabled
                      ? 'text-gray-300 cursor-not-allowed'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100/80'
                    }
                  `}
                >
                  {isActive && (
                    <div
                      className={`absolute inset-0 bg-gradient-to-r ${tab.color} rounded-xl shadow-lg`}
                    />
                  )}
                  <tab.icon className={`relative z-10 w-4 h-4 ${isActive ? 'text-white' : ''}`} />
                  <span className="relative z-10">{tab.label}</span>
                  {isActive && (
                    <div>
                      <Sparkles className="w-3 h-3 text-white/70" />
                    </div>
                  )}
                </button>
              );
            })}
            
            {/* Data Status Indicator */}
            {!isLoading && (
              <div className="ml-auto flex items-center gap-2">
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                  dataLoaded 
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}>
                  <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                    dataLoaded ? 'bg-emerald-500' : 'bg-amber-500'
                  }`} />
                  {dataLoaded ? 'Data Siap' : 'Belum Ada Data'}
                </div>
              </div>
            )}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'upload' && (
          <div>
            <div className="max-w-3xl mx-auto">
              <div className="text-center mb-10">
                <div className="relative inline-block">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-3xl blur-2xl opacity-50" />
                  <div className="relative w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-inner">
                    <CloudUpload className="w-10 h-10 text-blue-600" />
                  </div>
                </div>
                <h2 className="text-3xl font-bold text-gray-800 mb-3">
                  Mulai Analisis Bisnis Anda
                </h2>
                <p className="text-gray-400 max-w-md mx-auto">
                  Upload data bisnis Anda dalam format CSV atau Excel, dan biarkan AI membantu Anda menganalisis
                </p>
              </div>
              <FileUpload onUploadSuccess={handleUploadSuccess} />
            </div>
          </div>
        )}
        
        {activeTab === 'dashboard' && dataLoaded && (
          <Dashboard />
        )}
        
        {activeTab === 'chat' && dataLoaded && (
          <ChatInterface />
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/40 bg-white/30 backdrop-blur-sm mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col items-center gap-4">
            <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
              <span className="text-gray-400">Ditenagai oleh</span>
              {['Groq AI', 'LangChain', 'LangGraph', 'LangSmith', 'Next.js'].map((tech, index) => (
                <span key={tech} className="flex items-center gap-1">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                    index === 0 ? 'bg-blue-50 text-blue-600 border-blue-200' :
                    index === 1 ? 'bg-green-50 text-green-600 border-green-200' :
                    index === 2 ? 'bg-orange-50 text-orange-600 border-orange-200' :
                    index === 3 ? 'bg-pink-50 text-pink-600 border-pink-200' :
                    'bg-purple-50 text-purple-600 border-purple-200'
                  }`}>
                    {tech}
                  </span>
                  {index < 4 && <span className="text-gray-300">•</span>}
                </span>
              ))}
            </div>
            <p className="text-xs text-gray-400 flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-green-400 animate-pulse" />
              Data diproses secara aman & terenkripsi
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-20 z-40 bg-white/95 backdrop-blur-xl border-b border-gray-100 shadow-lg">
          <div className="px-4 py-4 space-y-2">
            {tabs.map((tab) => {
              const isDisabled = !dataLoaded && tab.id !== 'upload';
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (!isDisabled) {
                      setActiveTab(tab.id as Tab);
                      setIsMobileMenuOpen(false);
                    }
                  }}
                  disabled={isDisabled}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                    activeTab === tab.id
                      ? `bg-gradient-to-r ${tab.color} text-white shadow-lg`
                      : isDisabled
                      ? 'text-gray-300 cursor-not-allowed'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  {tab.label}
                  {activeTab === tab.id && (
                    <ChevronRight className="w-4 h-4 ml-auto" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}