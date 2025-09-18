
import React, { useEffect, useRef, useState } from 'react';
import Loader from './Loader';
import ErrorMessage from './ErrorMessage';
import { CopyIcon } from './icons/CopyIcon';
import { CheckIcon } from './icons/CheckIcon';

declare global {
  interface Window {
    marked: {
      parse: (markdown: string) => string;
    };
  }
}

interface ReviewDisplayProps {
  result: string;
  isLoading: boolean;
  error: string | null;
  title: string;
  apiLatency: number | null;
  isCachedResult: boolean;
}

const ReviewDisplay: React.FC<ReviewDisplayProps> = ({ result, isLoading, error, title, apiLatency, isCachedResult }) => {
  const reviewContentRef = useRef<HTMLDivElement>(null);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (result && reviewContentRef.current && window.marked) {
      reviewContentRef.current.innerHTML = window.marked.parse(result);
    }
  }, [result]);
  
  const handleCopy = () => {
    if (result && !error) {
        navigator.clipboard.writeText(result)
            .then(() => {
                setIsCopied(true);
                setTimeout(() => setIsCopied(false), 2000);
            })
            .catch(err => console.error('Failed to copy text: ', err));
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return <Loader />;
    }
    if (error) {
      return <div className="p-6"><ErrorMessage message={error} /></div>;
    }
    if (result) {
      return <div ref={reviewContentRef} className="prose prose-invert max-w-none p-6"></div>;
    }
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 p-6">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
        <h2 className="text-xl font-semibold">Asistente de Código IA</h2>
        <p className="mt-2 max-w-md">
          Pega tu código a la izquierda, elige una acción y recibe comentarios impulsados por IA.
        </p>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-gray-800 rounded-lg border border-gray-700">
      <div className="p-3 bg-gray-900 border-b border-gray-700 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-200 capitalize">{title}</h2>
          {isCachedResult && (
            <span className="text-xs bg-gray-700 text-cyan-400 px-2 py-0.5 rounded-full">
              En caché
            </span>
          )}
          {apiLatency !== null && !isCachedResult && (
            <span className="text-xs text-gray-500">
              Respuesta en {(apiLatency / 1000).toFixed(1)}s
            </span>
          )}
        </div>
        {result && !error && !isLoading && (
           <button
             onClick={handleCopy}
             className="flex items-center gap-2 text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 px-3 py-1 rounded-md transition-colors"
           >
             {isCopied ? <CheckIcon className="w-4 h-4 text-green-400" /> : <CopyIcon className="w-4 h-4" />}
             {isCopied ? '¡Copiado!' : 'Copiar'}
           </button>
        )}
      </div>
      <div className="flex-grow overflow-y-auto">
        {renderContent()}
      </div>
    </div>
  );
};

export default ReviewDisplay;
