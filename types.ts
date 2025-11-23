export interface ProcessedPage {
  pageNumber: number;
  dataUrl: string; // Base64 image
  width: number;
  height: number;
  aiDescription?: string;
  isAnalyzing?: boolean;
}

export interface ProcessingStatus {
  isProcessing: boolean;
  currentStep: string;
  progress: number; // 0 to 100
  total: number;
  current: number;
}
