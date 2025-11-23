import React from 'react';
import { Download, Sparkles, Loader2, Eye } from 'lucide-react';
import { ProcessedPage } from '../types';

interface ResultCardProps {
  page: ProcessedPage;
  onAnalyze: (pageNumber: number) => void;
  onDownload: (page: ProcessedPage) => void;
  onPreview: (page: ProcessedPage) => void;
}

const ResultCard: React.FC<ResultCardProps> = ({ page, onAnalyze, onDownload, onPreview }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col h-full group">
      {/* Image Header / Preview Area */}
      <div 
        className="relative bg-slate-100 aspect-[3/4] overflow-hidden cursor-pointer border-b border-slate-100"
        onClick={() => onPreview(page)}
      >
        <img 
          src={page.dataUrl} 
          alt={`Page ${page.pageNumber}`}
          className="w-full h-full object-contain p-2 transition-transform duration-500 group-hover:scale-105"
        />
        
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
           <div className="bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-lg">
             <Eye className="w-5 h-5 text-slate-700" />
           </div>
        </div>

        <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md text-white text-xs font-semibold px-2 py-1 rounded">
          Page {page.pageNumber}
        </div>
      </div>

      {/* Content Body */}
      <div className="p-4 flex flex-col flex-grow">
        <div className="flex-grow mb-4">
          {page.aiDescription ? (
            <div className="text-sm text-slate-700 bg-indigo-50 border border-indigo-100 p-3 rounded-lg animate-in fade-in">
              <div className="flex items-center space-x-2 mb-1">
                <Sparkles className="w-3 h-3 text-indigo-600" />
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">AI Summary</span>
              </div>
              {page.aiDescription}
            </div>
          ) : (
             <div className="h-full flex items-center justify-center min-h-[60px] border border-dashed border-slate-200 rounded-lg bg-slate-50">
               <span className="text-xs text-slate-400 text-center px-4">
                 AI analysis not generated yet
               </span>
             </div>
          )}
        </div>

        {/* Actions Footer */}
        <div className="flex items-center space-x-2 pt-3 border-t border-slate-100">
          <button
            onClick={() => onDownload(page)}
            className="flex-1 flex items-center justify-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Save</span>
          </button>
          
          <button
            onClick={() => onAnalyze(page.pageNumber)}
            disabled={page.isAnalyzing || !!page.aiDescription}
            className={`
              flex-1 flex items-center justify-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors border
              ${page.aiDescription 
                ? 'bg-green-50 border-green-200 text-green-700 cursor-default' 
                : 'bg-white border-indigo-200 text-indigo-600 hover:bg-indigo-50'
              }
              ${page.isAnalyzing ? 'opacity-70 cursor-wait' : ''}
            `}
          >
            {page.isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Thinking...</span>
              </>
            ) : page.aiDescription ? (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Analyzed</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Analyze</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
