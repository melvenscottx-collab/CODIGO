
import React from 'react';
import { SUPPORTED_LANGUAGES, CodeAction, ACTIONS } from '../constants';
import AdvancedCodeEditor from './AdvancedCodeEditor';

interface CodeEditorProps {
  code: string;
  setCode: (code: string) => void;
  language: string;
  setLanguage: (language: string) => void;
  targetLanguage: string;
  setTargetLanguage: (language: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  activeAction: CodeAction;
  setActiveAction: (action: CodeAction) => void;
  isApiKeyConfigured: boolean;
}

const CodeEditor: React.FC<CodeEditorProps> = ({ code, setCode, language, setLanguage, targetLanguage, setTargetLanguage, onSubmit, isLoading, activeAction, setActiveAction, isApiKeyConfigured }) => {
  const submitButtonText = ACTIONS.find(a => a.id === activeAction)?.name || 'Enviar';
  const apiKeyMissingTitle = "La API_KEY de Gemini no está configurada";

  return (
    <div className="flex flex-col h-full bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
      <div className="flex items-center justify-between p-3 bg-gray-900 border-b border-gray-700">
        <label htmlFor="language-select" className="text-sm font-medium text-gray-400">
          Lenguaje:
        </label>
        <select
          id="language-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="bg-gray-700 border border-gray-600 text-white text-sm rounded-md focus:ring-cyan-500 focus:border-cyan-500 block w-48 p-2"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
      </div>
      <div className="flex-grow relative overflow-hidden">
        {/* Inyecta estilos para asegurar que CodeMirror llene su contenedor */}
        <style>
          {`
            .CodeMirror {
              height: 100%;
              font-size: 14px;
              line-height: 1.5;
            }
          `}
        </style>
        <AdvancedCodeEditor
            code={code}
            setCode={setCode}
            language={language}
        />
      </div>
      <div className="p-3 bg-gray-900 border-t border-gray-700 space-y-4">
        <div>
          <label className="text-sm font-medium text-gray-400 mb-2 block">Acción:</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-2">
            {ACTIONS.map(({ id, name }) => (
              <button
                key={id}
                onClick={() => setActiveAction(id)}
                disabled={isLoading || !isApiKeyConfigured}
                className={`px-3 py-2 text-sm font-semibold rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                  activeAction === id
                    ? 'bg-cyan-600 text-white shadow-md'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                }`}
                title={!isApiKeyConfigured ? apiKeyMissingTitle : ""}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        
        {activeAction === 'translate' && (
           <div>
             <label htmlFor="target-language-select" className="text-sm font-medium text-gray-400 mb-2 block">
               Traducir a:
             </label>
             <select
               id="target-language-select"
               value={targetLanguage}
               onChange={(e) => setTargetLanguage(e.target.value)}
               className="bg-gray-700 border border-gray-600 text-white text-sm rounded-md focus:ring-cyan-500 focus:border-cyan-500 block w-full p-2"
             >
               {SUPPORTED_LANGUAGES.filter(l => l !== language).map((lang) => (
                 <option key={lang} value={lang}>
                   {lang}
                 </option>
               ))}
             </select>
           </div>
        )}
        
        <button
          onClick={onSubmit}
          disabled={isLoading || !code.trim() || !isApiKeyConfigured}
          title={!isApiKeyConfigured ? apiKeyMissingTitle : ""}
          className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-md transition-colors duration-200 text-base"
        >
          {isLoading ? 'Procesando...' : submitButtonText}
        </button>
      </div>
    </div>
  );
};

export default CodeEditor;
