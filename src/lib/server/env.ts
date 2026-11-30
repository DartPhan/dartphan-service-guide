import crypto from 'node:crypto';

if (typeof window !== 'undefined') {
  throw new Error('src/lib/server/env.ts can only be imported on the server');
}

export const ADMIN_COOKIE_NAME = 'dartphan_admin_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const PIN_MAX_ATTEMPTS = 5;
const PIN_LOCK_MS = 15 * 60 * 1000;

interface RateLimitEntry {
  attempts: number;
  lockedUntil: number;
}

const globalForAuth = globalThis as unknown as {
  __dartphanPinRateLimit?: Map<string, RateLimitEntry>;
};

function getRateLimitStore(): Map<string, RateLimitEntry> {
  if (!globalForAuth.__dartphanPinRateLimit) {
    globalForAuth.__dartphanPinRateLimit = new Map();
  }
  return globalForAuth.__dartphanPinRateLimit;
}

export function getSupabaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
}

export function getSupabaseAnonKey(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
}

export function getSupabaseServiceRoleKey(): string {
  return (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
}

export function isSupabaseReadConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey());
}

export function isSupabaseWriteConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseServiceRoleKey());
}

export function getAdminPin(): string {
  const configured = (process.env.ADMIN_PIN || '').trim();
  if (configured) return configured;
  if (!process.env.VERCEL) return '1123';
  return '';
}

export function getAdminSessionSecret(): string {
  const configured = (process.env.ADMIN_SESSION_SECRET || '').trim();
  if (configured) return configured;
  const pinSeed = getAdminPin() || 'dartphan';
  return crypto
    .createHash('sha256')
    .update(`dartphan-local-session-key:${pinSeed}`)
    .digest('hex');
}

export function verifyAdminPin(pin: string | null | undefined): boolean {
  const expected = getAdminPin();
  const actual = String(pin || '').trim();
  if (!expected || !actual) return false;
  const a = Buffer.from(actual, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function signAdminSessionToken(): string {
  const secret = getAdminSessionSecret();
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', iat: now, exp: now + SESSION_TTL_MS }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | null | undefined): boolean {
  const raw = String(token || '').trim();
  if (!raw || !raw.includes('.')) return false;
  const [payloadPart, sigPart] = raw.split('.');
  if (!payloadPart || !sigPart) return false;

  const secret = getAdminSessionSecret();
  const expectedSig = crypto.createHmac('sha256', secret).update(payloadPart).digest('base64url');

  const actualBuf = Buffer.from(sigPart, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (actualBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(actualBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadPart, 'base64url').toString('utf8')
    ) as { role?: string; exp?: number };
    if (decoded.role !== 'admin') return false;
    if (!decoded.exp || decoded.exp < Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

export function checkPinRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const store = getRateLimitStore();
  const entry = store.get(ip);
  if (!entry) return { allowed: true, retryAfterSeconds: 0 };

  const now = Date.now();
  if (entry.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((entry.lockedUntil - now) / 1000),
    };
  }

  if (entry.lockedUntil > 0 && entry.lockedUntil <= now) {
    store.delete(ip);
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedPinAttempt(ip: string): {
  locked: boolean;
  remainingAttempts: number;
  retryAfterSeconds: number;
} {
  const store = getRateLimitStore();
  const now = Date.now();
  const current = store.get(ip);
  const attempts = (current && current.lockedUntil <= now ? current.attempts : current?.attempts || 0) + 1;

  if (attempts >= PIN_MAX_ATTEMPTS) {
    store.set(ip, { attempts, lockedUntil: now + PIN_LOCK_MS });
    return {
      locked: true,
      remainingAttempts: 0,
      retryAfterSeconds: Math.ceil(PIN_LOCK_MS / 1000),
    };
  }

  store.set(ip, { attempts, lockedUntil: 0 });
  return {
    locked: false,
    remainingAttempts: PIN_MAX_ATTEMPTS - attempts,
    retryAfterSeconds: 0,
  };
}

export function clearPinAttempts(ip: string): void {
  getRateLimitStore().delete(ip);
}

export function getResendApiKey(): string {
  return (process.env.RESEND_API_KEY || '').trim();
}

export function getOwnerEmail(): string {
  return (process.env.OWNER_EMAIL || 'd.artphan@gmail.com').trim();
}

export function getTelegramBotToken(): string {
  return (process.env.TELEGRAM_BOT_TOKEN || '').trim();
}

export function getTelegramChatId(): string {
  return (process.env.TELEGRAM_CHAT_ID || '').trim();
}
