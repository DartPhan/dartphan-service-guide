import { NextRequest, NextResponse } from 'next/server';
import { assertAdminAuth, errorJson } from '@/lib/server/admin-guard';
import { saveSettings } from '@/lib/server/data-service';

export async function POST(req: NextRequest) {
  const denied = assertAdminAuth(req);
  if (denied) return denied;

  try {
    const raw = (await req.json()) as Record<string, unknown>;
    const source =
      raw && typeof raw.updates === 'object' && raw.updates !== null && !Array.isArray(raw.updates)
        ? (raw.updates as Record<string, unknown>)
        : raw;

    const updates: Record<string, string> = {};
    for (const [k, v] of Object.entries(source || {})) {
      if (k && typeof v !== 'undefined') {
        updates[k] = String(v ?? '');
      }
    }

    const result = await saveSettings(updates);
    return NextResponse.json(result);
  } catch (err) {
    return errorJson(err, 500);
  }
}
