'use client';

import { useState } from 'react';
import {
  DEFAULT_CONTACTS,
  DEFAULT_CTA_LABEL,
  DEFAULT_FOOTER_TEXT,
  DEFAULT_HERO_SUBTITLE,
  DEFAULT_HERO_TITLE,
  FALLBACK_RANGES,
  LEGACY_HERO_SUBTITLE,
  LEGACY_HERO_TITLE,
  SLUG_MAP,
  getPackageSlug,
  getPkgCtaLabel,
  getShowcaseSlug,
  parseDeliverables,
  serializeDeliverables,
  slugify,
} from '@/lib/constants';
import type { DbPackage, DbService, DbShowcase, DeliverableItem } from '@/lib/types';
import IconPickerPopover, { type IconPickerState } from './IconPickerPopover';
import type { ToastType } from './ToastContainer';

export type EditModalConfig =
  | { kind: 'settings' }
  | { kind: 'package'; item: DbPackage | null }
  | { kind: 'service'; item: DbService | null }
  | { kind: 'showcase'; item: DbShowcase | null }
  | null;

type NonNullEditConfig = Exclude<EditModalConfig, null>;

interface EditModalProps {
  config: EditModalConfig;
  allCats: string[];
  activeCat: string;
  settingsMap: Record<string, string>;
  onClose: () => void;
  onSavedSettings: (updates: Record<string, string>) => void;
  onSavedPackage: (item: DbPackage) => void;
  onSavedService: (item: DbService) => void;
  onSavedShowcase: (item: DbShowcase) => void;
  onShowToast: (title: string, message?: string, type?: ToastType) => void;
}

function getModalKey(config: NonNullEditConfig): string {
  if (config.kind === 'settings') return 'settings';
  if (config.kind === 'package') return `package:${config.item?.package_id || 'new'}`;
  if (config.kind === 'service') return `service:${config.item?.service_id || 'new'}`;
  return `showcase:${config.item?.showcase_id || 'new'}`;
}

