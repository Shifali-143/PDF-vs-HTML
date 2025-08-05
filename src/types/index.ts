export interface UploadedFile {
  file: File;
  content?: string;
  url?: string;
}

export interface Annotation {
  id: string;
  type: 'highlight' | 'note' | 'freetext';
  content: string;
  position: {
    page: number;
    x: number;
    y: number;
    width?: number;
    height?: number;
  };
  timestamp: Date;
}

export interface TextMatch {
  pdfText: string;
  htmlText: string;
  confidence: number;
  pdfPosition?: {
    page: number;
    x: number;
    y: number;
  };
  htmlElement?: HTMLElement;
}

export interface SuperscriptDetection {
  text: string;
  isPdfSuperscript: boolean;
  isHtmlSuperscript: boolean;
  matches: boolean;
  element?: HTMLElement;
}

export interface ValidationReport {
  totalMatches: number;
  superscriptMatches: number;
  superscriptMismatches: number;
  confidenceScore: number;
  detectedIssues: string[];
}