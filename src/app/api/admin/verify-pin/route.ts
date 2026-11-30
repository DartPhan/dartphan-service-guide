import { NextRequest, NextResponse } from 'next/server';
import { errorJson, getClientIp } from '@/lib/server/admin-guard';
import {
  ADMIN_COOKIE_NAME,
  checkPinRateLimit,
  clearPinAttempts,
  recordFailedPinAttempt,
  signAdminSessionToken,
  verifyAdminPin,
} from '@/lib/server/env';

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkPinRateLimit(ip);
    if (!limit.allowed) {
      const mins = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60));
      return NextResponse.json(
        {
          ok: false,
          locked: true,
          error: `Nhập sai PIN quá 5 lần. Vui lòng thử lại sau ${mins} phút.`,
        },
        { status: 429 }
      );
    }

    const body = (await req.json()) as { pin?: string };
    const ok = verifyAdminPin(body?.pin);

    if (!ok) {
      const failState = recordFailedPinAttempt(ip);
      if (failState.locked) {
        return NextResponse.json(
          {
            ok: false,
            locked: true,
            error: 'Nhập sai PIN quá 5 lần liên tiếp. Khóa tạm thời trong 15 phút.',
          },
          { status: 429 }
        );
      }
      return NextResponse.json(
        {
          ok: false,
          remainingAttempts: failState.remainingAttempts,
          error: `Mã PIN không chính xác (còn ${failState.remainingAttempts} lần thử).`,
        },
        { status: 401 }
      );
    }

    clearPinAttempts(ip);
    const token = signAdminSessionToken();
    const res = NextResponse.json({ ok: true });
    res.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    return errorJson(err, 400);
  }
}
