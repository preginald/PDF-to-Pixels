import * as pdfjsLib from 'pdfjs-dist';
import { ProcessedPage } from '../types';

// Set worker source to a reliable CDN
// We use a specific version to match the installed library version conceptually, 
// or a generally stable recent version.
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@5.4.394/build/pdf.worker.min.mjs`;

export const convertPdfToImages = async (
  file: File,
  onProgress: (current: number, total: number) => void
): Promise<ProcessedPage[]> => {
  const arrayBuffer = await file.arrayBuffer();
  
  // Load the document
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDocument = await loadingTask.promise;
  const numPages = pdfDocument.numPages;
  
  const processedPages: ProcessedPage[] = [];

  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    onProgress(pageNum, numPages);
    
    const page = await pdfDocument.getPage(pageNum);
    
    // Determine scale. 2.0 provides good quality (Retina-like) for images.
    const viewport = page.getViewport({ scale: 2.0 });
    
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    
    if (!context) {
      throw new Error('Canvas context could not be created');
    }

    canvas.height = viewport.height;
    canvas.width = viewport.width;

    const renderContext = {
      canvasContext: context,
      viewport: viewport,
    };

    await page.render(renderContext).promise;
    
    // Convert to high quality JPEG to save some space, or PNG for text clarity.
    // PNG is better for documents.
    const dataUrl = canvas.toDataURL('image/png');
    
    processedPages.push({
      pageNumber: pageNum,
      dataUrl,
      width: viewport.width,
      height: viewport.height,
    });
  }

  return processedPages;
};