import { Resend } from 'resend';
import {
  DEFAULT_CTA_LABEL,
  buildBriefMessage,
  getPackageSlug,
  getShowcaseSlug,
} from '../constants';
import type {
  BootstrapPayload,
  BriefSubmitPayload,
  BriefSubmitResponse,
  DbBriefLog,
  DbContact,
  DbPackage,
  DbQuotation,
  DbService,
  DbSetting,
  DbShowcase,
} from '../types';
import {
  getOwnerEmail,
  getResendApiKey,
  getTelegramBotToken,
  getTelegramChatId,
  isSupabaseReadConfigured,
  isSupabaseWriteConfigured,
} from './env';
import { mutateLocalDatabase, readLocalDatabase } from './local-db';
import { createAdminSupabaseClient, createPublicSupabaseClient } from './supabase';

if (typeof window !== 'undefined') {
  throw new Error('src/lib/server/data-service.ts can only be imported on the server');
}

function nextIdFromIds(ids: string[], prefix: string, padLen: number): string {
  let maxNum = 0;
  for (const rawId of ids) {
    const val = String(rawId || '').trim();
    if (val.startsWith(prefix)) {
      const n = parseInt(val.slice(prefix.length), 10);
      if (!Number.isNaN(n) && n > maxNum) {
        maxNum = n;
      }
    }
  }
  return prefix + String(maxNum + 1).padStart(padLen, '0');
}

function getVietnamDateParts(now = new Date()): { year: number; dateStr: string } {
  const dateStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const year = Number(dateStr.slice(0, 4)) || now.getFullYear();
  return { year, dateStr };
}

function isActiveStatus(status: string | undefined | null): boolean {
  return String(status || 'Active').trim().toLowerCase() !== 'inactive';
}

function isMissingColumnError(
  err: { code?: string; message?: string } | null | undefined,
  columnNames: string[]
): boolean {
  if (!err) return false;
  const msg = String(err.message || '').toLowerCase();
  if (err.code === '42703' || err.code === 'PGRST204') return true;
  return (
    columnNames.some((col) => msg.includes(col.toLowerCase())) &&
    (msg.includes('column') || msg.includes('schema cache'))
  );
}

function sortPackages(list: DbPackage[]): DbPackage[] {
  return [...list].sort((a, b) => {
    const diff = (a.sort_order ?? 100) - (b.sort_order ?? 100);
    return diff !== 0 ? diff : a.package_id.localeCompare(b.package_id);
  });
}

function sortServices(list: DbService[]): DbService[] {
  return [...list].sort((a, b) => {
    const diff = (a.sort_order ?? 100) - (b.sort_order ?? 100);
    return diff !== 0 ? diff : a.service_id.localeCompare(b.service_id);
  });
}

function sortShowcases(list: DbShowcase[]): DbShowcase[] {
  return [...list].sort((a, b) => {
    const diff = (a.sort_order ?? 100) - (b.sort_order ?? 100);
    return diff !== 0 ? diff : a.showcase_id.localeCompare(b.showcase_id);
  });
}

export interface BootstrapOptions {
  includeInactive?: boolean;
}

export async function getBootstrapData(
  options: BootstrapOptions = {}
): Promise<BootstrapPayload> {
  const includeInactive = Boolean(options.includeInactive);

  if (!isSupabaseReadConfigured()) {
    const db = readLocalDatabase();
    const sortedServices = sortServices(db.services);
    const sortedPackages = sortPackages(db.packages);

    return {
      settings: [...db.settings],
      services: includeInactive
        ? sortedServices
        : sortedServices.filter((s) => isActiveStatus(s.status)),
      packages: includeInactive
        ? sortedPackages
        : sortedPackages.filter((p) => isActiveStatus(p.status)),
      showcases: sortShowcases(db.showcases),
      data_source: 'local',
    };
  }

  const supabase = createPublicSupabaseClient();
  const [settingsRes, servicesRes, packagesRes, showcasesRes] = await Promise.all([
    supabase.from('db_settings').select('*'),
    supabase
      .from('db_services')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('service_id', { ascending: true }),
    supabase
      .from('db_packages')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('package_id', { ascending: true }),
    supabase
      .from('db_showcase')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('showcase_id', { ascending: true }),
  ]);

  if (settingsRes.error) throw new Error(settingsRes.error.message);
  if (servicesRes.error) throw new Error(servicesRes.error.message);
  if (packagesRes.error) throw new Error(packagesRes.error.message);
  if (showcasesRes.error) throw new Error(showcasesRes.error.message);

  const allServices = (servicesRes.data || []) as DbService[];
  const allPackages = ((packagesRes.data || []) as DbPackage[]).map((p) => ({
    ...p,
    slug: getPackageSlug(p),
    cta_label: p.cta_label ?? DEFAULT_CTA_LABEL,
    is_featured: Boolean(p.is_featured),
    is_popular: Boolean(p.is_popular),
  }));
  const allShowcases = ((showcasesRes.data || []) as DbShowcase[]).map((sh) => ({
    ...sh,
    slug: getShowcaseSlug(sh),
  }));

  return {
    settings: (settingsRes.data || []) as DbSetting[],
    services: includeInactive
      ? sortServices(allServices)
      : sortServices(allServices).filter((s) => isActiveStatus(s.status)),
    packages: includeInactive
      ? sortPackages(allPackages)
      : sortPackages(allPackages).filter((p) => isActiveStatus(p.status)),
    showcases: sortShowcases(allShowcases),
    data_source: 'supabase',
  };
}

