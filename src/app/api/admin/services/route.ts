import { NextRequest, NextResponse } from 'next/server';
import { assertAdminAuth, errorJson, extractDeleteId } from '@/lib/server/admin-guard';
import { deleteService, saveService } from '@/lib/server/data-service';
import type { DbService } from '@/lib/types';

export async function POST(req: NextRequest) {
  const denied = assertAdminAuth(req);
  if (denied) return denied;

  try {
    const body = (await req.json()) as Partial<DbService>;
    if (!body?.service_name?.trim() || !body?.category_name?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Thiếu nhóm dịch vụ hoặc tên hạng mục.' },
        { status: 400 }
      );
    }

    const result = await saveService(body);
    return NextResponse.json(result);
  } catch (err) {
    return errorJson(err, 500);
  }
}

export async function DELETE(req: NextRequest) {
  const denied = assertAdminAuth(req);
  if (denied) return denied;

  try {
    const serviceId = await extractDeleteId(req, ['service_id', 'id']);
    if (!serviceId) {
      return NextResponse.json(
        { success: false, error: 'Thiếu service_id để xóa.' },
        { status: 400 }
      );
    }

    const result = await deleteService(serviceId);
    return NextResponse.json(result);
  } catch (err) {
    return errorJson(err, 500);
  }
}
