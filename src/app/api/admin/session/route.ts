import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/server/admin-guard';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  return NextResponse.json({
    authenticated: isAdminRequest(req),
  });
}
