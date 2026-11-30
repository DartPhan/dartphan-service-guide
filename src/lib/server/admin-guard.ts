import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from './env';

export function getClientIp(req: NextRequest): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return 'local';
}

export function isAdminRequest(req: NextRequest): boolean {
  const cookieVal = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(cookieVal);
}

export function assertAdminAuth(req: NextRequest): NextResponse | null {
  if (!isAdminRequest(req)) {
    return NextResponse.json(
      {
        success: false,
        error: 'Phiên chỉnh sửa chưa được mở khóa hoặc đã hết hạn. Vui lòng nhập lại mã PIN.',
      },
      { status: 401 }
    );
  }
  return null;
}

export async function extractDeleteId(
  req: NextRequest,
  paramKeys: string[]
): Promise<string> {
  const url = new URL(req.url);
  for (const key of paramKeys) {
    const val = url.searchParams.get(key);
    if (val && val.trim()) return val.trim();
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    for (const key of paramKeys) {
      const val = body?.[key];
      if (typeof val === 'string' && val.trim()) return val.trim();
    }
  } catch {
    // Empty or non-JSON body on DELETE is valid when ID is in query string
  }

  return '';
}

export function errorJson(err: unknown, status = 500): NextResponse {
  const message = err instanceof Error ? err.message : 'Lỗi máy chủ không xác định.';
  return NextResponse.json({ success: false, error: message }, { status });
}
