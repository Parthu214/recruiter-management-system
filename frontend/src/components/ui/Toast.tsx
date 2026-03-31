'use client';

import { useEffect } from 'react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  message: string;
  type?: ToastType;
  onClose: () => void;
  duration?: number;
}

export default function Toast({ message, type = 'info', onClose, duration = 4000 }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [onClose, duration]);

  const styles = {
    success: 'bg-gradient-to-r from-green-500 to-emerald-600 shadow-lg shadow-green-500/50',
    error: 'bg-gradient-to-r from-red-500 to-rose-600 shadow-lg shadow-red-500/50',
    info: 'bg-gradient-to-r from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/50',
  };

  const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️',
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-fade-in">
      <div className={`${styles[type]} text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 min-w-[300px] max-w-md`}>
        <span className="text-xl">{icons[type]}</span>
        <span className="flex-1 font-medium">{message}</span>
        <button 
          onClick={onClose} 
          className="hover:bg-white/20 rounded-lg p-1 transition-colors text-xl leading-none"
        >
          ×
        </button>
      </div>
    </div>
  );
}
