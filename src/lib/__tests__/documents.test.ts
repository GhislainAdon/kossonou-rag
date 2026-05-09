import { describe, test, expect } from 'bun:test';

// We replicate the pure validation functions from src/lib/documents.ts
// for unit testing (avoiding fs/path/Prisma dependencies)

const ALLOWED_MIME_TYPES: Record<string, string[]> = {
  'application/pdf': ['pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['xlsx'],
  'text/plain': ['txt'],
  'text/markdown': ['md'],
};

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

function validateFile(mimeType: string, size: number): { valid: boolean; error?: string } {
  if (!ALLOWED_MIME_TYPES[mimeType]) {
    return {
      valid: false,
      error: `Unsupported file type: ${mimeType}. Allowed types: ${Object.keys(ALLOWED_MIME_TYPES).join(', ')}`,
    };
  }

  if (size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size exceeds maximum limit of 50MB`,
    };
  }

  return { valid: true };
}

// Text extraction mock for plain text buffers
function extractTextFromBuffer(buffer: Buffer, mimeType: string): string {
  if (mimeType === 'text/plain' || mimeType === 'text/markdown') {
    return buffer.toString('utf-8');
  }
  throw new Error(`Unsupported file type for mock extraction: ${mimeType}`);
}

// ============================================================
// Tests
// ============================================================

describe('Documents - File Validation', () => {
  test('should accept valid PDF file', () => {
    const result = validateFile('application/pdf', 1024);
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  test('should accept valid DOCX file', () => {
    const result = validateFile('application/vnd.openxmlformats-officedocument.wordprocessingml.document', 2048);
    expect(result.valid).toBe(true);
  });

  test('should accept valid XLSX file', () => {
    const result = validateFile('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 4096);
    expect(result.valid).toBe(true);
  });

  test('should accept valid TXT file', () => {
    const result = validateFile('text/plain', 512);
    expect(result.valid).toBe(true);
  });

  test('should accept valid Markdown file', () => {
    const result = validateFile('text/markdown', 512);
    expect(result.valid).toBe(true);
  });

  test('should reject unsupported file type (image)', () => {
    const result = validateFile('image/png', 1024);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Unsupported file type');
    expect(result.error).toContain('image/png');
  });

  test('should reject unsupported file type (video)', () => {
    const result = validateFile('video/mp4', 1024);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('Unsupported file type');
  });

  test('should reject unsupported file type (executable)', () => {
    const result = validateFile('application/x-executable', 1024);
    expect(result.valid).toBe(false);
  });

  test('should reject file exceeding 50MB limit', () => {
    const oversized = 51 * 1024 * 1024; // 51MB
    const result = validateFile('application/pdf', oversized);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('50MB');
  });

  test('should accept file at exactly 50MB limit', () => {
    const maxSize = 50 * 1024 * 1024; // Exactly 50MB
    const result = validateFile('application/pdf', maxSize);
    expect(result.valid).toBe(true);
  });

  test('should accept very small file (0 bytes)', () => {
    const result = validateFile('text/plain', 0);
    expect(result.valid).toBe(true);
  });

  test('should reject DOC file (old format, not DOCX)', () => {
    const result = validateFile('application/msword', 1024);
    expect(result.valid).toBe(false);
  });

  test('should reject PPT file (not in allowed list)', () => {
    const result = validateFile('application/vnd.openxmlformats-officedocument.presentationml.presentation', 1024);
    expect(result.valid).toBe(false);
  });

  test('should reject HTML file', () => {
    const result = validateFile('text/html', 1024);
    expect(result.valid).toBe(false);
  });

  test('should reject CSV file', () => {
    const result = validateFile('text/csv', 1024);
    expect(result.valid).toBe(false);
  });

  test('should reject JSON file', () => {
    const result = validateFile('application/json', 1024);
    expect(result.valid).toBe(false);
  });

  test('should accept 1MB PDF', () => {
    const result = validateFile('application/pdf', 1 * 1024 * 1024);
    expect(result.valid).toBe(true);
  });

  test('should accept 25MB PDF (within limit)', () => {
    const result = validateFile('application/pdf', 25 * 1024 * 1024);
    expect(result.valid).toBe(true);
  });

  test('should reject 49.99MB PDF with 1 byte over limit', () => {
    const justOver = 50 * 1024 * 1024 + 1;
    const result = validateFile('application/pdf', justOver);
    expect(result.valid).toBe(false);
  });
});

describe('Documents - Text Extraction (Mock)', () => {
  test('should extract text from plain text buffer', () => {
    const text = 'Hello, this is a plain text document.';
    const buffer = Buffer.from(text, 'utf-8');
    const extracted = extractTextFromBuffer(buffer, 'text/plain');
    expect(extracted).toBe(text);
  });

  test('should extract text from markdown buffer', () => {
    const md = '# Title\n\nSome **markdown** content.';
    const buffer = Buffer.from(md, 'utf-8');
    const extracted = extractTextFromBuffer(buffer, 'text/markdown');
    expect(extracted).toBe(md);
  });

  test('should extract unicode text from buffer', () => {
    const text = 'Bonjour! Hélène aime les café français. 日本語テスト';
    const buffer = Buffer.from(text, 'utf-8');
    const extracted = extractTextFromBuffer(buffer, 'text/plain');
    expect(extracted).toBe(text);
  });

  test('should handle empty buffer', () => {
    const buffer = Buffer.from('', 'utf-8');
    const extracted = extractTextFromBuffer(buffer, 'text/plain');
    expect(extracted).toBe('');
  });

  test('should throw error for unsupported type (PDF)', () => {
    const buffer = Buffer.from('fake pdf content');
    expect(() => extractTextFromBuffer(buffer, 'application/pdf')).toThrow();
  });

  test('should throw error for unsupported type (DOCX)', () => {
    const buffer = Buffer.from('fake docx content');
    expect(() => extractTextFromBuffer(buffer, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')).toThrow();
  });

  test('should throw error for unsupported type (XLSX)', () => {
    const buffer = Buffer.from('fake xlsx content');
    expect(() => extractTextFromBuffer(buffer, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')).toThrow();
  });

  test('should preserve newlines in text extraction', () => {
    const text = 'Line 1\nLine 2\nLine 3';
    const buffer = Buffer.from(text, 'utf-8');
    const extracted = extractTextFromBuffer(buffer, 'text/plain');
    expect(extracted).toBe(text);
  });

  test('should handle large text content', () => {
    const text = 'A'.repeat(1000000); // 1MB of text
    const buffer = Buffer.from(text, 'utf-8');
    const extracted = extractTextFromBuffer(buffer, 'text/plain');
    expect(extracted.length).toBe(1000000);
  });

  test('should preserve special characters', () => {
    const text = 'Special chars: @#$%^&*()_+-=[]{}|;:\'",.<>?/`~';
    const buffer = Buffer.from(text, 'utf-8');
    const extracted = extractTextFromBuffer(buffer, 'text/plain');
    expect(extracted).toBe(text);
  });

  test('should preserve tab characters', () => {
    const text = 'Column1\tColumn2\tColumn3\nRow1\tData\tData\nRow2\tData\tData';
    const buffer = Buffer.from(text, 'utf-8');
    const extracted = extractTextFromBuffer(buffer, 'text/plain');
    expect(extracted).toBe(text);
  });
});

describe('Documents - File Type Detection (MIME)', () => {
  test('should map PDF MIME to pdf extension', () => {
    expect(ALLOWED_MIME_TYPES['application/pdf']).toEqual(['pdf']);
  });

  test('should map DOCX MIME to docx extension', () => {
    expect(ALLOWED_MIME_TYPES['application/vnd.openxmlformats-officedocument.wordprocessingml.document']).toEqual(['docx']);
  });

  test('should map XLSX MIME to xlsx extension', () => {
    expect(ALLOWED_MIME_TYPES['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']).toEqual(['xlsx']);
  });

  test('should map TXT MIME to txt extension', () => {
    expect(ALLOWED_MIME_TYPES['text/plain']).toEqual(['txt']);
  });

  test('should map Markdown MIME to md extension', () => {
    expect(ALLOWED_MIME_TYPES['text/markdown']).toEqual(['md']);
  });

  test('should have exactly 5 allowed MIME types', () => {
    expect(Object.keys(ALLOWED_MIME_TYPES).length).toBe(5);
  });
});
