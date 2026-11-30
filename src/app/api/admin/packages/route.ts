import { NextRequest, NextResponse } from 'next/server';
import { assertAdminAuth, errorJson, extractDeleteId } from '@/lib/server/admin-guard';
import { deletePackage, savePackage } from '@/lib/server/data-service';
import type { DbPackage } from '@/lib/types';

export async function POST(req: NextRequest) {
  const denied = assertAdminAuth(req);
  if (denied) return denied;

  try {
    const body = (await req.json()) as Partial<DbPackage>;
    if (!body?.package_name?.trim() || !body?.category_name?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Thiếu nhóm dịch vụ hoặc tên gói.' },
        { status: 400 }
      );
    }

    const result = await savePackage(body);
    return NextResponse.json(result);
  } catch (err) {
    return errorJson(err, 500);
  }
}

export async function DELETE(req: NextRequest) {
  const denied = assertAdminAuth(req);
  if (denied) return denied;

  try {
    const packageId = await extractDeleteId(req, ['package_id', 'id']);
    if (!packageId) {
      return NextResponse.json(
        { success: false, error: 'Thiếu package_id để xóa.' },
        { status: 400 }
      );
    }

    const result = await deletePackage(packageId);
    return NextResponse.json(result);
  } catch (err) {
    return errorJson(err, 500);
  }
}