export function sanitizeBriefPayload(raw: Partial<BriefSubmitPayload>): BriefSubmitPayload {
  const clean = (val: unknown, maxLen: number) =>
    String(val ?? '')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .trim()
      .slice(0, maxLen);

  return {
    client_name: clean(raw.client_name, 120),
    phone_zalo: clean(raw.phone_zalo, 120),
    brand_name: clean(raw.brand_name, 160),
    email: clean(raw.email, 160),
    selected_categories: clean(raw.selected_categories, 400),
    interested_service: clean(raw.interested_service, 600),
    timeline_range: clean(raw.timeline_range, 160),
    budget: clean(raw.budget, 160),
    notes: clean(raw.notes, 2000),
    website_url: clean(raw.website_url, 200),
  };
}

async function sendBriefNotifications(
  leadId: string,
  data: BriefSubmitPayload,
  finalMsg: string
): Promise<string | undefined> {
  const warnings: string[] = [];

  // 1. Optional Resend Email Notification
  const resendApiKey = getResendApiKey();
  const ownerEmail = getOwnerEmail();
  if (resendApiKey && ownerEmail) {
    try {
      const resend = new Resend(resendApiKey);
      const { error } = await resend.emails.send({
        from: 'd.artphan Service Guide <onboarding@resend.dev>',
        to: [ownerEmail],
        subject: `[d.artphan] Brief mới (${leadId}): ${data.client_name || 'Khách hàng'}`,
        text: `${finalMsg}\n\n---\nKênh liên hệ khách để lại: ${data.phone_zalo || ''}\nEmail: ${data.email || ''}`,
      });
      if (error) {
        warnings.push('Gửi email thông báo gặp sự cố');
      }
    } catch {
      warnings.push('Gửi email thông báo gặp sự cố');
    }
  }

  // 2. Telegram Bot API Notification (Ready for Production, Local Console Fallback)
  const tgToken = getTelegramBotToken();
  const tgChatId = getTelegramChatId();
  const tgText = `${finalMsg}\n\n• Kênh liên hệ: ${data.phone_zalo || ''}${data.email ? `\n• Email: ${data.email}` : ''}`;

  if (tgToken && tgChatId) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: tgChatId,
          text: tgText,
        }),
      });
      if (!res.ok) {
        warnings.push('Gửi thông báo Telegram chưa thành công');
      }
    } catch {
      warnings.push('Gửi thông báo Telegram chưa thành công');
    }
  } else {
    console.info(`[d.artphan Local Brief Log] ${leadId} | ${data.client_name} (${data.phone_zalo})`);
  }

  return warnings.length ? `${warnings.join('; ')}, nhưng hồ sơ Brief đã được lưu an toàn.` : undefined;
}

