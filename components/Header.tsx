import React from 'react';
import { FileImage, Sparkles } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <FileImage className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">PDF to Pixels</h1>
            <p className="text-xs text-slate-500 font-medium hidden sm:block">Secure Client-Side Conversion</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-sm text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100">
          <Sparkles className="w-4 h-4" />
          <span className="font-semibold">Gemini AI Enabled</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
