import React, { useEffect } from 'react';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000); // Auto-dismiss after 5 seconds

    return () => {
      clearTimeout(timer);
    };
  }, [onClose]);

  const baseClasses = 'fixed top-6 right-6 p-4 rounded-lg shadow-lg text-white max-w-sm z-50 transition-transform transform-gpu animate-slide-in';
  const typeClasses = {
    success: 'bg-green-600/90 border border-green-500',
    error: 'bg-red-600/90 border border-red-500',
  };

  return (
    <div className={`${baseClasses} ${typeClasses[type]}`} role="alert">
      <div className="flex items-start">
        <span className="flex-grow font-semibold">{message}</span>
        <button onClick={onClose} className="ml-4 -mt-1 -mr-1 p-1 rounded-full hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
        </button>
      </div>
    </div>
  );
};

export default Toast;
