import React from 'react';
import { Header } from './components/Header';
import { FileUploader } from './components/FileUploader';
import { PDFViewer } from './components/PDFViewer';
import { HTMLViewer } from './components/HTMLViewer';
import { ValidationPanel } from './components/ValidationPanel';
import { useValidation } from './hooks/useValidation';

function App() {
  const {
    pdfFile,
    htmlFile,
    annotations,
    superscripts,
    highlightedText,
    validationReport,
    handleFileUpload,
    handleTextSelect,
    handleAnnotationAdd,
    handleSuperscriptDetection,
    exportReport
  } = useValidation();

  const hasData = Boolean(pdfFile || htmlFile || annotations.length);

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      <Header onExportReport={exportReport} hasData={hasData} />
      
      <main className="flex-1 p-2">
        {/* File Upload Section */}
        {(!pdfFile || !htmlFile) && (
          <div className="mb-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload PDF Document</h2>
                <FileUploader
                  onFileUpload={handleFileUpload}
                  acceptedTypes={['application/pdf']}
                  fileType="pdf"
                  uploadedFile={pdfFile}
                />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload HTML Output</h2>
                <FileUploader
                  onFileUpload={handleFileUpload}
                  acceptedTypes={['text/html']}
                  fileType="html"
                  uploadedFile={htmlFile}
                />
              </div>
            </div>
          </div>
        )}

        {/* Main Validation Interface */}
        {(pdfFile || htmlFile) && (
          <div className="grid lg:grid-cols-4 gap-2 h-[calc(100vh-140px)]">
            {/* PDF Viewer */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm border h-full">
                <div className="p-4 border-b">
                  <h3 className="font-semibold text-gray-900">Original PDF Document</h3>
                  {pdfFile && (
                    <p className="text-sm text-gray-600 mt-1">{pdfFile.file.name}</p>
                  )}
                </div>
                <div className="h-[calc(100%-72px)]">
                  <PDFViewer
                    uploadedFile={pdfFile}
                    onTextSelect={handleTextSelect}
                    onAnnotationAdd={handleAnnotationAdd}
                    annotations={annotations}
                  />
                </div>
              </div>
            </div>

            {/* HTML Viewer */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border h-full">
                <div className="p-4 border-b">
                  <h3 className="font-semibold text-gray-900">Generated HTML Output</h3>
                  {htmlFile && (
                    <p className="text-sm text-gray-600 mt-1">{htmlFile.file.name}</p>
                  )}
                </div>
                <div className="h-[calc(100%-72px)]">
                  <HTMLViewer
                    uploadedFile={htmlFile}
                    highlightedText={highlightedText}
                    onSuperscriptDetection={handleSuperscriptDetection}
                  />
                </div>
              </div>
            </div>

            {/* Validation Panel */}
            <div className="lg:col-span-1">
              <ValidationPanel
                report={validationReport}
                superscripts={superscripts}
                annotations={annotations}
              />
            </div>
          </div>
        )}

        {/* Getting Started Instructions */}
        {!pdfFile && !htmlFile && (
          <div className="mt-4 text-center">
              <div className="text-left space-y-3 text-blue-800">
              </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;