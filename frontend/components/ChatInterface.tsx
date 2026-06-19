'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Loader2, 
  MessageSquare, 
  Trash2, 
  Bot, 
  Sparkles, 
  Zap, 
  Clock, 
  ChevronRight, 
  Activity, 
  Lightbulb, 
  TrendingUp,
  Mic,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  ArrowDown,
  Menu,
  X,
  Search,
  Filter,
  BarChart3,
  Users,
  ShoppingBag,
  DollarSign,
  AlertCircle
} from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  id?: string;
  isTyping?: boolean;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, 'like' | 'dislike' | null>>({});
  const [showScrollButton, setShowScrollButton] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? '';

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  // Check scroll position for scroll button
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
      setShowScrollButton(!isNearBottom);
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSend = async (customMessage?: string) => {
    const msg = customMessage || input;
    if (!msg.trim() || loading) return;

    const userMessage: Message = { 
      role: 'user', 
      content: msg, 
      timestamp: new Date(),
      id: `user-${Date.now()}`
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setIsTyping(true);

    const history = messages.map(m => ({ role: m.role, content: m.content }));
    const isAskWhy = /^(mengapa|kenapa|why)/i.test(msg.trim());

    try {
      const endpoint = isAskWhy ? 'api/ask-why' : 'api/chat';
      const url = isAskWhy 
        ? `${apiUrl}/${endpoint}?question=${encodeURIComponent(msg.trim())}`
        : `${apiUrl}/${endpoint}`;
      
      const sessionId = typeof window !== 'undefined' ? localStorage.getItem('bi-session-id') : null;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(sessionId ? { 'session-id': sessionId } : {})
        },
        body: JSON.stringify({ message: msg, history })
      });

      if (!res.ok) throw new Error('Network error');

      const data = await res.json();
      const responseContent = data.response || data.explanation || 'No response';

      // Simulate typing effect
      setIsTyping(true);
      await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 500));

      const assistantMessage: Message = {
        role: 'assistant',
        content: responseContent,
        timestamp: new Date(),
        id: `assistant-${Date.now()}`
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ Error: ${error instanceof Error ? error.message : 'Backend tidak tersedia'}`,
        timestamp: new Date(),
        id: `error-${Date.now()}`
      }]);
    } finally {
      setLoading(false);
      setIsTyping(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    if (messages.length > 0 && confirm('Hapus semua pesan?')) {
      setMessages([]);
      setFeedback({});
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = diff / (1000 * 60 * 60);
    
    if (hours < 1) return 'Baru saja';
    if (hours < 24) return `${Math.floor(hours)} jam yang lalu`;
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  };

  const handleCopy = async (content: string, id: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleFeedback = (id: string, type: 'like' | 'dislike') => {
    setFeedback(prev => ({
      ...prev,
      [id]: prev[id] === type ? null : type
    }));
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const quickQuestions = [
    { icon: '📊', text: 'Total omzet bulan ini?' },
    { icon: '🏆', text: 'Produk paling laris?' },
    { icon: '📈', text: 'Kondisi bisnis saya?' },
    { icon: '📍', text: 'Cabang performa terbaik?' },
    { icon: '📉', text: 'Trend penjualan?' },
    { icon: '💡', text: 'Mengapa omzet turun?' },
    { icon: '🎯', text: 'Peluang bisnis?' },
    { icon: '⚠️', text: 'Risiko yang diwaspadai?' },
    { icon: '🔮', text: 'Jika harga naik 10%?' },
  ];

  const suggestedActions = [
    { icon: Activity, label: 'Ask Why', action: "Mengapa omzet turun?", color: 'from-blue-500 to-cyan-500' },
    { icon: TrendingUp, label: 'What If', action: "Bagaimana jika harga naik 10%?", color: 'from-purple-500 to-pink-500' },
    { icon: Lightbulb, label: 'Opportunities', action: "Apa peluang bisnis?", color: 'from-emerald-500 to-teal-500' },
    { icon: BarChart3, label: 'Analytics', action: "Analisis performa bisnis", color: 'from-orange-500 to-amber-500' },
  ];

  // Animation variants
  const messageVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { 
        duration: 0.3,
        ease: [0.22, 1, 0.36, 1] as const
      }
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  return (
    <motion.div 
      ref={chatContainerRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col h-[calc(100vh-200px)] bg-white rounded-2xl shadow-xl border border-gray-200/50 overflow-hidden"
    >
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 px-6 py-4 flex justify-between items-center flex-shrink-0"
      >
        <div className="flex items-center gap-3">
          <motion.div 
            whileHover={{ rotate: [0, -10, 10, 0] }}
            className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg"
          >
            <Bot className="w-5 h-5 text-white" />
          </motion.div>
          <div>
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              AI Business Assistant
              <motion.span
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, 10, -10, 0]
                }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              >
                <Sparkles className="w-4 h-4 text-yellow-400" />
              </motion.span>
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <motion.span 
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-1.5 h-1.5 bg-green-500 rounded-full"
              />
              <span className="text-xs text-gray-500">Groq AI • Ready</span>
              <span className="w-px h-3 bg-gray-300" />
              <span className="text-xs text-gray-400">{messages.length} messages</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={clearChat}
              className="text-gray-400 hover:text-red-500 px-3 py-2 rounded-xl text-sm flex items-center gap-2 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">Clear</span>
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Messages Container */}
      <div 
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto px-6 py-5 space-y-4 bg-gradient-to-b from-gray-50/30 via-white to-white/30"
      >
        {messages.length === 0 ? (
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="flex flex-col items-center justify-center h-full text-center py-8"
          >
            <motion.div 
              animate={{ 
                scale: [1, 1.05, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ duration: 3, repeat: Infinity }}
              className="w-24 h-24 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-3xl flex items-center justify-center shadow-inner mb-6"
            >
              <MessageSquare className="w-12 h-12 text-blue-500" strokeWidth={1.5} />
            </motion.div>
            <motion.h3 
              variants={messageVariants}
              className="text-2xl font-bold text-gray-800 mb-2"
            >
              Start Business Analysis
            </motion.h3>
            <motion.p 
              variants={messageVariants}
              className="text-sm text-gray-500 mb-8 max-w-md"
            >
              Ask anything about your business data. AI provides insights instantly.
            </motion.p>
            <motion.div 
              variants={messageVariants}
              className="flex flex-wrap justify-center gap-2 max-w-2xl"
            >
              {quickQuestions.map((q, i) => (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSend(q.text)}
                  className="text-sm bg-white hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 text-gray-600 hover:text-blue-600 border border-gray-200 hover:border-blue-200 px-4 py-2.5 rounded-xl transition-all shadow-sm hover:shadow-md flex items-center gap-2 group"
                >
                  <span>{q.icon}</span>
                  <span className="truncate max-w-[150px]">{q.text}</span>
                  <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.button>
              ))}
            </motion.div>
          </motion.div>
        ) : (
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            className="space-y-4"
          >
            {messages.map((message, index) => (
              <motion.div
                key={message.id || index}
                variants={messageVariants}
                className={`flex items-start gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                {/* Avatar */}
                {message.role === 'assistant' && (
                  <motion.div 
                    whileHover={{ rotate: [0, -5, 5, 0] }}
                    className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg mt-1 flex-shrink-0"
                  >
                    <Bot className="w-5 h-5 text-white" />
                  </motion.div>
                )}
                
                {/* Message Content */}
                <div className={`max-w-[85%] ${message.role === 'user' ? 'flex flex-col items-end' : ''}`}>
                  <div className={`p-4 rounded-2xl ${
                    message.role === 'user' 
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-none shadow-lg' 
                      : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm hover:shadow-md transition-shadow'
                  }`}>
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">
                      {message.content}
                    </p>
                    <div className={`flex items-center justify-between mt-2 ${message.role === 'user' ? 'text-blue-100' : 'text-gray-400'}`}>
                      <span className="text-[10px]">
                        {formatTime(message.timestamp)}
                      </span>
                      <span className="text-[10px]">
                        {formatDate(message.timestamp)}
                      </span>
                    </div>
                  </div>
                  
                  {/* Actions for assistant messages */}
                  {message.role === 'assistant' && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="flex items-center gap-1 mt-2 ml-1"
                    >
                      <button
                        onClick={() => handleCopy(message.content, message.id || '')}
                        className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                        title="Copy"
                      >
                        {copiedId === message.id ? (
                          <Check className="w-3.5 h-3.5 text-green-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() => handleFeedback(message.id || '', 'like')}
                        className={`p-1.5 rounded-lg transition-colors ${
                          feedback[message.id || ''] === 'like'
                            ? 'text-green-600 bg-green-50'
                            : 'text-gray-400 hover:text-green-600 hover:bg-green-50'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleFeedback(message.id || '', 'dislike')}
                        className={`p-1.5 rounded-lg transition-colors ${
                          feedback[message.id || ''] === 'dislike'
                            ? 'text-red-600 bg-red-50'
                            : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                        }`}
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Typing Indicator */}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-gray-200 shadow-sm"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              </div>
              <div>
                <p className="text-sm text-gray-500">AI is thinking...</p>
                <div className="flex gap-1.5 mt-1.5">
                  <motion.span 
                    className="w-2 h-2 bg-blue-400 rounded-full"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                  />
                  <motion.span 
                    className="w-2 h-2 bg-blue-500 rounded-full"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                  />
                  <motion.span 
                    className="w-2 h-2 bg-blue-600 rounded-full"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* Scroll to Bottom Button */}
      <AnimatePresence>
        {showScrollButton && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={scrollToBottom}
            className="absolute bottom-32 right-8 z-10 p-3 bg-white rounded-full shadow-lg border border-gray-200 hover:shadow-xl transition-shadow"
          >
            <ArrowDown className="w-4 h-4 text-gray-600" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Input Area */}
      <div className="bg-white/80 backdrop-blur-sm border-t border-gray-200/50 px-6 py-4 flex-shrink-0">
        {/* Suggested Actions */}
        {messages.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 mb-3 overflow-x-auto pb-1 scrollbar-hide"
          >
            {suggestedActions.map((action, index) => (
              <motion.button
                key={index}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSend(action.action)}
                className={`flex items-center gap-1.5 text-xs px-3 py-1.5 bg-gradient-to-r ${action.color} text-white rounded-lg shadow-sm hover:shadow-md transition whitespace-nowrap`}
              >
                <action.icon className="w-3 h-3" />
                {action.label}
              </motion.button>
            ))}
          </motion.div>
        )}

        <div className="flex gap-3 items-end">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask anything..."
              rows={1}
              className="w-full px-5 py-3.5 bg-gray-50/80 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white text-sm resize-none transition-all"
              disabled={loading}
              style={{ minHeight: '52px', maxHeight: '120px' }}
            />
            <motion.div 
              animate={{ 
                opacity: input.trim() ? 1 : 0,
                scale: input.trim() ? 1 : 0.8
              }}
              className="absolute bottom-2 right-2 text-xs text-gray-400"
            >
              {input.length > 0 && `${input.length} chars`}
            </motion.div>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-5 py-3.5 rounded-2xl transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-blue-200/50 flex-shrink-0"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span className="font-medium hidden sm:inline">Send</span>
          </motion.button>
        </div>
        
        <div className="flex items-center justify-center gap-4 mt-3">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Zap className="w-3 h-3 text-yellow-500" />
            <span>Groq AI</span>
          </div>
          <span className="w-px h-3 bg-gray-300" />
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <motion.span 
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1.5 h-1.5 bg-green-400 rounded-full"
            />
            <span>Online</span>
          </div>
          <span className="w-px h-3 bg-gray-300" />
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Clock className="w-3 h-3" />
            <span>Real-time</span>
          </div>
          {messages.length > 0 && (
            <>
              <span className="w-px h-3 bg-gray-300" />
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <MessageSquare className="w-3 h-3" />
                <span>{messages.length} messages</span>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}