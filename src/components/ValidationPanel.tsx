import React from 'react';
import { CheckCircle, XCircle, AlertTriangle, BarChart3 } from 'lucide-react';
import { ValidationReport, SuperscriptDetection, Annotation } from '../types';

interface ValidationPanelProps {
  report?: ValidationReport;
  superscripts: SuperscriptDetection[];
  annotations: Annotation[];
}

export const ValidationPanel: React.FC<ValidationPanelProps> = ({
  report,
  superscripts,
  annotations
}) => {
  const superscriptMatches = superscripts.filter(s => s.matches).length;
  const superscriptMismatches = superscripts.length - superscriptMatches;

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6 space-y-6">
      <div className="flex items-center gap-3 border-b pb-4">
        <BarChart3 className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Validation Report</h3>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="font-medium text-green-900">Matches</span>
          </div>
          <p className="text-2xl font-bold text-green-700">{superscriptMatches}</p>
          <p className="text-sm text-green-600">Superscripts validated</p>
        </div>

        <div className="bg-red-50 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-5 h-5 text-red-600" />
            <span className="font-medium text-red-900">Mismatches</span>
          </div>
          <p className="text-2xl font-bold text-red-700">{superscriptMismatches}</p>
          <p className="text-sm text-red-600">Issues detected</p>
        </div>
      </div>

      {/* Confidence Score */}
      {report && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Confidence Score</span>
            <span className="text-sm font-bold text-gray-900">
              {Math.round(report.confidenceScore * 100)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${report.confidenceScore * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Superscript Details */}
      <div className="space-y-3">
        <h4 className="font-medium text-gray-900">Superscript Analysis</h4>
        <div className="max-h-40 overflow-y-auto space-y-2">
          {superscripts.map((superscript, index) => (
            <div 
              key={index}
              className={`p-3 rounded-lg border-l-4 ${
                superscript.matches 
                  ? 'border-green-500 bg-green-50' 
                  : 'border-red-500 bg-red-50'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                {superscript.matches ? (
                  <CheckCircle className="w-4 h-4 text-green-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                )}
                <span className="font-medium text-sm">"{superscript.text}"</span>
              </div>
              <p className="text-xs text-gray-600">
                PDF: {superscript.isPdfSuperscript ? 'Superscript' : 'Normal'} | 
                HTML: {superscript.isHtmlSuperscript ? 'Superscript' : 'Normal'}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Annotations Summary */}
      <div className="space-y-3">
        <h4 className="font-medium text-gray-900">Annotations ({annotations.length})</h4>
        <div className="max-h-32 overflow-y-auto space-y-2">
          {annotations.map((annotation) => (
            <div key={annotation.id} className="p-2 bg-gray-50 rounded text-sm">
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                  {annotation.type}
                </span>
                <span className="text-xs text-gray-500">
                  Page {annotation.position.page}
                </span>
              </div>
              <p className="text-gray-700">{annotation.content}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Issues */}
      {report?.detectedIssues && report.detectedIssues.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium text-gray-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600" />
            Detected Issues
          </h4>
          <div className="space-y-2">
            {report.detectedIssues.map((issue, index) => (
              <div key={index} className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">{issue}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};