export async function submitBrief(rawPayload: BriefSubmitPayload): Promise<BriefSubmitResponse> {
  const payload = sanitizeBriefPayload(rawPayload);
  if (!payload.client_name || !payload.phone_zalo || !payload.interested_service) {
    throw new Error('Thiếu thông tin bắt buộc: Tên, kênh liên hệ hoặc nhu cầu thiết kế.');
  }

  const { year, dateStr } = getVietnamDateParts();
  const leadPrefix = `LEAD-${year}-`;
  const selectedItemsStr = payload.interested_service.trim() || 'Tư vấn chung';
  const timelineAndBudget =
    [
      payload.timeline_range ? `Thời gian: ${payload.timeline_range}` : '',
      payload.budget ? `Ngân sách: ${payload.budget}` : '',
    ]
      .filter(Boolean)
      .join(' | ') || 'Chưa rõ';

  if (!isSupabaseWriteConfigured()) {
    if (isSupabaseReadConfigured()) {
      throw new Error('Thiếu SUPABASE_SERVICE_ROLE_KEY trên server để lưu hồ sơ Brief.');
    }

    const { quoteId, finalMsg } = await mutateLocalDatabase((db) => {
      const contactId = nextIdFromIds(
        db.contacts.map((c) => c.contact_id),
        'CON-',
        3
      );
      const nextLeadNum = (db.lead_counter || 0) + 1;
      db.lead_counter = nextLeadNum;
      const generatedQuoteId = `${leadPrefix}${String(nextLeadNum).padStart(3, '0')}`;
      const msg = buildBriefMessage(generatedQuoteId, payload);

      const contactRow: DbContact = {
        contact_id: contactId,
        client_name: payload.client_name,
        brand_name: payload.brand_name || 'Khách hàng mới',
        phone_zalo: payload.phone_zalo,
        email: payload.email,
        role_title: '',
        notes: 'Gửi từ Digital Service Guide',
        created_at: new Date().toISOString(),
      };

      const quoteRow: DbQuotation = {
        quote_id: generatedQuoteId,
        parent_quote_id: generatedQuoteId,
        version: 'V1',
        doc_type: 'BRIEF',
        issue_date: dateStr,
        valid_until: '',
        client_display: payload.brand_name || payload.client_name,
        brand_name: payload.brand_name,
        contact_id: contactId,
        interested_service: selectedItemsStr,
        pricing_model: 'Project-based',
        title: 'Brief Request',
        subtotal: 0,
        discount: 0,
        tax_note: '0% (NET)',
        tax_amount: 0,
        grand_total: 0,
        deposit_amount: 0,
        balance_amount: 0,
        status: 'Lead / Requested',
        notes: `${timelineAndBudget} | Ghi chú: ${payload.notes || ''}`,
        created_at: new Date().toISOString(),
      };

      const briefLogRow: DbBriefLog = {
        lead_id: generatedQuoteId,
        submitted_at: new Date().toISOString(),
        client_name: payload.client_name,
        contact_handle: payload.phone_zalo,
        brand_name: payload.brand_name,
        email: payload.email,
        selected_categories: payload.selected_categories,
        selected_items: selectedItemsStr,
        timeline_range: payload.timeline_range,
        budget: payload.budget,
        notes: payload.notes,
        message_template: msg,
      };

      db.contacts.push(contactRow);
      db.quotations.push(quoteRow);
      db.brief_logs.push(briefLogRow);

      return { quoteId: generatedQuoteId, finalMsg: msg };
    });

    const notificationWarning = await sendBriefNotifications(quoteId, payload, finalMsg);

    return {
      success: true,
      lead_id: quoteId,
      message_template: finalMsg,
      notification_warning: notificationWarning,
    };
  }

  const supabase = createAdminSupabaseClient();

  const [contactsRes, seqRes] = await Promise.all([
    supabase.from('db_contacts').select('contact_id'),
    supabase.rpc('next_lead_code_seq'),
  ]);

  if (contactsRes.error) throw new Error(contactsRes.error.message);

  const contactId = nextIdFromIds(
    (contactsRes.data || []).map((r) => String(r.contact_id || '')),
    'CON-',
    3
  );

  let quoteId = '';
  if (!seqRes.error && typeof seqRes.data === 'number') {
    quoteId = `${leadPrefix}${String(seqRes.data).padStart(3, '0')}`;
  } else {
    const [quotesRes, logsRes] = await Promise.all([
      supabase.from('db_quotations').select('quote_id'),
      supabase.from('db_brief_logs').select('lead_id'),
    ]);
    if (quotesRes.error) throw new Error(quotesRes.error.message);
    if (logsRes.error) throw new Error(logsRes.error.message);
    quoteId = nextIdFromIds(
      [
        ...(quotesRes.data || []).map((r) => String(r.quote_id || '')),
        ...(logsRes.data || []).map((r) => String(r.lead_id || '')),
      ],
      leadPrefix,
      3
    );
  }

  const finalMsg = buildBriefMessage(quoteId, payload);

  const contactInsert: DbContact = {
    contact_id: contactId,
    client_name: payload.client_name,
    brand_name: payload.brand_name || 'Khách hàng mới',
    phone_zalo: payload.phone_zalo,
    email: payload.email,
    role_title: '',
    notes: 'Gửi từ Digital Service Guide',
  };

  const quotationInsert: DbQuotation = {
    quote_id: quoteId,
    parent_quote_id: quoteId,
    version: 'V1',
    doc_type: 'BRIEF',
    issue_date: dateStr,
    valid_until: '',
    client_display: payload.brand_name || payload.client_name,
    brand_name: payload.brand_name,
    contact_id: contactId,
    interested_service: selectedItemsStr,
    pricing_model: 'Project-based',
    title: 'Brief Request',
    subtotal: 0,
    discount: 0,
    tax_note: '0% (NET)',
    tax_amount: 0,
    grand_total: 0,
    deposit_amount: 0,
    balance_amount: 0,
    status: 'Lead / Requested',
    notes: `${timelineAndBudget} | Ghi chú: ${payload.notes || ''}`,
  };

  const logInsert: DbBriefLog = {
    lead_id: quoteId,
    client_name: payload.client_name,
    contact_handle: payload.phone_zalo,
    brand_name: payload.brand_name,
    email: payload.email,
    selected_categories: payload.selected_categories,
    selected_items: selectedItemsStr,
    timeline_range: payload.timeline_range,
    budget: payload.budget,
    notes: payload.notes,
    message_template: finalMsg,
  };

  const { error: contactErr } = await supabase.from('db_contacts').insert(contactInsert);
  if (contactErr) throw new Error(contactErr.message);

  const { error: quoteErr } = await supabase.from('db_quotations').insert(quotationInsert);
  if (quoteErr) throw new Error(quoteErr.message);

  const { error: logErr } = await supabase.from('db_brief_logs').insert(logInsert);
  if (logErr) throw new Error(logErr.message);

  const notificationWarning = await sendBriefNotifications(quoteId, payload, finalMsg);

  return {
    success: true,
    lead_id: quoteId,
    message_template: finalMsg,
    notification_warning: notificationWarning,
  };
}

