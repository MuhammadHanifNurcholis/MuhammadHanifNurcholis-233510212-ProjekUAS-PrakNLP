'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, 
  FileSpreadsheet, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Loader2, 
  Target, 
  Sparkles, 
  Database, 
  Zap,
  BarChart3,
  TrendingUp,
  Clock,
  FileCheck,
  AlertCircle,
  CloudUpload,
  FileUp,
  CircleCheck,
  CircleX,
  Info
} from 'lucide-react';

interface FileUploadProps {
  onUploadSuccess: (filename: string, kpis?: any, sessionId?: string) => void;
}

export default function FileUpload({ onUploadSuccess }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ success: boolean; message: string; details?: string; fileName?: string } | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: string; type: string } | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? '';
  const sessionId = typeof window !== 'undefined' ? localStorage.getItem('bi-session-id') : null;

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setFileInfo({
      name: file.name,
      size: formatFileSize(file.size),
      type: file.type || file.name.split('.').pop()?.toUpperCase() || 'Unknown'
    });

    setUploading(true);
    setUploadStatus(null);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', file);

    // Simulate progress dengan lebih natural
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return 95;
        }
        const increment = Math.random() * 8 + 2;
        return Math.min(prev + increment, 95);
      });
    }, 150);

    try {
      const uploadSessionId = sessionId || crypto.randomUUID();
      localStorage.setItem('bi-session-id', uploadSessionId);

      const response = await fetch(`${apiUrl}/api/upload`, {
        method: 'POST',
        headers: { 'session-id': uploadSessionId },
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Terjadi kesalahan pada server' }));
        throw new Error(errorData.detail || `HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setUploadStatus({
          success: true,
          message: `✨ ${file.name} berhasil diupload!`,
          details: `${data.rows.toLocaleString()} baris data • ${data.columns.length} kolom • ${data.columns.slice(0, 3).join(', ')}${data.columns.length > 3 ? ` +${data.columns.length - 3} lainnya` : ''}`,
          fileName: file.name
        });
        onUploadSuccess(file.name, data.kpis, uploadSessionId);
      } else {
        throw new Error(data.detail || 'Gagal upload file');
      }
    } catch (error) {
      setUploadStatus({
        success: false,
        message: '⚠️ Upload gagal',
        details: error instanceof Error ? error.message : 'Gagal terhubung ke server. Pastikan backend berjalan.',
      });
    } finally {
      setUploading(false);
      setTimeout(() => {
        setUploadProgress(0);
      }, 1000);
    }
  }, [onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024, // 50MB
  });

  const resetUpload = () => {
    setUploadStatus(null);
    setFileInfo(null);
    setUploadProgress(0);
  };

  return (
    <div className="space-y-6">
      {/* Main Upload Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div
          {...getRootProps()}
          className={`relative overflow-hidden group rounded-3xl transition-all duration-500 ${
            isDragActive 
              ? 'ring-4 ring-blue-400 ring-offset-4 ring-offset-blue-50 scale-[1.01] shadow-2xl' 
              : 'hover:shadow-xl hover:scale-[1.005]'
          } ${
            uploading ? 'opacity-70 cursor-wait' : 'cursor-pointer'
          } ${isDragReject ? 'ring-4 ring-red-400 ring-offset-4 ring-offset-red-50' : ''}`}
        >
          {/* Animated Gradient Background */}
          <div className={`absolute inset-0 bg-gradient-to-br ${
            isDragActive 
              ? 'from-blue-100 via-indigo-100 to-purple-100 animate-gradient' 
              : isDragReject
              ? 'from-red-100 via-rose-100 to-pink-100'
              : 'from-gray-50 via-white to-gray-50 group-hover:from-blue-50 group-hover:via-indigo-50 group-hover:to-purple-50'
          } transition-all duration-700`}>
            {/* Floating Particles */}
            <div className="absolute inset-0 overflow-hidden">
              <motion.div 
                animate={{ 
                  x: [0, 100, 0],
                  y: [0, -50, 0]
                }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute -top-20 -right-20 w-64 h-64 bg-blue-300/20 rounded-full blur-3xl"
              />
              <motion.div 
                animate={{ 
                  x: [0, -100, 0],
                  y: [0, 50, 0]
                }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="absolute -bottom-20 -left-20 w-64 h-64 bg-purple-300/20 rounded-full blur-3xl"
              />
            </div>
          </div>

          <div className="relative z-10 p-12 text-center border-2 border-dashed rounded-3xl transition-all duration-500 bg-white/60 backdrop-blur-sm">
            <input {...getInputProps()} disabled={uploading} />
            
            <AnimatePresence mode="wait">
              {uploading ? (
                <motion.div
                  key="uploading"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="space-y-6 py-8"
                >
                  {/* Animated Upload Progress */}
                  <div className="relative w-24 h-24 mx-auto">
                    <div className="absolute inset-0 rounded-full border-4 border-blue-100"></div>
                    <svg className="absolute inset-0 w-full h-full -rotate-90">
                      <circle
                        cx="48"
                        cy="48"
                        r="42"
                        fill="none"
                        stroke="#e5e7eb"
                        strokeWidth="4"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r="42"
                        fill="none"
                        stroke="url(#progressGradient)"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 42}`}
                        strokeDashoffset={`${2 * Math.PI * 42 * (1 - uploadProgress / 100)}`}
                        className="transition-all duration-300"
                      />
                    </svg>
                    <defs>
                      <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="50%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#ec4899" />
                      </linearGradient>
                    </defs>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xl font-bold text-blue-600">
                        {Math.round(Math.min(uploadProgress, 100))}%
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-lg font-semibold text-gray-800">Mengupload file...</p>
                    {fileInfo && (
                      <p className="text-sm text-gray-500">
                        {fileInfo.name} • {fileInfo.size}
                      </p>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="upload"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  {/* Animated Icon */}
                  <div className="relative w-24 h-24 mx-auto mb-6">
                    <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-400 to-purple-500 opacity-10 transition-all duration-500 ${
                      isDragActive ? 'scale-110' : 'group-hover:scale-110'
                    }`}></div>
                    <div className="relative flex items-center justify-center w-full h-full">
                      {isDragReject ? (
                        <XCircle className="w-12 h-12 text-red-500 animate-shake" />
                      ) : isDragActive ? (
                        <CloudUpload className="w-12 h-12 text-blue-500 scale-110 animate-bounce" />
                      ) : (
                        <FileUp className={`w-12 h-12 text-gray-600 transition-all duration-500 ${
                          isDragActive ? 'text-blue-500 scale-110' : 'group-hover:text-blue-500 group-hover:scale-110'
                        }`} />
                      )}
                    </div>
                    {isDragActive && !isDragReject && (
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-2 -right-2"
                      >
                        <Sparkles className="w-8 h-8 text-yellow-400 animate-pulse" />
                      </motion.div>
                    )}
                  </div>

                  <h3 className="text-2xl font-bold text-gray-800 mb-2">
                    {isDragReject ? '❌ Format file tidak didukung' : 
                     isDragActive ? '✨ Lepaskan file di sini' : 
                     'Upload File Data'}
                  </h3>
                  <p className="text-gray-500 mb-6">
                    {isDragReject ? 'Hanya CSV, XLSX, dan XLS yang diperbolehkan' :
                     isDragActive ? 'File siap diproses!' : 
                     'Seret & lepas file atau klik untuk memilih'}
                  </p>

                  {/* File Format Badges */}
                  <div className="flex justify-center gap-3 mb-6 flex-wrap">
                    <motion.span 
                      whileHover={{ scale: 1.05 }}
                      className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-emerald-100 to-emerald-200 text-emerald-700 text-sm font-medium shadow-sm"
                    >
                      <FileSpreadsheet className="w-4 h-4 mr-2" /> CSV
                    </motion.span>
                    <motion.span 
                      whileHover={{ scale: 1.05 }}
                      className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-indigo-100 to-indigo-200 text-indigo-700 text-sm font-medium shadow-sm"
                    >
                      <FileText className="w-4 h-4 mr-2" /> XLSX
                    </motion.span>
                    <motion.span 
                      whileHover={{ scale: 1.05 }}
                      className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-purple-200 text-purple-700 text-sm font-medium shadow-sm"
                    >
                      <FileText className="w-4 h-4 mr-2" /> XLS
                    </motion.span>
                  </div>

                  <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                      Max 50MB
                    </span>
                    <span className="w-px h-4 bg-gray-300"></span>
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-green-400" />
                      Aman & Terenkripsi
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Upload Status */}
      <AnimatePresence>
        {uploadStatus && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`relative overflow-hidden rounded-2xl p-6 ${
              uploadStatus.success 
                ? 'bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 shadow-lg shadow-green-100/50' 
                : 'bg-gradient-to-br from-red-50 to-rose-50 border border-red-200 shadow-lg shadow-red-100/50'
            }`}
          >
            {/* Status Icon & Animation */}
            <div className="flex items-start gap-4">
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className={`mt-1 flex-shrink-0 p-2.5 rounded-xl ${
                  uploadStatus.success 
                    ? 'bg-green-100 text-green-600' 
                    : 'bg-red-100 text-red-600'
                }`}
              >
                {uploadStatus.success ? (
                  <CircleCheck className="w-6 h-6" />
                ) : (
                  <CircleX className="w-6 h-6" />
                )}
              </motion.div>
              <div className="flex-1">
                <h4 className={`font-semibold text-lg ${
                  uploadStatus.success ? 'text-green-800' : 'text-red-800'
                }`}>
                  {uploadStatus.message}
                </h4>
                {uploadStatus.details && (
                  <p className={`text-sm mt-1 ${
                    uploadStatus.success ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {uploadStatus.details}
                  </p>
                )}
                {uploadStatus.success && uploadStatus.fileName && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-green-600">
                    <FileCheck className="w-4 h-4" />
                    <span>File siap untuk dianalisis</span>
                  </div>
                )}
              </div>
              <button
                onClick={resetUpload}
                className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Success Animation Line */}
            {uploadStatus.success && (
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.5 }}
                className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-green-400 to-emerald-400"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tips & Features Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {/* Tip Card 1 */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.01 }}
          className="group bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-50 rounded-2xl p-5 border border-blue-100 hover:shadow-lg transition-all duration-300"
        >
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-blue-100 text-blue-600 group-hover:scale-110 transition-transform">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-blue-900 text-sm">Struktur Data</h4>
              <p className="text-xs text-blue-700 mt-1 leading-relaxed">Pastikan kolom memiliki header yang jelas dan konsisten</p>
            </div>
          </div>
        </motion.div>

        {/* Tip Card 2 */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.01 }}
          className="group bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 rounded-2xl p-5 border border-purple-100 hover:shadow-lg transition-all duration-300"
        >
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-purple-100 text-purple-600 group-hover:scale-110 transition-transform">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-purple-900 text-sm">Format Tanggal</h4>
              <p className="text-xs text-purple-700 mt-1 leading-relaxed">Gunakan format YYYY-MM-DD untuk konsistensi data</p>
            </div>
          </div>
        </motion.div>

        {/* Tip Card 3 */}
        <motion.div 
          whileHover={{ y: -4, scale: 1.01 }}
          className="group bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-50 rounded-2xl p-5 border border-emerald-100 hover:shadow-lg transition-all duration-300"
        >
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-600 group-hover:scale-110 transition-transform">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-emerald-900 text-sm">Validasi Data</h4>
              <p className="text-xs text-emerald-700 mt-1 leading-relaxed">Hindari sel kosong atau nilai yang tidak valid</p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

// Calendar icon component
function Calendar(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  );
}