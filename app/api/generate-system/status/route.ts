import { NextResponse } from 'next/server';
import { isAiGeneratorEnabled } from '@/lib/gemini-server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    enabled: isAiGeneratorEnabled(),
  });
}
