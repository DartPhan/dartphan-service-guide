import { NextRequest, NextResponse } from 'next/server';
import { assertAdminAuth, errorJson } from '@/lib/server/admin-guard';
import { reorderPackages } from '@/lib/server/data-service';

export async function POST(req: NextRequest) {
  const denied = assertAdminAuth(req);
  if (denied) return denied;

  try {
    const body = (await req.json()) as {
      items?: Array<{ package_id?: string; sort_order?: number }>;
    };

    const items = Array.isArray(body?.items)
      ? body.items
          .map((it) => ({
            package_id: String(it?.package_id || '').trim(),
            sort_order: Number(it?.sort_order),
          }))
          .filter((it) => it.package_id && !Number.isNaN(it.sort_order))
      : [];

    if (!items.length) {
      return NextResponse.json(
        { success: false, error: 'Danh sách sắp xếp không hợp lệ.' },
        { status: 400 }
      );
    }

    const result = await reorderPackages(items);
    return NextResponse.json(result);
  } catch (err) {
    return errorJson(err, 500);
  }
}
