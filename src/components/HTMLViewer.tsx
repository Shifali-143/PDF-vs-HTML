import React, { useState, useRef, useEffect } from 'react';
import { UploadedFile, SuperscriptDetection } from '../types';
import { Search, Zap, AlertTriangle } from 'lucide-react';
import { TextMatcher } from '../utils/textMatching';

interface HTMLViewerProps {
  uploadedFile?: UploadedFile;
  highlightedText?: string;
  onSuperscriptDetection?: (superscripts: SuperscriptDetection[]) => void;
}

export const HTMLViewer: React.FC<HTMLViewerProps> = ({
  uploadedFile,
  highlightedText,
  onSuperscriptDetection
}) => {
  const [processedContent, setProcessedContent] = useState<string>('');
  const [superscripts, setSuperscripts] = useState<SuperscriptDetection[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const viewerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (uploadedFile?.content) {
      let content = uploadedFile.content;
      
      // Apply highlighting if text is selected
      if (highlightedText) {
        content = TextMatcher.highlightTextInHtml(content, highlightedText);
      }
      
      // Apply search highlighting
      if (searchTerm) {
        content = TextMatcher.highlightTextInHtml(content, searchTerm);
      }
      
      setProcessedContent(content);

      // Detect superscripts
      const detectedSuperscripts = TextMatcher.detectSuperscripts(uploadedFile.content);
      setSuperscripts(detectedSuperscripts);
      onSuperscriptDetection?.(detectedSuperscripts);
    }
  }, [uploadedFile?.content, highlightedText, searchTerm, onSuperscriptDetection]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Search functionality is handled in useEffect
  };

  const scrollToText = (text: string) => {
    if (viewerRef.current) {
      const elements = viewerRef.current.querySelectorAll('mark');
      elements.forEach(element => {
        if (element.textContent?.includes(text)) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }
  };

  useEffect(() => {
    if (highlightedText) {
      scrollToText(highlightedText);
    }
  }, [highlightedText]);

  if (!uploadedFile) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
          </div>
          <p className="text-gray-500">Upload an HTML file to start validation</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="border-b bg-white p-3 space-y-3">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search in HTML content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </form>
        
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-green-600" />
            <span className="text-gray-600">
              {superscripts.length} superscript{superscripts.length !== 1 ? 's' : ''} detected
            </span>
          </div>
          {highlightedText && (
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-600" />
              <span className="text-gray-600">Highlighted: "{highlightedText}"</span>
            </div>
          )}
        </div>
      </div>

      {/* HTML Content */}
      <div className="flex-1 overflow-auto bg-white p-4">
        <div
          ref={viewerRef}
          className="prose prose-lg max-w-none leading-relaxed"
          dangerouslySetInnerHTML={{ __html: processedContent }}
          style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
            lineHeight: '1.7',
            fontSize: '16px',
            color: '#374151'
          }}
        />
      </div>
    </div>
  );
};