export async function saveSettings(updates: Record<string, string>): Promise<{ success: boolean }> {
  const nowIso = new Date().toISOString();
  const entries = Object.entries(updates);

  if (!isSupabaseWriteConfigured()) {
    if (isSupabaseReadConfigured()) {
      throw new Error('Thiếu SUPABASE_SERVICE_ROLE_KEY trên server để cập nhật Settings.');
    }
    await mutateLocalDatabase((db) => {
      for (const [key, value] of entries) {
        const existing = db.settings.find((s) => s.setting_key === key);
        if (existing) {
          existing.value = value;
          existing.updated_at = nowIso;
        } else {
          db.settings.push({
            setting_key: key,
            group_name: key.startsWith('contact_') ? 'Contact' : 'WebUI',
            value,
            notes: 'Cập nhật từ Edit Mode',
            updated_at: nowIso,
          });
        }
      }
    });
    return { success: true };
  }

  const supabase = createAdminSupabaseClient();
  const keys = entries.map(([k]) => k);
  const { data: existingRows, error: fetchErr } = await supabase
    .from('db_settings')
    .select('setting_key, group_name, notes')
    .in('setting_key', keys);
  if (fetchErr) throw new Error(fetchErr.message);

  const existingMap = new Map<string, { group_name?: string; notes?: string }>();
  (existingRows || []).forEach((r) => {
    existingMap.set(String(r.setting_key), {
      group_name: r.group_name as string | undefined,
      notes: r.notes as string | undefined,
    });
  });

  const rows: DbSetting[] = entries.map(([key, value]) => {
    const existing = existingMap.get(key);
    return {
      setting_key: key,
      group_name: existing?.group_name || (key.startsWith('contact_') ? 'Contact' : 'WebUI'),
      value: String(value ?? ''),
      notes: existing?.notes ?? 'Cập nhật từ Edit Mode',
      updated_at: nowIso,
    };
  });

  const { error } = await supabase.from('db_settings').upsert(rows, { onConflict: 'setting_key' });
  if (error) throw new Error(error.message);

  return { success: true };
}

