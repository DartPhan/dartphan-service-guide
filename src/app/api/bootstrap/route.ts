import { NextRequest, NextResponse } from 'next/server';
import { errorJson, isAdminRequest } from '@/lib/server/admin-guard';
import { getBootstrapData } from '@/lib/server/data-service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const wantsInactive = req.nextUrl.searchParams.get('include_inactive') === '1';
    const includeInactive = wantsInactive && isAdminRequest(req);

    const data = await getBootstrapData({ includeInactive });
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch (err) {
    return errorJson(err, 500);
  }
}
