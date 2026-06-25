import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { extractTextFromFile } from '@/lib/pdf-parser';

const schema = z.object({
  fileBase64: z.string(),
  fileType: z.enum(['pdf', 'docx', 'txt']),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const buffer = Buffer.from(parsed.data.fileBase64, 'base64');
    const { text } = await extractTextFromFile(buffer, parsed.data.fileType);

    return NextResponse.json({ text });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Extraction failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