const OPTIONAL_PACKAGE_COLS = ['cta_label', 'is_featured', 'is_popular', 'slug'];

export async function savePackage(
  item: Partial<DbPackage>
): Promise<{ success: boolean; item: DbPackage; warning?: string }> {
  const computedSlug = getPackageSlug({
    package_id: item.package_id || 'new',
    package_name: String(item.package_name || ''),
    slug: item.slug,
  });

  if (!isSupabaseWriteConfigured()) {
    if (isSupabaseReadConfigured()) {
      throw new Error('Thiếu SUPABASE_SERVICE_ROLE_KEY trên server để lưu Package.');
    }

    const saved = await mutateLocalDatabase((db) => {
      const pkgId =
        item.package_id?.trim() ||
        nextIdFromIds(
          db.packages.map((p) => p.package_id),
          'PKG-',
          2
        );

      const idx = db.packages.findIndex((p) => p.package_id === pkgId);
      const prev = idx >= 0 ? db.packages[idx] : null;
      const nextSort =
        typeof item.sort_order === 'number'
          ? item.sort_order
          : prev?.sort_order ??
            (db.packages.reduce((max, p) => Math.max(max, p.sort_order ?? 100), 100) + 10);

      const row: DbPackage = {
        package_id: pkgId,
        category_name: String(item.category_name || ''),
        package_name: String(item.package_name || ''),
        slug: item.slug?.trim() || computedSlug || getPackageSlug({ package_id: pkgId, package_name: String(item.package_name || '') }),
        target_client: String(item.target_client || ''),
        base_price_vnd: String(item.base_price_vnd || ''),
        scope_rules: String(item.scope_rules || ''),
        cta_label:
          item.cta_label !== undefined
            ? String(item.cta_label)
            : prev?.cta_label ?? DEFAULT_CTA_LABEL,
        is_featured:
          typeof item.is_featured === 'boolean' ? item.is_featured : prev?.is_featured ?? false,
        is_popular:
          typeof item.is_popular === 'boolean' ? item.is_popular : prev?.is_popular ?? false,
        status: item.status || prev?.status || 'Active',
        sort_order: nextSort,
      };

      if (idx >= 0) db.packages[idx] = row;
      else db.packages.push(row);

      return row;
    });

    return { success: true, item: saved };
  }

  const supabase = createAdminSupabaseClient();
  const existingId = item.package_id?.trim() || '';
  const baseFields: Partial<DbPackage> = {
    category_name: String(item.category_name || ''),
    package_name: String(item.package_name || ''),
    target_client: String(item.target_client || ''),
    base_price_vnd: String(item.base_price_vnd || ''),
    scope_rules: String(item.scope_rules || ''),
  };
  if (item.status) baseFields.status = item.status;
  if (typeof item.sort_order === 'number') baseFields.sort_order = item.sort_order;

  const fullFields: Partial<DbPackage> = {
    ...baseFields,
    slug: item.slug?.trim() || computedSlug,
  };
  if (item.cta_label !== undefined) fullFields.cta_label = String(item.cta_label || '');
  if (typeof item.is_featured === 'boolean') fullFields.is_featured = item.is_featured;
  if (typeof item.is_popular === 'boolean') fullFields.is_popular = item.is_popular;

  if (existingId) {
    const firstTry = await supabase
      .from('db_packages')
      .update(fullFields)
      .eq('package_id', existingId)
      .select('*')
      .maybeSingle();

    if (firstTry.error && isMissingColumnError(firstTry.error, OPTIONAL_PACKAGE_COLS)) {
      const retry = await supabase
        .from('db_packages')
        .update(baseFields)
        .eq('package_id', existingId)
        .select('*')
        .maybeSingle();
      if (retry.error) throw new Error(retry.error.message);
      if (retry.data) {
        return {
          success: true,
          item: {
            ...(retry.data as DbPackage),
            slug: getPackageSlug(retry.data as DbPackage),
            cta_label: fullFields.cta_label ?? DEFAULT_CTA_LABEL,
            is_featured: Boolean(fullFields.is_featured),
            is_popular: Boolean(fullFields.is_popular),
          },
          warning: 'Một số cột mới (cta_label/is_featured/is_popular/slug) chưa có trên Supabase.',
        };
      }
    } else {
      if (firstTry.error) throw new Error(firstTry.error.message);
      if (firstTry.data) return { success: true, item: firstTry.data as DbPackage };
    }
  }

  let pkgId = existingId;
  if (!pkgId) {
    const { data, error } = await supabase.from('db_packages').select('package_id');
    if (error) throw new Error(error.message);
    pkgId = nextIdFromIds(
      (data || []).map((r) => String(r.package_id || '')),
      'PKG-',
      2
    );
  }

  const insertFirstTry = await supabase
    .from('db_packages')
    .insert({
      package_id: pkgId,
      ...fullFields,
      status: item.status || 'Active',
    })
    .select('*')
    .single();

  if (insertFirstTry.error && isMissingColumnError(insertFirstTry.error, OPTIONAL_PACKAGE_COLS)) {
    const retryInsert = await supabase
      .from('db_packages')
      .insert({
        package_id: pkgId,
        ...baseFields,
        status: item.status || 'Active',
      })
      .select('*')
      .single();
    if (retryInsert.error) throw new Error(retryInsert.error.message);
    return {
      success: true,
      item: retryInsert.data as DbPackage,
      warning: 'Một số cột mới (cta_label/is_featured/is_popular/slug) chưa có trên Supabase.',
    };
  }

  if (insertFirstTry.error) throw new Error(insertFirstTry.error.message);

  return { success: true, item: insertFirstTry.data as DbPackage };
}

