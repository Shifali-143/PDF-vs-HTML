import React from 'react';
import { FileCheck, Download } from 'lucide-react';

interface HeaderProps {
  onExportReport: () => void;
  hasData: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onExportReport, hasData }) => {
  return (
    <header className="bg-white shadow-sm border-b">
      <div className="px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <FileCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">PDF vs HTML Validator</h1>
              <p className="text-sm text-gray-600">Superscript formatting validation tool</p>
            </div>
          </div>
          
          <button
            onClick={onExportReport}
            disabled={!hasData}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors
              ${hasData 
                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }
            `}
          >
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>
    </header>
  );
};