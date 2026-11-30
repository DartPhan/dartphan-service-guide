import { NextRequest, NextResponse } from 'next/server';
import { assertAdminAuth, errorJson, extractDeleteId } from '@/lib/server/admin-guard';
import { deleteShowcase, saveShowcase } from '@/lib/server/data-service';
import type { DbShowcase } from '@/lib/types';

export async function POST(req: NextRequest) {
  const denied = assertAdminAuth(req);
  if (denied) return denied;

  try {
    const body = (await req.json()) as Partial<DbShowcase>;
    if (!body?.title?.trim() || !body?.category_name?.trim() || !body?.image_url?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Thiếu nhóm dịch vụ, tên dự án hoặc link ảnh.' },
        { status: 400 }
      );
    }

    const result = await saveShowcase(body);
    return NextResponse.json(result);
  } catch (err) {
    return errorJson(err, 500);
  }
}

export async function DELETE(req: NextRequest) {
  const denied = assertAdminAuth(req);
  if (denied) return denied;

  try {
    const showcaseId = await extractDeleteId(req, ['showcase_id', 'id']);
    if (!showcaseId) {
      return NextResponse.json(
        { success: false, error: 'Thiếu showcase_id để xóa.' },
        { status: 400 }
      );
    }

    const result = await deleteShowcase(showcaseId);
    return NextResponse.json(result);
  } catch (err) {
    return errorJson(err, 500);
  }
}