export async function reorderPackages(
  items: Array<{ package_id: string; sort_order: number }>
): Promise<{ success: boolean }> {
  if (!items.length) return { success: true };

  if (!isSupabaseWriteConfigured()) {
    if (isSupabaseReadConfigured()) {
      throw new Error('Thiếu SUPABASE_SERVICE_ROLE_KEY trên server để sắp xếp gói.');
    }
    await mutateLocalDatabase((db) => {
      const orderMap = new Map(items.map((x) => [x.package_id, x.sort_order]));
      db.packages.forEach((p) => {
        const nextOrder = orderMap.get(p.package_id);
        if (typeof nextOrder === 'number') {
          p.sort_order = nextOrder;
        }
      });
    });
    return { success: true };
  }

  const supabase = createAdminSupabaseClient();
  const results = await Promise.all(
    items.map((x) =>
      supabase
        .from('db_packages')
        .update({ sort_order: x.sort_order })
        .eq('package_id', x.package_id)
    )
  );

  for (const res of results) {
    if (res.error) throw new Error(res.error.message);
  }
  return { success: true };
}

export async function deletePackage(packageId: string): Promise<{ success: boolean }> {
  if (!isSupabaseWriteConfigured()) {
    if (isSupabaseReadConfigured()) {
      throw new Error('Thiếu SUPABASE_SERVICE_ROLE_KEY trên server để xóa Package.');
    }
    await mutateLocalDatabase((db) => {
      db.packages = db.packages.filter((p) => p.package_id !== packageId);
    });
    return { success: true };
  }

  const supabase = createAdminSupabaseClient();
  const { error } = await supabase.from('db_packages').delete().eq('package_id', packageId);
  if (error) throw new Error(error.message);
  return { success: true };
}

