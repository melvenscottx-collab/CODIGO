
import React from 'react';
import { CodeIcon } from './icons/CodeIcon';

const Header: React.FC = () => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm p-4 border-b border-gray-700 sticky top-0 z-10">
      <div className="container mx-auto flex items-center gap-3">
        <CodeIcon className="w-8 h-8 text-cyan-400" />
        <h1 className="text-2xl font-bold text-gray-100 tracking-tight">
          Revisor de Código Gemini
        </h1>
      </div>
    </header>
  );
};

export default Header;