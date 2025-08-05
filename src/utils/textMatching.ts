import DiffMatchPatch from 'diff-match-patch';
import { TextMatch, SuperscriptDetection } from '../types';

const dmp = new DiffMatchPatch();

export class TextMatcher {
  private static normalizeText(text: string): string {
    return text
      .replace(/\s+/g, ' ')
      .replace(/[^\w\s]/g, '')
      .toLowerCase()
      .trim();
  }

  static findTextMatches(pdfText: string, htmlContent: string): TextMatch[] {
    const matches: TextMatch[] = [];
    const pdfWords = pdfText.split(/\s+/);
    const htmlWords = htmlContent.split(/\s+/);

    for (let i = 0; i < pdfWords.length; i++) {
      const pdfWord = this.normalizeText(pdfWords[i]);
      if (pdfWord.length < 3) continue;

      for (let j = 0; j < htmlWords.length; j++) {
        const htmlWord = this.normalizeText(htmlWords[j]);
        const similarity = this.calculateSimilarity(pdfWord, htmlWord);
        
        if (similarity > 0.8) {
          matches.push({
            pdfText: pdfWords[i],
            htmlText: htmlWords[j],
            confidence: similarity
          });
        }
      }
    }

    return matches.sort((a, b) => b.confidence - a.confidence);
  }

  static calculateSimilarity(text1: string, text2: string): number {
    const diffs = dmp.diff_main(text1, text2);
    dmp.diff_cleanupSemantic(diffs);
    
    let matches = 0;
    let total = 0;
    
    diffs.forEach(([operation, text]) => {
      if (operation === 0) matches += text.length;
      total += text.length;
    });
    
    return total === 0 ? 0 : matches / total;
  }

  static detectSuperscripts(htmlContent: string): SuperscriptDetection[] {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');
    const superscripts: SuperscriptDetection[] = [];

    // Find all superscript elements
    const supElements = doc.querySelectorAll('sup, [style*="vertical-align: super"]');
    
    supElements.forEach(element => {
      superscripts.push({
        text: element.textContent || '',
        isPdfSuperscript: false, // Will be determined by PDF analysis
        isHtmlSuperscript: true,
        matches: false, // Will be determined by comparison
        element: element as HTMLElement
      });
    });

    return superscripts;
  }

  static highlightTextInHtml(htmlContent: string, searchText: string): string {
    const escapedText = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedText})`, 'gi');
    
    return htmlContent.replace(regex, '<mark class="bg-yellow-300 text-yellow-900 rounded px-1">$1</mark>');
  }
}