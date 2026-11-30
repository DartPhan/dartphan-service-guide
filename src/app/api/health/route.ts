import { NextResponse } from 'next/server';
import { checkDatabaseHealth } from '@/lib/server/data-service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const status = await checkDatabaseHealth();
    return NextResponse.json(status, {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Health check failed';
    return NextResponse.json(
      { ok: false, error: message, timestamp: new Date().toISOString() },
      { status: 500 }
    );
  }
}
