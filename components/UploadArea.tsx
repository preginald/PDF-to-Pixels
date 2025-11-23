import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, AlertCircle } from 'lucide-react';

interface UploadAreaProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

const UploadArea: React.FC<UploadAreaProps> = ({ onFileSelect, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isProcessing) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isProcessing) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf') {
        onFileSelect(file);
      } else {
        alert("Please select a PDF file.");
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div
      onClick={() => !isProcessing && inputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative group cursor-pointer
        rounded-2xl border-2 border-dashed transition-all duration-300 ease-in-out
        flex flex-col items-center justify-center
        h-64 sm:h-80 w-full overflow-hidden
        ${isDragging 
          ? 'border-indigo-500 bg-indigo-50 scale-[1.01] shadow-xl' 
          : 'border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50 shadow-sm hover:shadow-md'
        }
        ${isProcessing ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}
      `}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={handleChange}
        accept=".pdf"
        className="hidden"
      />

      <div className="z-10 flex flex-col items-center space-y-4 text-center px-4">
        <div className={`
          p-4 rounded-full transition-colors duration-300
          ${isDragging ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600'}
        `}>
          {isDragging ? <UploadCloud className="w-10 h-10" /> : <FileText className="w-10 h-10" />}
        </div>
        
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-slate-700 group-hover:text-indigo-700">
            {isDragging ? 'Drop PDF here' : 'Upload your PDF'}
          </h3>
          <p className="text-sm text-slate-500">
            Drag and drop or click to browse
          </p>
        </div>
        
        <div className="text-xs text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
          Max file size: 50MB
        </div>
      </div>

      {/* Decorative background elements */}
      <div className="absolute -right-10 -top-10 w-40 h-40 bg-indigo-50 rounded-full blur-3xl opacity-0 group-hover:opacity-50 transition-opacity duration-500"></div>
      <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-purple-50 rounded-full blur-3xl opacity-0 group-hover:opacity-50 transition-opacity duration-500"></div>
    </div>
  );
};

export default UploadArea;
