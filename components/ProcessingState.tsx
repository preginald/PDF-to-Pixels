import React from 'react';
import { Loader2 } from 'lucide-react';
import { ProcessingStatus } from '../types';

interface ProcessingStateProps {
  status: ProcessingStatus;
}

const ProcessingState: React.FC<ProcessingStateProps> = ({ status }) => {
  const percentage = Math.round((status.current / status.total) * 100) || 0;

  return (
    <div className="w-full max-w-md mx-auto p-8 bg-white rounded-2xl shadow-lg border border-slate-100 text-center animate-in fade-in zoom-in duration-300">
      <div className="relative w-16 h-16 mx-auto mb-4">
        <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
        <div 
          className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"
        ></div>
        <Loader2 className="absolute inset-0 m-auto w-6 h-6 text-indigo-600 animate-pulse" />
      </div>
      
      <h3 className="text-xl font-bold text-slate-800 mb-2">Processing Document</h3>
      <p className="text-slate-500 mb-6">
        Converting page {status.current} of {status.total}...
      </p>

      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
        <div 
          className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
      <p className="text-xs text-right text-slate-400 mt-2 font-mono">{percentage}%</p>
    </div>
  );
};

export default ProcessingState;
