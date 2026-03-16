// Dynamic imports to avoid build issues — these are only used server-side
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let PDFParse: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let mammoth: any;

async function loadPdfParse() {
  if (!PDFParse) {
    // pdf-parse v2 uses class-based API
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('pdf-parse');
    PDFParse = mod.PDFParse ?? mod;
  }
  return PDFParse;
}

async function loadMammoth() {
  if (!mammoth) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mammoth = require('mammoth');
  }
  return mammoth;
}

const MAX_TEXT_LENGTH = 200_000; // ~200K chars, safe for Claude context

export interface TextExtractionResult {
  text: string;
  charCount: number;
  wordCount: number;
  pageCount?: number;
  metadata?: {
    title?: string;
    author?: string;
  };
}

/**
 * Extracts text from a document file buffer.
 * Supports PDF, DOCX, and TXT formats.
 */
export async function extractTextFromDocument(
  buffer: Buffer,
  extension: string,
): Promise<TextExtractionResult> {
  const ext = extension.toLowerCase().replace(/^\./, '');

  switch (ext) {
    case 'pdf':
      return extractFromPdf(buffer);
    case 'docx':
      return extractFromDocx(buffer);
    case 'txt':
      return extractFromTxt(buffer);
    default:
      throw new Error(
        `Format non supporté : "${ext}". Formats acceptés : PDF, DOCX, TXT.`,
      );
  }
}

/**
 * Extract text from a PDF file using pdf-parse v2 (class-based API).
 */
async function extractFromPdf(buffer: Buffer): Promise<TextExtractionResult> {
  const PdfParseClass = await loadPdfParse();
  const parser = new PdfParseClass({ data: buffer });

  try {
    const textResult = await parser.getText();
    const rawText = textResult.text;
    const pageCount = textResult.total;

    const text = truncateText(rawText);

    if (!text.trim()) {
      throw new Error(
        'Le document PDF ne contient pas de texte extractible. ' +
        'Les PDF scannés (images) ne sont pas supportés.',
      );
    }

    // Try to get info/metadata
    let metadata: { title?: string; author?: string } | undefined;
    try {
      const info = await parser.getInfo();
      metadata = {
        title: info.info?.Title || undefined,
        author: info.info?.Author || undefined,
      };
    } catch {
      // Metadata extraction is optional
    }

    return {
      text,
      charCount: text.length,
      wordCount: countWords(text),
      pageCount,
      metadata,
    };
  } finally {
    await parser.destroy().catch(() => {});
  }
}

/**
 * Extract text from a DOCX file.
 */
async function extractFromDocx(buffer: Buffer): Promise<TextExtractionResult> {
  const mammothLib = await loadMammoth();
  const result = await mammothLib.extractRawText({ buffer });

  const text = truncateText(result.value);

  if (!text.trim()) {
    throw new Error(
      'Le document DOCX ne contient pas de texte extractible.',
    );
  }

  return {
    text,
    charCount: text.length,
    wordCount: countWords(text),
  };
}

/**
 * Extract text from a TXT file.
 */
function extractFromTxt(buffer: Buffer): Promise<TextExtractionResult> {
  const text = truncateText(buffer.toString('utf-8'));

  if (!text.trim()) {
    throw new Error('Le fichier texte est vide.');
  }

  return Promise.resolve({
    text,
    charCount: text.length,
    wordCount: countWords(text),
  });
}

// ─── Helpers ─────────────────────────────────────────────

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function truncateText(text: string): string {
  if (text.length > MAX_TEXT_LENGTH) {
    return text.slice(0, MAX_TEXT_LENGTH) + '\n\n[... texte tronqué à 200 000 caractères]';
  }
  return text;
}