function EditModalForm({
  config,
  allCats,
  activeCat,
  settingsMap,
  onClose,
  onSavedSettings,
  onSavedPackage,
  onSavedService,
  onSavedShowcase,
  onShowToast,
}: Omit<EditModalProps, 'config'> & { config: NonNullEditConfig }) {
  const categoryOptions = [...new Set([...allCats, ...Object.values(SLUG_MAP)])];

  const [saving, setSaving] = useState(false);

  // Settings fields
  const [heroTitle, setHeroTitle] = useState(() => {
    const raw = settingsMap.hero_title || '';
    return !raw || raw === LEGACY_HERO_TITLE ? DEFAULT_HERO_TITLE : raw;
  });
  const [heroSubtitle, setHeroSubtitle] = useState(() => {
    const raw = settingsMap.hero_subtitle || '';
    return !raw || raw === LEGACY_HERO_SUBTITLE ? DEFAULT_HERO_SUBTITLE : raw;
  });
  const [tgUrl, setTgUrl] = useState(
    () => settingsMap.contact_telegram_url || DEFAULT_CONTACTS.telegram_url
  );
  const [tgText, setTgText] = useState(
    () => settingsMap.contact_telegram_text || DEFAULT_CONTACTS.telegram_text
  );
  const [fbUrl, setFbUrl] = useState(
    () => settingsMap.contact_facebook_url || DEFAULT_CONTACTS.facebook_url
  );
  const [fbText, setFbText] = useState(
    () => settingsMap.contact_facebook_text || DEFAULT_CONTACTS.facebook_text
  );
  const [igUrl, setIgUrl] = useState(
    () => settingsMap.contact_instagram_url || DEFAULT_CONTACTS.instagram_url
  );
  const [igText, setIgText] = useState(
    () => settingsMap.contact_instagram_text || DEFAULT_CONTACTS.instagram_text
  );
  const [email, setEmail] = useState(
    () => settingsMap.contact_email || DEFAULT_CONTACTS.email
  );
  const [zaloUrl, setZaloUrl] = useState(
    () => settingsMap.contact_zalo_url || DEFAULT_CONTACTS.zalo_url
  );
  const [zaloText, setZaloText] = useState(
    () => settingsMap.contact_zalo_text || DEFAULT_CONTACTS.zalo_text
  );
  const [footerText, setFooterText] = useState(
    () => settingsMap.footer_text || DEFAULT_FOOTER_TEXT
  );

  // Package fields
  const pkgItem = config.kind === 'package' ? config.item : null;
  const [pkgCat, setPkgCat] = useState(
    () => pkgItem?.category_name || activeCat || categoryOptions[0] || ''
  );
  const [pkgName, setPkgName] = useState(() => pkgItem?.package_name || '');
  const [pkgSlug, setPkgSlug] = useState(() => (pkgItem ? getPackageSlug(pkgItem) : ''));
  const [pkgTarget, setPkgTarget] = useState(() => pkgItem?.target_client || '');
  const [pkgPrice, setPkgPrice] = useState(() =>
    pkgItem
      ? pkgItem.base_price_vnd === 'NEED INPUT'
        ? FALLBACK_RANGES[pkgItem.package_id] || ''
        : pkgItem.base_price_vnd
      : ''
  );
  const [pkgScopeItems, setPkgScopeItems] = useState<DeliverableItem[]>(() => {
    const parsed = pkgItem ? parseDeliverables(pkgItem.scope_rules) : [];
    return parsed.length ? parsed : [{ id: 'del_init_1', icon: 'draw', text: '' }];
  });
  const [pkgCtaLabel, setPkgCtaLabel] = useState(() =>
    pkgItem ? getPkgCtaLabel(pkgItem) : DEFAULT_CTA_LABEL
  );
  const [pkgIsFeatured, setPkgIsFeatured] = useState(() => Boolean(pkgItem?.is_featured));
  const [pkgIsPopular, setPkgIsPopular] = useState(() => Boolean(pkgItem?.is_popular));
  const [pkgStatus, setPkgStatus] = useState(() => pkgItem?.status || 'Active');
  const [iconPicker, setIconPicker] = useState<IconPickerState | null>(null);

  // Service fields
  const srvItem = config.kind === 'service' ? config.item : null;
  const [srvCat, setSrvCat] = useState(
    () => srvItem?.category_name || activeCat || categoryOptions[0] || ''
  );
  const [srvName, setSrvName] = useState(() => srvItem?.service_name || '');
  const [srvUnit, setSrvUnit] = useState(() => srvItem?.unit || 'Mẫu');
  const [srvRate, setSrvRate] = useState(() =>
    srvItem ? (srvItem.my_rate_vnd === 'NEED INPUT' ? '' : srvItem.my_rate_vnd) : ''
  );
  const [srvDesc, setSrvDesc] = useState(() => srvItem?.client_explanation || '');
  const [srvScope, setSrvScope] = useState(() => srvItem?.scope_notes || '');
  const [srvStatus, setSrvStatus] = useState(() => srvItem?.status || 'Active');

  // Showcase fields
  const shwItem = config.kind === 'showcase' ? config.item : null;
  const [shwCat, setShwCat] = useState(
    () => shwItem?.category_name || activeCat || categoryOptions[0] || ''
  );
  const [shwTitle, setShwTitle] = useState(() => shwItem?.title || '');
  const [shwSlug, setShwSlug] = useState(() => (shwItem ? getShowcaseSlug(shwItem) : ''));
  const [shwRole, setShwRole] = useState(() => shwItem?.role || '');
  const [shwIndustry, setShwIndustry] = useState(() => shwItem?.industry || '');
  const [shwYear, setShwYear] = useState(() => shwItem?.project_year || '');
  const [shwDesc, setShwDesc] = useState(() => shwItem?.description || '');
  const [shwImg, setShwImg] = useState(() => shwItem?.image_url || '');

  const title =
    config.kind === 'settings'
      ? 'Sửa thông tin chung & 5 kênh liên hệ'
      : config.kind === 'package'
        ? config.item
          ? 'Cấu hình Gói dịch vụ'
          : 'Thêm Gói dịch vụ mới'
        : config.kind === 'service'
          ? config.item
            ? 'Sửa hạng mục lẻ'
            : 'Thêm hạng mục lẻ'
          : config.item
            ? 'Sửa dự án Showcase'
            : 'Thêm dự án Showcase';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const headers = { 'Content-Type': 'application/json' };

      if (config.kind === 'settings') {
        const payload: Record<string, string> = {
          hero_title: heroTitle.trim(),
          hero_subtitle: heroSubtitle.trim(),
          contact_telegram_url: tgUrl.trim(),
          contact_telegram_text: tgText.trim(),
          contact_facebook_url: fbUrl.trim(),
          contact_facebook_text: fbText.trim(),
          contact_instagram_url: igUrl.trim(),
          contact_instagram_text: igText.trim(),
          contact_email: email.trim(),
          contact_zalo_url: zaloUrl.trim(),
          contact_zalo_text: zaloText.trim(),
          footer_text: footerText.trim(),
        };

        const res = await fetch('/api/admin/settings', {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as { success?: boolean; error?: string };
        if (!res.ok || !data.success) throw new Error(data.error || 'Không thể lưu thông tin.');

        onSavedSettings(payload);
        onClose();
        onShowToast('Đã lưu thông tin & 5 kênh liên hệ', 'Dữ liệu đã được cập nhật.', 'success');
      } else if (config.kind === 'package') {
        const payload = {
          package_id: config.item?.package_id || '',
          category_name: pkgCat,
          package_name: pkgName.trim(),
          slug: slugify(pkgSlug.trim() || pkgName.trim()),
          target_client: pkgTarget.replace(/\s+$/, ''),
          base_price_vnd: pkgPrice.trim(),
          scope_rules: serializeDeliverables(pkgScopeItems),
          cta_label: pkgCtaLabel.trim() || DEFAULT_CTA_LABEL,
          is_featured: pkgIsFeatured,
          is_popular: pkgIsPopular,
          status: pkgStatus,
          sort_order: config.item?.sort_order,
        };

        const res = await fetch('/api/admin/packages', {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as {
          success?: boolean;
          item?: DbPackage;
          warning?: string;
          error?: string;
        };
        if (!res.ok || !data.success || !data.item) {
          throw new Error(data.error || 'Không thể lưu gói dịch vụ.');
        }

        onSavedPackage(data.item);
        onClose();
        onShowToast('Đã lưu gói dịch vụ', data.item.package_name, 'success');
        if (data.warning) {
          onShowToast('Lưu ý cấu trúc Supabase', data.warning, 'warning');
        }
      } else if (config.kind === 'service') {
        const payload = {
          service_id: config.item?.service_id || '',
          category_id: config.item?.category_id || 'CAT-00',
          category_name: srvCat,
          service_name: srvName.trim(),
          unit: srvUnit.trim() || 'Hạng mục',
          my_rate_vnd: srvRate.trim(),
          ref_price_vnd: config.item?.ref_price_vnd || '',
          client_explanation: srvDesc.trim(),
          scope_notes: srvScope.trim(),
          status: srvStatus,
        };

        const res = await fetch('/api/admin/services', {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as {
          success?: boolean;
          item?: DbService;
          error?: string;
        };
        if (!res.ok || !data.success || !data.item) {
          throw new Error(data.error || 'Không thể lưu hạng mục lẻ.');
        }

        onSavedService(data.item);
        onClose();
        onShowToast('Đã lưu hạng mục lẻ', data.item.service_name, 'success');
      } else if (config.kind === 'showcase') {
        const payload = {
          showcase_id: config.item?.showcase_id || '',
          category_name: shwCat,
          title: shwTitle.trim(),
          slug: slugify(shwSlug.trim() || shwTitle.trim()),
          role: shwRole.trim(),
          industry: shwIndustry.trim(),
          project_year: shwYear.trim(),
          description: shwDesc.trim(),
          image_url: shwImg.trim(),
        };

        const res = await fetch('/api/admin/showcases', {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as {
          success?: boolean;
          item?: DbShowcase;
          warning?: string;
          error?: string;
        };
        if (!res.ok || !data.success || !data.item) {
          throw new Error(data.error || 'Không thể lưu dự án Showcase.');
        }

        onSavedShowcase(data.item);
        onClose();
        onShowToast('Đã lưu dự án Showcase', data.item.title, 'success');
        if (data.warning) {
          onShowToast('Lưu ý cấu trúc Supabase', data.warning, 'warning');
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Lỗi không xác định';
      onShowToast('Lỗi khi lưu', message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-card">
      <div className="modal-head">
        <h3 id="emTitle">{title}</h3>
        <button type="button" className="icon-btn" onClick={onClose}>
          <span className="ms">close</span>
        </button>
      </div>

      <form id="emForm" onSubmit={handleSubmit}>
        <div className="modal-body" id="emBody">
          {config.kind === 'settings' ? (
            <>
              <div className="field">
                <label>Tiêu đề chính Trang chủ (Hero Title)</label>
                <input
                  id="eHeroTitle"
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Mô tả ngắn Trang chủ (tối đa 15 từ)</label>
                <textarea
                  id="eHeroSub"
                  rows={2}
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Link Telegram</label>
                  <input
                    id="eTgUrl"
                    value={tgUrl}
                    onChange={(e) => setTgUrl(e.target.value)}
                    placeholder="https://t.me/..."
                  />
                </div>
                <div className="field">
                  <label>Mô tả Telegram</label>
                  <input
                    id="eTgTxt"
                    value={tgText}
                    onChange={(e) => setTgText(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Link Facebook / Messenger</label>
                  <input
                    id="eFbUrl"
                    value={fbUrl}
                    onChange={(e) => setFbUrl(e.target.value)}
                    placeholder="https://www.facebook.com/..."
                  />
                </div>
                <div className="field">
                  <label>Mô tả Facebook</label>
                  <input
                    id="eFbTxt"
                    value={fbText}
                    onChange={(e) => setFbText(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Link Instagram</label>
                  <input
                    id="eIgUrl"
                    value={igUrl}
                    onChange={(e) => setIgUrl(e.target.value)}
                    placeholder="https://www.instagram.com/..."
                  />
                </div>
                <div className="field">
                  <label>Mô tả Instagram</label>
                  <input
                    id="eIgTxt"
                    value={igText}
                    onChange={(e) => setIgText(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label>Email liên hệ</label>
                <input id="eEmail" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Link Zalo</label>
                  <input
                    id="eZaloUrl"
                    value={zaloUrl}
                    onChange={(e) => setZaloUrl(e.target.value)}
                    placeholder="https://zalo.me/..."
                  />
                </div>
                <div className="field">
                  <label>Nhãn hiển thị Zalo</label>
                  <input
                    id="eZaloTxt"
                    value={zaloText}
                    onChange={(e) => setZaloText(e.target.value)}
                  />
                </div>
              </div>
              <div className="field">
                <label>Dòng chân trang (Footer)</label>
                <input
                  id="eFooter"
                  value={footerText}
                  onChange={(e) => setFooterText(e.target.value)}
                />
              </div>
            </>
          ) : null}

          {config.kind === 'package' ? (
            <>
              <div className="form-grid">
                <div className="field">
                  <label>Nhóm dịch vụ</label>
                  <select id="ePkgCat" value={pkgCat} onChange={(e) => setPkgCat(e.target.value)}>
                    {categoryOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Trạng thái</label>
                  <select
                    id="ePkgStatus"
                    value={pkgStatus}
                    onChange={(e) => setPkgStatus(e.target.value)}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive (Ẩn khỏi khách)</option>
                  </select>
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Tên gói *</label>
                  <input
                    id="ePkgName"
                    required
                    value={pkgName}
                    onChange={(e) => setPkgName(e.target.value)}
                    placeholder="VD: Standard Identity"
                  />
                </div>
                <div className="field">
                  <label>Slug URL (?pkg=...)</label>
                  <input
                    id="ePkgSlug"
                    value={pkgSlug}
                    onChange={(e) => setPkgSlug(e.target.value)}
                    placeholder="tu-dong-tao-neu-bo-trong"
                  />
                </div>
              </div>
              <div className="form-grid">
                <label className="modal-check-item">
                  <input
                    type="checkbox"
                    checked={pkgIsFeatured}
                    onChange={(e) => setPkgIsFeatured(e.target.checked)}
                  />
                  <span>⚡ Gắn nhãn Đề xuất (viền xanh)</span>
                </label>
                <label className="modal-check-item">
                  <input
                    type="checkbox"
                    checked={pkgIsPopular}
                    onChange={(e) => setPkgIsPopular(e.target.checked)}
                  />
                  <span>★ Hiện trong tab Phổ biến nhất</span>
                </label>
              </div>
              <div className="field">
                <label>Đối tượng phù hợp</label>
                <textarea
                  id="ePkgTarget"
                  rows={2}
                  value={pkgTarget}
                  onChange={(e) => setPkgTarget(e.target.value)}
                  placeholder="VD: Thương hiệu đang mở rộng quy mô"
                />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Khung giá gói (nhập khoảng giá hoặc số)</label>
                  <input
                    id="ePkgPrice"
                    value={pkgPrice}
                    onChange={(e) => setPkgPrice(e.target.value)}
                    placeholder="VD: Từ 15 – 25 triệu"
                  />
                </div>
                <div className="field">
                  <label>Chữ trên nút CTA</label>
                  <input
                    id="ePkgCta"
                    value={pkgCtaLabel}
                    onChange={(e) => setPkgCtaLabel(e.target.value)}
                    placeholder={DEFAULT_CTA_LABEL}
                  />
                </div>
              </div>
              <div className="field">
                <label>
                  <span>Kết quả bàn giao (Deliverables)</span>
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ padding: '3px 9px', fontSize: 11.5 }}
                    onClick={() =>
                      setPkgScopeItems((prev) => [
                        ...prev,
                        { id: `del_m_${Date.now()}_${prev.length}`, icon: 'widgets', text: '' },
                      ])
                    }
                  >
                    + Thêm dòng
                  </button>
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {pkgScopeItems.map((it, idx) => (
                    <div key={it.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                      <button
                        type="button"
                        className="feat-icon feat-icon-btn"
                        data-icon-trigger="1"
                        style={{ marginTop: 4 }}
                        title={`Đổi icon (${it.icon})`}
                        aria-label="Đổi icon hạng mục"
                        onClick={(e) => {
                          e.stopPropagation();
                          const rect = e.currentTarget.getBoundingClientRect();
                          setIconPicker((prev) =>
                            prev?.deliverableId === it.id
                              ? null
                              : { deliverableId: it.id, currentIcon: it.icon, anchorRect: rect }
                          );
                        }}
                      >
                        <span className="ms">{it.icon}</span>
                      </button>
                      <textarea
                        rows={1}
                        value={it.text}
                        onChange={(e) =>
                          setPkgScopeItems((prev) =>
                            prev.map((row, rIdx) =>
                              rIdx === idx ? { ...row, text: e.target.value } : row
                            )
                          )
                        }
                        placeholder="Nhập nội dung bàn giao..."
                      />
                      <button
                        type="button"
                        className="mini-icon-btn del"
                        style={{ marginTop: 4, flexShrink: 0 }}
                        onClick={() =>
                          setPkgScopeItems((prev) => prev.filter((_, rIdx) => rIdx !== idx))
                        }
                        title="Xóa dòng"
                      >
                        <span className="ms" style={{ fontSize: 15 }}>
                          close
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : null}

          {config.kind === 'service' ? (
            <>
              <div className="form-grid">
                <div className="field">
                  <label>Nhóm dịch vụ</label>
                  <select id="eSrvCat" value={srvCat} onChange={(e) => setSrvCat(e.target.value)}>
                    {categoryOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Trạng thái</label>
                  <select
                    id="eSrvStatus"
                    value={srvStatus}
                    onChange={(e) => setSrvStatus(e.target.value)}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive (Ẩn khỏi khách)</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label>Tên hạng mục *</label>
                <input
                  id="eSrvName"
                  required
                  value={srvName}
                  onChange={(e) => setSrvName(e.target.value)}
                  placeholder="VD: Thiết kế Logo đơn lẻ"
                />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Đơn vị</label>
                  <input
                    id="eSrvUnit"
                    value={srvUnit}
                    onChange={(e) => setSrvUnit(e.target.value)}
                    placeholder="Ảnh / Trang / Mẫu"
                  />
                </div>
                <div className="field">
                  <label>Đơn giá NET (VND)</label>
                  <input
                    id="eSrvRate"
                    value={srvRate}
                    onChange={(e) => setSrvRate(e.target.value)}
                    placeholder="VD: 1500000"
                  />
                </div>
              </div>
              <div className="field">
                <label>Giải thích cho khách</label>
                <textarea
                  id="eSrvDesc"
                  rows={2}
                  value={srvDesc}
                  onChange={(e) => setSrvDesc(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Ghi chú Scope</label>
                <input
                  id="eSrvScope"
                  value={srvScope}
                  onChange={(e) => setSrvScope(e.target.value)}
                />
              </div>
            </>
          ) : null}

          {config.kind === 'showcase' ? (
            <>
              <div className="form-grid">
                <div className="field">
                  <label>Nhóm dịch vụ (Hạng mục)</label>
                  <select id="eShwCat" value={shwCat} onChange={(e) => setShwCat(e.target.value)}>
                    {categoryOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Slug URL (/projects/[slug])</label>
                  <input
                    id="eShwSlug"
                    value={shwSlug}
                    onChange={(e) => setShwSlug(e.target.value)}
                    placeholder="tu-dong-tao-tu-ten-du-an"
                  />
                </div>
              </div>
              <div className="field">
                <label>Tên dự án *</label>
                <input
                  id="eShwTitle"
                  required
                  value={shwTitle}
                  onChange={(e) => setShwTitle(e.target.value)}
                  placeholder="VD: Bộ nhận diện Thương hiệu & Ấn phẩm"
                />
              </div>
              <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr 90px' }}>
                <div className="field">
                  <label>Vai trò</label>
                  <input
                    id="eShwRole"
                    value={shwRole}
                    onChange={(e) => setShwRole(e.target.value)}
                    placeholder="VD: Lead Brand Designer"
                  />
                </div>
                <div className="field">
                  <label>Ngành hàng</label>
                  <input
                    id="eShwIndustry"
                    value={shwIndustry}
                    onChange={(e) => setShwIndustry(e.target.value)}
                    placeholder="VD: F&B / TMĐT"
                  />
                </div>
                <div className="field">
                  <label>Năm</label>
                  <input
                    id="eShwYear"
                    value={shwYear}
                    onChange={(e) => setShwYear(e.target.value)}
                    placeholder="2026"
                  />
                </div>
              </div>
              <div className="field">
                <label>Mô tả chi tiết</label>
                <textarea
                  id="eShwDesc"
                  rows={3}
                  value={shwDesc}
                  onChange={(e) => setShwDesc(e.target.value)}
                  placeholder="VD: Hệ thống nhận diện, định hướng thị giác và bộ ấn phẩm ứng dụng"
                />
              </div>
              <div className="field">
                <label>Link ảnh minh họa (URL) *</label>
                <input
                  id="eShwImg"
                  required
                  value={shwImg}
                  onChange={(e) => setShwImg(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </>
          ) : null}
        </div>

        <div className="modal-foot">
          <button type="button" className="btn-outline" onClick={onClose}>
            Hủy
          </button>
          <button
            type="submit"
            className="nav-cta"
            id="emSaveBtn"
            disabled={saving}
            style={{ borderRadius: 8, padding: '8px 18px' }}
          >
            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      </form>

      <IconPickerPopover
        key={iconPicker?.deliverableId || 'modal-closed'}
        state={iconPicker}
        onSelect={(deliverableId, iconName) => {
          setPkgScopeItems((prev) =>
            prev.map((row) => (row.id === deliverableId ? { ...row, icon: iconName } : row))
          );
          setIconPicker(null);
        }}
        onClose={() => setIconPicker(null)}
      />
    </div>
  );
}

export default function EditModal(props: EditModalProps) {
  return (
    <div
      className={`modal-backdrop${props.config ? '' : ' hidden'}`}
      id="editModal"
      onClick={(e) => {
        if (e.target === e.currentTarget) props.onClose();
      }}
    >
      {props.config ? (
        <EditModalForm key={getModalKey(props.config)} {...props} config={props.config} />
      ) : null}
    </div>
  );
}
