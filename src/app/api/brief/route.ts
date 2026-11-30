import { NextRequest, NextResponse } from 'next/server';
import { errorJson } from '@/lib/server/admin-guard';
import { sanitizeBriefPayload, submitBrief } from '@/lib/server/data-service';
import type { BriefSubmitPayload } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<BriefSubmitPayload>;
    const payload = sanitizeBriefPayload(body || {});

    // Honeypot anti-spam trap
    if (payload.website_url) {
      return NextResponse.json(
        {
          success: false,
          error: 'Yêu cầu không hợp lệ.',
        },
        { status: 400 }
      );
    }

    if (!payload.client_name) {
      return NextResponse.json(
        {
          success: false,
          error: 'Vui lòng nhập tên của bạn.',
        },
        { status: 400 }
      );
    }

    if (!payload.phone_zalo) {
      return NextResponse.json(
        {
          success: false,
          error: 'Vui lòng nhập kênh liên hệ (Telegram / SĐT / FB).',
        },
        { status: 400 }
      );
    }

    if (payload.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Địa chỉ email chưa đúng định dạng.',
        },
        { status: 400 }
      );
    }

    if (!payload.interested_service) {
      return NextResponse.json(
        {
          success: false,
          error: 'Vui lòng chọn ít nhất 1 nhu cầu thiết kế.',
        },
        { status: 400 }
      );
    }

    const result = await submitBrief(payload);
    return NextResponse.json(result);
  } catch (err) {
    return errorJson(err, 500);
  }
}