export async function saveService(
  item: Partial<DbService>
): Promise<{ success: boolean; item: DbService }> {
  if (!isSupabaseWriteConfigured()) {
    if (isSupabaseReadConfigured()) {
      throw new Error('Thiếu SUPABASE_SERVICE_ROLE_KEY trên server để lưu Service.');
    }
    const saved = await mutateLocalDatabase((db) => {
      const srvId =
        item.service_id?.trim() ||
        nextIdFromIds(
          db.services.map((s) => s.service_id),
          'SRV-',
          3
        );

      const idx = db.services.findIndex((s) => s.service_id === srvId);
      const prev = idx >= 0 ? db.services[idx] : null;
      const row: DbService = {
        service_id: srvId,
        category_id: String(item.category_id || prev?.category_id || 'CAT-00'),
        category_name: String(item.category_name || ''),
        service_name: String(item.service_name || ''),
        unit: String(item.unit || 'Hạng mục'),
        my_rate_vnd: String(item.my_rate_vnd || ''),
        ref_price_vnd: String(item.ref_price_vnd || ''),
        client_explanation: String(item.client_explanation || ''),
        scope_notes: String(item.scope_notes || ''),
        status: item.status || prev?.status || 'Active',
        sort_order: item.sort_order ?? prev?.sort_order ?? 100,
      };

      if (idx >= 0) db.services[idx] = row;
      else db.services.push(row);

      return row;
    });

    return { success: true, item: saved };
  }

  const supabase = createAdminSupabaseClient();
  const existingId = item.service_id?.trim() || '';
  const editableFields: Partial<DbService> = {
    category_id: String(item.category_id || 'CAT-00'),
    category_name: String(item.category_name || ''),
    service_name: String(item.service_name || ''),
    unit: String(item.unit || 'Hạng mục'),
    my_rate_vnd: String(item.my_rate_vnd || ''),
    ref_price_vnd: String(item.ref_price_vnd || ''),
    client_explanation: String(item.client_explanation || ''),
    scope_notes: String(item.scope_notes || ''),
  };
  if (item.status) editableFields.status = item.status;
  if (typeof item.sort_order === 'number') editableFields.sort_order = item.sort_order;

  if (existingId) {
    const { data: updatedRow, error: updateErr } = await supabase
      .from('db_services')
      .update(editableFields)
      .eq('service_id', existingId)
      .select('*')
      .maybeSingle();

    if (updateErr) throw new Error(updateErr.message);
    if (updatedRow) return { success: true, item: updatedRow as DbService };
  }

  let srvId = existingId;
  if (!srvId) {
    const { data, error } = await supabase.from('db_services').select('service_id');
    if (error) throw new Error(error.message);
    srvId = nextIdFromIds(
      (data || []).map((r) => String(r.service_id || '')),
      'SRV-',
      3
    );
  }

  const { data: insertedRow, error: insertErr } = await supabase
    .from('db_services')
    .insert({
      service_id: srvId,
      ...editableFields,
      status: item.status || 'Active',
    })
    .select('*')
    .single();

  if (insertErr) throw new Error(insertErr.message);

  return { success: true, item: insertedRow as DbService };
}

export async function deleteService(serviceId: string): Promise<{ success: boolean }> {
  if (!isSupabaseWriteConfigured()) {
    if (isSupabaseReadConfigured()) {
      throw new Error('Thiếu SUPABASE_SERVICE_ROLE_KEY trên server để xóa Service.');
    }
    await mutateLocalDatabase((db) => {
      db.services = db.services.filter((s) => s.service_id !== serviceId);
    });
    return { success: true };
  }

  const supabase = createAdminSupabaseClient();
  const { error } = await supabase.from('db_services').delete().eq('service_id', serviceId);
  if (error) throw new Error(error.message);
  return { success: true };
}

const OPTIONAL_SHOWCASE_COLS = ['slug', 'role', 'industry', 'project_year'];

