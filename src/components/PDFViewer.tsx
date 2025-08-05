import React, { useState, useRef, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { UploadedFile, Annotation } from '../types';
import { MessageCircle, Highlighter as Highlight, Type, ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

interface PDFViewerProps {
  uploadedFile?: UploadedFile;
  onTextSelect?: (selectedText: string, position: any) => void;
  onAnnotationAdd?: (annotation: Annotation) => void;
  annotations: Annotation[];
}

export const PDFViewer: React.FC<PDFViewerProps> = ({
  uploadedFile,
  onTextSelect,
  onAnnotationAdd,
  annotations
}) => {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  const [selectedTool, setSelectedTool] = useState<string>('TextSelect');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const pageRef = useRef<HTMLDivElement>(null);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setIsLoading(false);
    setError('');
    console.log('PDF loaded successfully with', numPages, 'pages');
  };

  const onDocumentLoadError = (error: Error) => {
    setError('Failed to load PDF document');
    setIsLoading(false);
    console.error('PDF load error:', error);
  };

  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim() && onTextSelect) {
      const selectedText = selection.toString().trim();
      onTextSelect(selectedText, {
        page: pageNumber,
        text: selectedText
      });
    }
  };

  const handleMouseUp = () => {
    if (selectedTool === 'TextSelect') {
      handleTextSelection();
    }
  };

  const handleAnnotationClick = (e: React.MouseEvent) => {
    if (selectedTool === 'Note' && onAnnotationAdd) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const content = prompt('Enter annotation text:');
      if (content) {
        const annotation: Annotation = {
          id: uuidv4(),
          type: 'note',
          content,
          position: {
            page: pageNumber,
            x: x / rect.width,
            y: y / rect.height
          },
          timestamp: new Date()
        };
        onAnnotationAdd(annotation);
      }
    }
  };

  const changePage = (offset: number) => {
    setPageNumber(prevPageNumber => {
      const newPageNumber = prevPageNumber + offset;
      return Math.min(Math.max(1, newPageNumber), numPages);
    });
  };

  const changeScale = (newScale: number) => {
    setScale(Math.min(Math.max(0.5, newScale), 3.0));
  };

  if (!uploadedFile) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-gray-500">Upload a PDF to start validation</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="border-b bg-white p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedTool('TextSelect')}
            className={`p-2 rounded-lg transition-colors ${
              selectedTool === 'TextSelect' 
                ? 'bg-blue-100 text-blue-700' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
            title="Text Select"
          >
            <Type className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSelectedTool('Note')}
            className={`p-2 rounded-lg transition-colors ${
              selectedTool === 'Note' 
                ? 'bg-blue-100 text-blue-700' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
            title="Add Note"
          >
            <MessageCircle className="w-4 h-4" />
          </button>
          
          <div className="h-6 w-px bg-gray-300 mx-2" />
          
          <button
            onClick={() => changeScale(scale - 0.1)}
            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-sm text-gray-600 min-w-[60px] text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={() => changeScale(scale + 0.1)}
            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => changePage(-1)}
            disabled={pageNumber <= 1}
            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm text-gray-600 min-w-[80px] text-center">
            {numPages > 0 ? `${pageNumber} / ${numPages}` : 'Loading...'}
          </span>
          <button
            onClick={() => changePage(1)}
            disabled={pageNumber >= numPages}
            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          
          <div className="ml-4 text-sm text-gray-600">
            {annotations.length} annotation{annotations.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* PDF Viewer */}
      <div className="flex-1 overflow-auto bg-gray-100 p-4">
        <div className="flex justify-center">
          <div 
            ref={pageRef}
            className="relative bg-white shadow-lg"
            onMouseUp={handleMouseUp}
            onClick={handleAnnotationClick}
            style={{ cursor: selectedTool === 'Note' ? 'crosshair' : 'default' }}
          >
            {error && (
              <div className="p-8 text-center">
                <div className="text-red-600 mb-2">Error loading PDF</div>
                <div className="text-sm text-gray-600">{error}</div>
              </div>
            )}
            
            {uploadedFile && !error && (
              <Document
                file={uploadedFile.url}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
                loading={
                  <div className="p-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <div className="text-gray-600">Loading PDF...</div>
                  </div>
                }
              >
                <Page
                  pageNumber={pageNumber}
                  scale={scale}
                  renderTextLayer={true}
                  renderAnnotationLayer={false}
                />
              </Document>
            )}

            {/* Render annotations */}
            {annotations
              .filter(annotation => annotation.position.page === pageNumber)
              .map(annotation => (
                <div
                  key={annotation.id}
                  className="absolute bg-yellow-200 border border-yellow-400 rounded p-1 text-xs shadow-lg"
                  style={{
                    left: `${(annotation.position.x || 0) * 100}%`,
                    top: `${(annotation.position.y || 0) * 100}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                  title={annotation.content}
                >
                  <MessageCircle className="w-3 h-3 text-yellow-700" />
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};