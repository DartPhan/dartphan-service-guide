import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_CTA_LABEL,
  getPackageSlug,
  getShowcaseSlug,
} from '../constants';
import {
  createDefaultSettings,
  createInitialLocalDatabase,
  type LocalDatabase,
} from './mock-store';

if (typeof window !== 'undefined') {
  throw new Error('src/lib/server/local-db.ts can only be imported on the server');
}

const LOCAL_DATA_DIR = path.join(process.cwd(), '.local-data');
const LOCAL_DB_PATH = path.join(LOCAL_DATA_DIR, 'db.json');

const globalForDb = globalThis as unknown as {
  __dartphanDbWriteQueue?: Promise<unknown>;
};

function normalizeDatabase(raw: Partial<LocalDatabase>): LocalDatabase {
  const defaults = createInitialLocalDatabase();
  const defaultSettings = createDefaultSettings();

  const existingSettings = Array.isArray(raw.settings) ? raw.settings : [];
  const existingKeys = new Set(existingSettings.map((s) => s.setting_key));
  const mergedSettings = [...existingSettings];
  defaultSettings.forEach((def) => {
    if (!existingKeys.has(def.setting_key)) {
      mergedSettings.push(def);
    }
  });

  const packages = (Array.isArray(raw.packages) ? raw.packages : defaults.packages).map((p) => ({
    ...p,
    slug: getPackageSlug(p),
    cta_label: p.cta_label ?? DEFAULT_CTA_LABEL,
    is_featured: typeof p.is_featured === 'boolean' ? p.is_featured : false,
    is_popular: typeof p.is_popular === 'boolean' ? p.is_popular : false,
    sort_order: typeof p.sort_order === 'number' ? p.sort_order : 100,
    status: p.status || 'Active',
  }));

  const services = (Array.isArray(raw.services) ? raw.services : defaults.services).map((s) => ({
    ...s,
    sort_order: typeof s.sort_order === 'number' ? s.sort_order : 100,
    status: s.status || 'Active',
  }));

  const showcases = (Array.isArray(raw.showcases) ? raw.showcases : defaults.showcases).map((sh) => ({
    ...sh,
    slug: getShowcaseSlug(sh),
    role: sh.role || '',
    industry: sh.industry || '',
    project_year: sh.project_year || '',
    sort_order: typeof sh.sort_order === 'number' ? sh.sort_order : 100,
  }));

  const contacts = Array.isArray(raw.contacts) ? raw.contacts : [];
  const quotations = Array.isArray(raw.quotations) ? raw.quotations : [];
  const briefLogs = Array.isArray(raw.brief_logs) ? raw.brief_logs : [];

  const existingCounter = Number(raw.lead_counter || 0);
  const maxSeenLead = briefLogs.reduce((max, row) => {
    const m = String(row.lead_id || '').match(/(\d+)$/);
    return m ? Math.max(max, Number(m[1])) : max;
  }, 0);

  return {
    settings: mergedSettings,
    packages,
    services,
    showcases,
    contacts,
    quotations,
    brief_logs: briefLogs,
    lead_counter: Math.max(existingCounter, maxSeenLead),
  };
}

function writeDatabaseAtomic(db: LocalDatabase): void {
  fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
  const tmpPath = `${LOCAL_DB_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, LOCAL_DB_PATH);
}

export function readLocalDatabase(): LocalDatabase {
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const seeded = createInitialLocalDatabase();
    writeDatabaseAtomic(seeded);
    return seeded;
  }

  try {
    const content = fs.readFileSync(LOCAL_DB_PATH, 'utf8');
    const parsed = JSON.parse(content) as Partial<LocalDatabase>;
    return normalizeDatabase(parsed);
  } catch {
    const seeded = createInitialLocalDatabase();
    writeDatabaseAtomic(seeded);
    return seeded;
  }
}

export async function mutateLocalDatabase<T>(
  mutator: (db: LocalDatabase) => T | Promise<T>
): Promise<T> {
  const prev = globalForDb.__dartphanDbWriteQueue || Promise.resolve();
  const next = prev.then(async () => {
    const db = readLocalDatabase();
    const result = await mutator(db);
    writeDatabaseAtomic(db);
    return result;
  });

  globalForDb.__dartphanDbWriteQueue = next.catch(() => undefined);
  return next;
}
