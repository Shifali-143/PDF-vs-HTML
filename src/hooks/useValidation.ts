import { useState, useCallback } from 'react';
import { UploadedFile, Annotation, SuperscriptDetection, ValidationReport, TextMatch } from '../types';
import { TextMatcher } from '../utils/textMatching';

export const useValidation = () => {
  const [pdfFile, setPdfFile] = useState<UploadedFile>();
  const [htmlFile, setHtmlFile] = useState<UploadedFile>();
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [superscripts, setSuperscripts] = useState<SuperscriptDetection[]>([]);
  const [highlightedText, setHighlightedText] = useState<string>('');
  const [validationReport, setValidationReport] = useState<ValidationReport>();

  const handleFileUpload = useCallback((file: UploadedFile, type: 'pdf' | 'html') => {
    if (type === 'pdf') {
      setPdfFile(file);
    } else {
      setHtmlFile(file);
    }
  }, []);

  const handleTextSelect = useCallback((selectedText: string, position: any) => {
    setHighlightedText(selectedText);
    
    // Trigger validation if both files are uploaded
    if (htmlFile?.content) {
      const matches = TextMatcher.findTextMatches(selectedText, htmlFile.content);
      console.log('Text matches found:', matches);
    }
  }, [htmlFile]);

  const handleAnnotationAdd = useCallback((annotation: Annotation) => {
    setAnnotations(prev => [...prev, annotation]);
  }, []);

  const handleSuperscriptDetection = useCallback((detectedSuperscripts: SuperscriptDetection[]) => {
    setSuperscripts(detectedSuperscripts);
    
    // Generate validation report
    const matches = detectedSuperscripts.filter(s => s.matches).length;
    const total = detectedSuperscripts.length;
    const confidenceScore = total > 0 ? matches / total : 0;
    
    const issues: string[] = [];
    if (matches < total) {
      issues.push(`${total - matches} superscript formatting mismatches detected`);
    }
    if (confidenceScore < 0.8) {
      issues.push('Low confidence score indicates potential formatting issues');
    }

    setValidationReport({
      totalMatches: matches,
      superscriptMatches: matches,
      superscriptMismatches: total - matches,
      confidenceScore,
      detectedIssues: issues
    });
  }, []);

  const exportReport = useCallback(() => {
    const report = {
      timestamp: new Date().toISOString(),
      files: {
        pdf: pdfFile?.file.name,
        html: htmlFile?.file.name
      },
      validation: validationReport,
      annotations,
      superscripts
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `validation-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [pdfFile, htmlFile, validationReport, annotations, superscripts]);

  return {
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
  };
};