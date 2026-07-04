import React, { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import './ui.css';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastProps {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsClosing(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isClosing) {
      const timer = setTimeout(() => {
        onDismiss(toast.id);
      }, 300); // match animation duration
      return () => clearTimeout(timer);
    }
  }, [isClosing, onDismiss, toast.id]);

  return (
    <div className={`toast ${toast.type} ${isClosing ? 'closing' : ''}`}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {toast.type === 'success' && <CheckCircle size={20} color="var(--success-color)" />}
        {toast.type === 'error' && <AlertCircle size={20} color="var(--danger-color)" />}
        {toast.type === 'info' && <Info size={20} color="var(--primary-accent)" />}
        <span>{toast.message}</span>
      </div>
      <button className="toast-close" onClick={() => setIsClosing(true)}>
        <X size={16} />
      </button>
    </div>
  );
};

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  
  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
};
