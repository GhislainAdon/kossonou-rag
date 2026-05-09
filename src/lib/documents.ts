import fs from 'fs';
import path from 'path';

// Allowed MIME types
const ALLOWED_MIME_TYPES: Record<string, string[]> = {
  'application/pdf': ['pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['xlsx'],
  'text/plain': ['txt'],
  'text/markdown': ['md'],
};

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export interface ParsedDocument {
  text: string;
  metadata: Record<string, unknown>;
}

/**
 * Validate file type and size
 */
export function validateFile(mimeType: string, size: number): { valid: boolean; error?: string } {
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

/**
 * Parse document based on MIME type
 */
export async function parseDocument(buffer: Buffer, mimeType: string): Promise<ParsedDocument> {
  switch (mimeType) {
    case 'application/pdf':
      return parsePDF(buffer);
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return parseDOCX(buffer);
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
      return parseXLSX(buffer);
    case 'text/plain':
    case 'text/markdown':
      return {
        text: buffer.toString('utf-8'),
        metadata: { mimeType, charCount: buffer.length },
      };
    default:
      throw new Error(`Unsupported file type: ${mimeType}`);
  }
}

/**
 * Parse PDF file
 */
async function parsePDF(buffer: Buffer): Promise<ParsedDocument> {
  try {
    // Dynamic import for pdf-parse (it may have issues with bundling)
    const pdfParse = (await import('pdf-parse')).default;
    const data = await pdfParse(buffer);
    return {
      text: data.text,
      metadata: {
        pages: data.numpages,
        info: data.info,
      },
    };
  } catch (error) {
    throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Parse DOCX file
 */
async function parseDOCX(buffer: Buffer): Promise<ParsedDocument> {
  try {
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ buffer });
    return {
      text: result.value,
      metadata: {
        warnings: result.messages,
      },
    };
  } catch (error) {
    throw new Error(`Failed to parse DOCX: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Parse XLSX file
 */
async function parseXLSX(buffer: Buffer): Promise<ParsedDocument> {
  try {
    const XLSX = await import('xlsx');
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    
    const textParts: string[] = [];
    
    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      const csvText = XLSX.utils.sheet_to_csv(sheet);
      textParts.push(`[Sheet: ${sheetName}]\n${csvText}`);
    }
    
    return {
      text: textParts.join('\n\n'),
      metadata: {
        sheetCount: workbook.SheetNames.length,
        sheetNames: workbook.SheetNames,
      },
    };
  } catch (error) {
    throw new Error(`Failed to parse XLSX: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Index a document: parse content, create chunks, generate embeddings
 */
export async function indexDocument(documentId: string): Promise<{ success: boolean; chunkCount: number; error?: string }> {
  const { db } = await import('@/lib/db');
  const { processDocument } = await import('@/lib/rag');

  try {
    // Update status to processing
    await db.document.update({
      where: { id: documentId },
      data: { status: 'processing' },
    });

    // Get the document record
    const document = await db.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      throw new Error('Document not found');
    }

    // Read the file
    const filePath = path.join(process.cwd(), 'uploads', document.filename);
    if (!fs.existsSync(filePath)) {
      throw new Error('File not found on disk');
    }

    const buffer = fs.readFileSync(filePath);

    // Parse the document
    const parsed = await parseDocument(buffer, document.mimeType);

    // Update document content
    await db.document.update({
      where: { id: documentId },
      data: { content: parsed.text },
    });

    // Process into chunks
    const chunkCount = await processDocument(parsed.text, documentId);

    // Update status to indexed
    await db.document.update({
      where: { id: documentId },
      data: {
        status: 'indexed',
        chunkCount,
      },
    });

    return { success: true, chunkCount };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    await db.document.update({
      where: { id: documentId },
      data: {
        status: 'error',
        errorMessage,
      },
    });

    return { success: false, chunkCount: 0, error: errorMessage };
  }
}

/**
 * Delete document file from disk
 */
export function deleteDocumentFile(filename: string): boolean {
  try {
    const filePath = path.join(process.cwd(), 'uploads', filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
