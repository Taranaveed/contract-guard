import { ERROR_MESSAGES } from './utils';

const MAX_FILE_SIZE = 25 * 1024 * 1024;

const MAGIC_BYTES: Record<string, number[][]> = {
  pdf: [[0x25, 0x50, 0x44, 0x46]],
  docx: [[0x50, 0x4b, 0x03, 0x04]],
  txt: [],
};

function checkMagicBytes(buffer: Buffer, type: string): boolean {
  const signatures = MAGIC_BYTES[type];
  if (!signatures || signatures.length === 0) return true;
  return signatures.some((sig) => sig.every((byte, i) => buffer[i] === byte));
}

export async function extractTextFromFile(
  buffer: Buffer,
  fileType: string
): Promise<{ text: string; isScanned: boolean }> {
  if (buffer.length === 0) {
    throw new Error(ERROR_MESSAGES.EMPTY_FILE);
  }

  if (buffer.length > MAX_FILE_SIZE) {
    throw new Error(ERROR_MESSAGES.FILE_TOO_LARGE);
  }

  if (!checkMagicBytes(buffer, fileType)) {
    throw new Error(ERROR_MESSAGES.UNSUPPORTED_FORMAT);
  }

  switch (fileType) {
    case 'pdf':
      return extractFromPdf(buffer);
    case 'docx':
      return extractFromDocx(buffer);
    case 'txt':
      return { text: buffer.toString('utf-8'), isScanned: false };
    default:
      throw new Error(ERROR_MESSAGES.UNSUPPORTED_FORMAT);
  }
}

async function extractFromPdf(buffer: Buffer): Promise<{ text: string; isScanned: boolean }> {
  try {
    const pdfParse = (await import('pdf-parse')).default;
    const data = await pdfParse(buffer);

    if (data.text && data.text.trim().length > 50) {
      return { text: data.text.trim(), isScanned: false };
    }

    return extractWithOcr(buffer);
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (message.includes('password') || message.includes('encrypted')) {
      throw new Error(ERROR_MESSAGES.ENCRYPTED_PDF);
    }
    throw new Error(ERROR_MESSAGES.PARSE_FAILED);
  }
}

async function extractWithOcr(buffer: Buffer): Promise<{ text: string; isScanned: boolean }> {
  try {
    const { createWorker } = await import('tesseract.js');
    const worker = await createWorker('eng');

    const base64 = buffer.toString('base64');
    const { data: { text } } = await worker.recognize(`data:application/pdf;base64,${base64}`);
    await worker.terminate();

    if (!text || text.trim().length < 20) {
      throw new Error(ERROR_MESSAGES.SCANNED_PDF_FAILED);
    }

    return { text: text.trim(), isScanned: true };
  } catch {
    throw new Error(ERROR_MESSAGES.SCANNED_PDF_FAILED);
  }
}

async function extractFromDocx(buffer: Buffer): Promise<{ text: string; isScanned: boolean }> {
  try {
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ buffer });

    if (!result.value || result.value.trim().length === 0) {
      throw new Error(ERROR_MESSAGES.EMPTY_FILE);
    }

    return { text: result.value.trim(), isScanned: false };
  } catch {
    throw new Error(ERROR_MESSAGES.PARSE_FAILED);
  }
}

export function detectFileType(filename: string, buffer: Buffer): string | null {
  const ext = filename.split('.').pop()?.toLowerCase();

  if (ext === 'pdf' && checkMagicBytes(buffer, 'pdf')) return 'pdf';
  if (ext === 'docx' && checkMagicBytes(buffer, 'docx')) return 'docx';
  if (ext === 'txt') return 'txt';

  if (checkMagicBytes(buffer, 'pdf')) return 'pdf';
  if (checkMagicBytes(buffer, 'docx')) return 'docx';

  return null;
}

export function sanitizeText(text: string): string {
  return text
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