export async function saveShowcase(
  item: Partial<DbShowcase>
): Promise<{ success: boolean; item: DbShowcase; warning?: string }> {
  const computedSlug = getShowcaseSlug({
    showcase_id: item.showcase_id || 'new',
    title: String(item.title || ''),
    slug: item.slug,
  });

  if (!isSupabaseWriteConfigured()) {
    if (isSupabaseReadConfigured()) {
      throw new Error('Thiếu SUPABASE_SERVICE_ROLE_KEY trên server để lưu Showcase.');
    }
    const saved = await mutateLocalDatabase((db) => {
      const shwId =
        item.showcase_id?.trim() ||
        nextIdFromIds(
          db.showcases.map((s) => s.showcase_id),
          'SHW-',
          3
        );

      const idx = db.showcases.findIndex((s) => s.showcase_id === shwId);
      const prev = idx >= 0 ? db.showcases[idx] : null;
      const row: DbShowcase = {
        showcase_id: shwId,
        category_name: String(item.category_name || ''),
        title: String(item.title || ''),
        slug: item.slug?.trim() || computedSlug,
        description: String(item.description || ''),
        role: String(item.role ?? prev?.role ?? ''),
        industry: String(item.industry ?? prev?.industry ?? ''),
        project_year: String(item.project_year ?? prev?.project_year ?? ''),
        image_url: String(item.image_url || ''),
        sort_order: item.sort_order ?? prev?.sort_order ?? 100,
      };

      if (idx >= 0) db.showcases[idx] = row;
      else db.showcases.push(row);

      return row;
    });

    return { success: true, item: saved };
  }

  const supabase = createAdminSupabaseClient();
  const existingId = item.showcase_id?.trim() || '';
  const baseFields: Partial<DbShowcase> = {
    category_name: String(item.category_name || ''),
    title: String(item.title || ''),
    description: String(item.description || ''),
    image_url: String(item.image_url || ''),
  };
  if (typeof item.sort_order === 'number') baseFields.sort_order = item.sort_order;

  const fullFields: Partial<DbShowcase> = {
    ...baseFields,
    slug: item.slug?.trim() || computedSlug,
    role: String(item.role || ''),
    industry: String(item.industry || ''),
    project_year: String(item.project_year || ''),
  };

  if (existingId) {
    const firstTry = await supabase
      .from('db_showcase')
      .update(fullFields)
      .eq('showcase_id', existingId)
      .select('*')
      .maybeSingle();

    if (firstTry.error && isMissingColumnError(firstTry.error, OPTIONAL_SHOWCASE_COLS)) {
      const retry = await supabase
        .from('db_showcase')
        .update(baseFields)
        .eq('showcase_id', existingId)
        .select('*')
        .maybeSingle();
      if (retry.error) throw new Error(retry.error.message);
      if (retry.data) {
        return {
          success: true,
          item: {
            ...(retry.data as DbShowcase),
            slug: fullFields.slug,
            role: fullFields.role,
            industry: fullFields.industry,
            project_year: fullFields.project_year,
          },
          warning: 'Một số cột mới (slug/role/industry/project_year) chưa có trên Supabase.',
        };
      }
    } else {
      if (firstTry.error) throw new Error(firstTry.error.message);
      if (firstTry.data) return { success: true, item: firstTry.data as DbShowcase };
    }
  }

  let shwId = existingId;
  if (!shwId) {
    const { data, error } = await supabase.from('db_showcase').select('showcase_id');
    if (error) throw new Error(error.message);
    shwId = nextIdFromIds(
      (data || []).map((r) => String(r.showcase_id || '')),
      'SHW-',
      3
    );
  }

  const insertFirstTry = await supabase
    .from('db_showcase')
    .insert({
      showcase_id: shwId,
      ...fullFields,
    })
    .select('*')
    .single();

  if (insertFirstTry.error && isMissingColumnError(insertFirstTry.error, OPTIONAL_SHOWCASE_COLS)) {
    const retryInsert = await supabase
      .from('db_showcase')
      .insert({
        showcase_id: shwId,
        ...baseFields,
      })
      .select('*')
      .single();
    if (retryInsert.error) throw new Error(retryInsert.error.message);
    return {
      success: true,
      item: retryInsert.data as DbShowcase,
      warning: 'Một số cột mới (slug/role/industry/project_year) chưa có trên Supabase.',
    };
  }

  if (insertFirstTry.error) throw new Error(insertFirstTry.error.message);

  return { success: true, item: insertFirstTry.data as DbShowcase };
}

export async function deleteShowcase(showcaseId: string): Promise<{ success: boolean }> {
  if (!isSupabaseWriteConfigured()) {
    if (isSupabaseReadConfigured()) {
      throw new Error('Thiếu SUPABASE_SERVICE_ROLE_KEY trên server để xóa Showcase.');
    }
    await mutateLocalDatabase((db) => {
      db.showcases = db.showcases.filter((s) => s.showcase_id !== showcaseId);
    });
    return { success: true };
  }

  const supabase = createAdminSupabaseClient();
  const { error } = await supabase.from('db_showcase').delete().eq('showcase_id', showcaseId);
  if (error) throw new Error(error.message);
  return { success: true };
}

export async function checkDatabaseHealth(): Promise<{
  ok: boolean;
  mode: 'local' | 'supabase';
  timestamp: string;
}> {
  if (!isSupabaseReadConfigured()) {
    readLocalDatabase();
    return {
      ok: true,
      mode: 'local',
      timestamp: new Date().toISOString(),
    };
  }

  const supabase = createPublicSupabaseClient();
  const { error } = await supabase.from('db_settings').select('setting_key').limit(1);
  if (error) throw new Error(error.message);

  return {
    ok: true,
    mode: 'supabase',
    timestamp: new Date().toISOString(),
  };
}
