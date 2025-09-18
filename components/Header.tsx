
import React, { useState } from 'react';
import { CodeIcon } from './icons/CodeIcon';
import { WifiIcon } from './icons/WifiIcon';
import { WifiOffIcon } from './icons/WifiOffIcon';
import { HelpIcon } from './icons/HelpIcon';

interface HeaderProps {
    onTestConnection: () => Promise<void>;
    isApiKeyConfigured: boolean;
    onHelpClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onTestConnection, isApiKeyConfigured, onHelpClick }) => {
    const [isTesting, setIsTesting] = useState(false);

    const handleTestClick = async () => {
        setIsTesting(true);
        await onTestConnection();
        setIsTesting(false);
    };

    return (
        <header className="bg-gray-800/50 backdrop-blur-sm p-4 border-b border-gray-700 sticky top-0 z-10">
            <div className="container mx-auto flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <CodeIcon className="w-8 h-8 text-cyan-400" />
                    <h1 className="text-2xl font-bold text-gray-100 tracking-tight">
                    Revisor de Código Gemini
                    </h1>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={onHelpClick}
                        title="Ayuda sobre la configuración de la API Key"
                        className="p-2 text-sm font-semibold rounded-md transition-colors duration-200 bg-gray-700 hover:bg-gray-600 text-gray-300"
                    >
                        <HelpIcon className="w-5 h-5" />
                    </button>
                    <button
                        onClick={handleTestClick}
                        disabled={!isApiKeyConfigured || isTesting}
                        title={!isApiKeyConfigured ? "La API_KEY de Gemini no está configurada" : "Probar conexión a la API de Gemini"}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed bg-gray-700 hover:bg-gray-600 text-gray-300"
                    >
                        {isTesting ? (
                             <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                             </svg>
                        ) : (
                            isApiKeyConfigured ? <WifiIcon className="w-5 h-5" /> : <WifiOffIcon className="w-5 h-5" />
                        )}
                        {isTesting ? 'Probando...' : 'Probar Conexión'}
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;