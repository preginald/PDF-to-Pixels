import React, { useState, useCallback, useEffect } from 'react';
import JSZip from 'jszip';
import { Archive, RotateCcw, X, Image as ImageIcon, Sparkles } from 'lucide-react';
import Header from './components/Header';
import UploadArea from './components/UploadArea';
import ProcessingState from './components/ProcessingState';
import ResultCard from './components/ResultCard';
import { convertPdfToImages } from './utils/pdfUtils';
import { analyzePageContent } from './services/geminiService';
import { ProcessedPage, ProcessingStatus } from './types';

// Utility to save files without external dependencies
const saveAs = (content: Blob | string, filename: string) => {
  const link = document.createElement('a');
  let url = '';

  if (content instanceof Blob) {
    url = URL.createObjectURL(content);
  } else {
    url = content;
  }

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  if (content instanceof Blob) {
    URL.revokeObjectURL(url);
  }
};

function App() {
  const [pages, setPages] = useState<ProcessedPage[]>([]);
  const [status, setStatus] = useState<ProcessingStatus>({
    isProcessing: false,
    currentStep: 'idle',
    progress: 0,
    total: 0,
    current: 0
  });
  const [previewImage, setPreviewImage] = useState<ProcessedPage | null>(null);

  // Prevent accidental closes during processing
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (status.isProcessing) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [status.isProcessing]);

  const handleFileSelect = async (file: File) => {
    setStatus({
      isProcessing: true,
      currentStep: 'converting',
      progress: 0,
      total: 0,
      current: 0
    });
    setPages([]);

    try {
      const results = await convertPdfToImages(file, (current, total) => {
        setStatus(prev => ({
          ...prev,
          current,
          total,
          progress: (current / total) * 100
        }));
      });

      setPages(results);
    } catch (error) {
      console.error("Conversion failed", error);
      alert("Failed to convert PDF. Please make sure the file is valid and not password protected.");
    } finally {
      setStatus(prev => ({ ...prev, isProcessing: false, currentStep: 'complete' }));
    }
  };

  const handleDownloadAll = async () => {
    if (pages.length === 0) return;

    if (pages.length === 1) {
      saveAs(pages[0].dataUrl, `page-1.png`);
      return;
    }

    const zip = new JSZip();
    pages.forEach((page) => {
      // Remove header data:image/png;base64,
      const imgData = page.dataUrl.split(',')[1];
      zip.file(`page-${page.pageNumber}.png`, imgData, { base64: true });
      
      if (page.aiDescription) {
          zip.file(`page-${page.pageNumber}-description.txt`, page.aiDescription);
      }
    });

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'pdf-images.zip');
  };

  const handleDownloadSingle = (page: ProcessedPage) => {
    saveAs(page.dataUrl, `page-${page.pageNumber}.png`);
  };

  const handleAnalyzePage = useCallback(async (pageNumber: number) => {
    setPages(currentPages => 
      currentPages.map(p => p.pageNumber === pageNumber ? { ...p, isAnalyzing: true } : p)
    );

    const page = pages.find(p => p.pageNumber === pageNumber);
    if (!page) return;

    const description = await analyzePageContent(page.dataUrl);

    setPages(currentPages => 
      currentPages.map(p => 
        p.pageNumber === pageNumber 
          ? { ...p, isAnalyzing: false, aiDescription: description } 
          : p
      )
    );
  }, [pages]);

  const handleAnalyzeAll = async () => {
    // Analyze pages sequentially to avoid hitting rate limits too hard, 
    // or parallel with a limit. For simplicity, let's map all promises but the UI handles loading.
    // In production, you might want a queue.
    const pendingPages = pages.filter(p => !p.aiDescription && !p.isAnalyzing);
    
    // Trigger loading state immediately
    setPages(current => current.map(p => pendingPages.some(pending => pending.pageNumber === p.pageNumber) ? {...p, isAnalyzing: true} : p));

    // Execute requests (Process in chunks of 3 to be safe with rate limits)
    const chunkSize = 3;
    for (let i = 0; i < pendingPages.length; i += chunkSize) {
        const chunk = pendingPages.slice(i, i + chunkSize);
        await Promise.all(chunk.map(async (p) => {
            const desc = await analyzePageContent(p.dataUrl);
            setPages(current => current.map(curr => curr.pageNumber === p.pageNumber ? {...curr, isAnalyzing: false, aiDescription: desc} : curr));
        }));
    }
  };

  const resetApp = () => {
    setPages([]);
    setStatus({
      isProcessing: false,
      currentStep: 'idle',
      progress: 0,
      total: 0,
      current: 0
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* State: Processing */}
        {status.isProcessing && (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <ProcessingState status={status} />
          </div>
        )}

        {/* State: Idle (Upload) */}
        {!status.isProcessing && pages.length === 0 && (
          <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-4 max-w-2xl">
              <h2 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">
                Convert PDF pages to <span className="text-indigo-600">Images</span>
              </h2>
              <p className="text-lg text-slate-600 max-w-xl mx-auto leading-relaxed">
                A secure, client-side tool to extract high-quality images from your PDF documents. 
                Optionally analyze content with AI.
              </p>
            </div>
            
            <div className="w-full max-w-xl">
              <UploadArea onFileSelect={handleFileSelect} isProcessing={status.isProcessing} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center text-sm text-slate-500 mt-8 w-full max-w-3xl">
               <div className="p-4 rounded-xl bg-white border border-slate-100 shadow-sm">
                 <div className="font-semibold text-slate-900 mb-1">100% Client-Side</div>
                 Files never leave your device for conversion.
               </div>
               <div className="p-4 rounded-xl bg-white border border-slate-100 shadow-sm">
                 <div className="font-semibold text-slate-900 mb-1">High Quality</div>
                 Rendered at 2x scale for crisp details.
               </div>
               <div className="p-4 rounded-xl bg-white border border-slate-100 shadow-sm">
                 <div className="font-semibold text-slate-900 mb-1">AI Powered</div>
                 Describe page contents with one click.
               </div>
            </div>
          </div>
        )}

        {/* State: Results */}
        {!status.isProcessing && pages.length > 0 && (
          <div className="animate-in fade-in duration-500 space-y-8 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-200 sticky top-20 z-40">
              <div className="flex items-center space-x-3">
                 <button 
                  onClick={resetApp}
                  className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
                  title="Start Over"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Conversion Complete</h2>
                  <p className="text-sm text-slate-500">{pages.length} images generated</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                 <button 
                  onClick={handleAnalyzeAll}
                  className="inline-flex items-center px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 font-medium transition-colors text-sm"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Analyze All
                </button>
                <button 
                  onClick={handleDownloadAll}
                  className="inline-flex items-center px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 shadow-md hover:shadow-lg transition-all text-sm font-medium"
                >
                  <Archive className="w-4 h-4 mr-2" />
                  Download ZIP
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {pages.map((page) => (
                <ResultCard
                  key={page.pageNumber}
                  page={page}
                  onAnalyze={handleAnalyzePage}
                  onDownload={handleDownloadSingle}
                  onPreview={setPreviewImage}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Image Preview Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-5xl max-h-[90vh] w-full bg-transparent flex flex-col items-center">
             <button 
              onClick={() => setPreviewImage(null)}
              className="absolute -top-12 right-0 p-2 text-white/80 hover:text-white transition-colors"
            >
              <X className="w-8 h-8" />
            </button>
            <img 
              src={previewImage.dataUrl} 
              alt={`Page ${previewImage.pageNumber}`} 
              className="max-h-[85vh] w-auto object-contain rounded-lg shadow-2xl"
              onClick={(e) => e.stopPropagation()} 
            />
            <div className="mt-4 bg-black/50 text-white px-4 py-2 rounded-full backdrop-blur-md text-sm font-medium">
              Page {previewImage.pageNumber} Preview
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;