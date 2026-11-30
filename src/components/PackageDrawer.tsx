'use client';

import { useMemo, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import {
  DEFAULT_CTA_LABEL,
  DEFAULT_DRAWER_POLICY,
  DEFAULT_DRAWER_USP_BODY,
  DEFAULT_DRAWER_USP_TITLE,
  getPackageSlug,
  getPkgCtaLabel,
  getPkgDisplayPrice,
  parseDeliverables,
  parseWorkflowSteps,
  serializeDeliverables,
} from '@/lib/constants';
import type { DbPackage, DeliverableItem, WorkflowStepItem } from '@/lib/types';
import { useServiceGuide } from './AppShellContext';
import AutoResizeTextarea from './AutoResizeTextarea';
import IconPickerPopover, { type IconPickerState } from './IconPickerPopover';

function PackageDrawerInner({
  pkg,
  onClose,
  onOpenContact,
}: {
  pkg: DbPackage;
  onClose: () => void;
  onOpenContact: (pkg: DbPackage) => void;
}) {
  const { isEditing, settingsMap, onSavedPackage, onSavedSettings, showToast } =
    useServiceGuide();

  // Baseline snapshots
  const savedPrice = useMemo(() => getPkgDisplayPrice(pkg), [pkg]);
  const savedDeliverables = useMemo(() => parseDeliverables(pkg.scope_rules), [pkg.scope_rules]);
  const savedUspTitle = settingsMap.drawer_usp_title || DEFAULT_DRAWER_USP_TITLE;
  const savedUspBody = settingsMap.drawer_usp_body || DEFAULT_DRAWER_USP_BODY;
  const savedWorkflow = useMemo(
    () => parseWorkflowSteps(settingsMap.drawer_workflow_steps),
    [settingsMap.drawer_workflow_steps]
  );
  const savedPolicy = settingsMap.drawer_policy_content || DEFAULT_DRAWER_POLICY;

  // Draft state (package)
  const [pkgName, setPkgName] = useState(pkg.package_name || '');
  const [pkgPrice, setPkgPrice] = useState(savedPrice);
  const [pkgTarget, setPkgTarget] = useState(pkg.target_client || '');
  const [deliverables, setDeliverables] = useState<DeliverableItem[]>(savedDeliverables);

  // Draft state (shared Drawer settings)
  const [uspTitle, setUspTitle] = useState(savedUspTitle);
  const [uspBody, setUspBody] = useState(savedUspBody);
  const [workflowSteps, setWorkflowSteps] = useState<WorkflowStepItem[]>(savedWorkflow);
  const [policyContent, setPolicyContent] = useState(savedPolicy);

  const [iconPicker, setIconPicker] = useState<IconPickerState | null>(null);
  const [saving, setSaving] = useState(false);
  const seqRef = useRef(1);

  const isPkgDirty =
    isEditing &&
    (pkgName !== (pkg.package_name || '') ||
      pkgPrice !== savedPrice ||
      pkgTarget !== (pkg.target_client || '') ||
      JSON.stringify(deliverables) !== JSON.stringify(savedDeliverables));

  const isSettingsDirty =
    isEditing &&
    (uspTitle !== savedUspTitle ||
      uspBody !== savedUspBody ||
      policyContent !== savedPolicy ||
      JSON.stringify(workflowSteps) !== JSON.stringify(savedWorkflow));

  const isDirty = isPkgDirty || isSettingsDirty;

  const handleCopySummary = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const pkgSlug = getPackageSlug(pkg);
    const link = `${origin}/pricing?pkg=${encodeURIComponent(pkgSlug)}`;
    const lines = [
      `[${pkg.package_name}] — ${savedPrice}`,
      ...(pkg.target_client ? [`Đối tượng: ${pkg.target_client}`] : []),
      `Link chi tiết: ${link}`,
      'Bao gồm:',
      ...savedDeliverables.map((d) => `• ${d.text.replace(/\n+/g, ' / ')}`),
    ];
    const summaryText = lines.join('\n');

    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = summaryText;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast('Đã sao chép tóm tắt gói', 'Sẵn sàng dán gửi team hoặc cấp trên duyệt.', 'success');
      } catch {
        // ignore
      }
      ta.remove();
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(summaryText)
        .then(() =>
          showToast('Đã sao chép tóm tắt gói', 'Sẵn sàng dán gửi team hoặc cấp trên duyệt.', 'success')
        )
        .catch(fallback);
    } else {
      fallback();
    }

    trackEvent('package_copy_summary', {
      package_id: pkg.package_id,
      package_name: pkg.package_name,
      slug: pkgSlug,
    });
  };

  const handleReset = () => {
    setPkgName(pkg.package_name || '');
    setPkgPrice(savedPrice);
    setPkgTarget(pkg.target_client || '');
    setDeliverables(savedDeliverables);
    setUspTitle(savedUspTitle);
    setUspBody(savedUspBody);
    setWorkflowSteps(savedWorkflow);
    setPolicyContent(savedPolicy);
    setIconPicker(null);
  };

  const handleSaveDrawer = async () => {
    if (isPkgDirty && !pkgName.trim()) {
      showToast('Thiếu tên gói', 'Tên gói không được để trống.', 'warning');
      return;
    }

    setSaving(true);
    try {
      if (isPkgDirty) {
        const cleaned = deliverables.filter((d) => d.text.trim().length > 0);
        const res = await fetch('/api/admin/packages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            package_id: pkg.package_id,
            category_name: pkg.category_name,
            package_name: pkgName.trim(),
            slug: pkg.slug,
            target_client: pkgTarget.replace(/\s+$/, ''),
            base_price_vnd: pkgPrice.trim() || 'Liên hệ tư vấn',
            scope_rules: serializeDeliverables(cleaned),
            cta_label: getPkgCtaLabel(pkg) || DEFAULT_CTA_LABEL,
            is_featured: pkg.is_featured,
            is_popular: pkg.is_popular,
            status: pkg.status || 'Active',
            sort_order: pkg.sort_order,
          }),
        });
        const data = (await res.json()) as {
          success?: boolean;
          item?: DbPackage;
          error?: string;
        };
        if (!res.ok || !data.success || !data.item) {
          throw new Error(data.error || 'Không thể lưu dữ liệu gói.');
        }
        onSavedPackage(data.item);
      }

      if (isSettingsDirty) {
        const cleanedSteps = workflowSteps.filter((s) => s.title.trim() || s.desc.trim());
        const updates: Record<string, string> = {
          drawer_usp_title: uspTitle.trim() || DEFAULT_DRAWER_USP_TITLE,
          drawer_usp_body: uspBody.trim(),
          drawer_workflow_steps: JSON.stringify(cleanedSteps),
          drawer_policy_content: policyContent.replace(/\s+$/, ''),
        };
        const res = await fetch('/api/admin/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates),
        });
        const data = (await res.json()) as { success?: boolean; error?: string };
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Không thể lưu nội dung Drawer dùng chung.');
        }
        onSavedSettings(updates);
      }

      showToast('Đã lưu nội dung Drawer', '', 'success');
    } catch (err) {
      showToast('Lỗi khi lưu', err instanceof Error ? err.message : 'Lỗi không xác định', 'error');
    } finally {
      setSaving(false);
    }
  };

  const moveWorkflowStep = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= workflowSteps.length) return;
    setWorkflowSteps((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  };

  return (
    <>
      <div className="drawer-head">
        {isEditing ? (
          <div style={{ flex: 1, minWidth: 0, marginRight: 10 }}>
            <AutoResizeTextarea
              className="inline-name"
              value={pkgName}
              onChange={setPkgName}
              placeholder="Tên gói..."
              ariaLabel="Tên gói trong Drawer"
            />
          </div>
        ) : (
          <h3 id="dTitle">{pkg.package_name}</h3>
        )}
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Đóng">
          <span className="ms">close</span>
        </button>
      </div>

      <div className="drawer-body" id="dBody">
        {/* 1. Target Client */}
        <div className="drawer-sec">
          <h4>Phù hợp với ai?</h4>
          {isEditing ? (
            <AutoResizeTextarea
              value={pkgTarget}
              onChange={setPkgTarget}
              placeholder="Mô tả đối tượng phù hợp..."
              ariaLabel="Đối tượng phù hợp"
            />
          ) : (
            <p
              style={{
                margin: 0,
                fontSize: '13.5px',
                color: 'var(--text-secondary)',
                whiteSpace: 'pre-line',
              }}
            >
              {pkg.target_client || ''}
            </p>
          )}
        </div>

        {/* 2. Deliverables */}
        <div className="drawer-sec">
          <h4>Kết quả bàn giao (Deliverables)</h4>
          <ul className="feat-list" style={{ border: 'none', margin: 0, padding: 0 }}>
            {(isEditing ? deliverables : savedDeliverables).map((feat, idx) =>
              isEditing ? (
                <li key={feat.id} className="feat-row-editing">
                  <button
                    type="button"
                    className="feat-icon feat-icon-btn"
                    data-icon-trigger="1"
                    title="Đổi icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      const rect = e.currentTarget.getBoundingClientRect();
                      setIconPicker((prev) =>
                        prev?.deliverableId === feat.id
                          ? null
                          : { deliverableId: feat.id, currentIcon: feat.icon, anchorRect: rect }
                      );
                    }}
                  >
                    <span className="ms">{feat.icon}</span>
                  </button>
                  <div className="feat-inline-text">
                    <AutoResizeTextarea
                      value={feat.text}
                      onChange={(val) =>
                        setDeliverables((prev) =>
                          prev.map((d) => (d.id === feat.id ? { ...d, text: val } : d))
                        )
                      }
                      placeholder="Nhập hạng mục..."
                      ariaLabel={`Deliverable ${idx + 1}`}
                    />
                  </div>
                  <button
                    type="button"
                    className="feat-del-btn"
                    style={{ opacity: 0.7 }}
                    onClick={() =>
                      setDeliverables((prev) => prev.filter((d) => d.id !== feat.id))
                    }
                    title="Xóa dòng"
                  >
                    <span className="ms" style={{ fontSize: 15 }}>
                      close
                    </span>
                  </button>
                </li>
              ) : (
                <li key={feat.id}>
                  <span className="feat-icon">
                    <span className="ms">{feat.icon}</span>
                  </span>
                  <span className="feat-item-text">{feat.text}</span>
                </li>
              )
            )}
          </ul>
          {isEditing ? (
            <button
              type="button"
              className="btn-add-deliverable"
              onClick={() =>
                setDeliverables((prev) => [
                  ...prev,
                  { id: `del_d_${Date.now()}_${seqRef.current++}`, icon: 'widgets', text: '' },
                ])
              }
            >
              <span className="ms" style={{ fontSize: 16 }}>
                add
              </span>{' '}
              Thêm hạng mục
            </button>
          ) : null}
        </div>

        {/* 3. Shared USP File Delivery Note (db_settings) */}
        <div className="usp-note">
          <span className="ms" style={{ fontSize: 18, flexShrink: 0, marginTop: 2 }}>
            folder_zip
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            {isEditing ? (
              <>
                <AutoResizeTextarea
                  value={uspTitle}
                  onChange={setUspTitle}
                  placeholder="Tiêu đề cam kết..."
                  ariaLabel="Tiêu đề hộp cam kết bàn giao"
                />
                <AutoResizeTextarea
                  value={uspBody}
                  onChange={setUspBody}
                  placeholder="Nội dung cam kết bàn giao..."
                  ariaLabel="Nội dung hộp cam kết bàn giao"
                />
              </>
            ) : (
              <span>
                <strong>{savedUspTitle}:</strong>{' '}
                <span style={{ whiteSpace: 'pre-line' }}>{savedUspBody}</span>
              </span>
            )}
          </div>
        </div>

        {/* 4. Shared Workflow Steps (db_settings JSON) */}
        <div className="drawer-sec">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 10,
            }}
          >
            <h4 style={{ margin: 0 }}>Quy trình thực hiện ({workflowSteps.length} bước)</h4>
            {isEditing ? (
              <button
                type="button"
                className="btn-outline"
                style={{ padding: '3px 9px', fontSize: 11.5 }}
                onClick={() =>
                  setWorkflowSteps((prev) => [
                    ...prev,
                    { id: `wf_${Date.now()}_${seqRef.current++}`, title: '', desc: '' },
                  ])
                }
              >
                + Thêm bước
              </button>
            ) : null}
          </div>

          {isEditing ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {workflowSteps.map((step, i) => (
                <div className="wf-edit-card" key={step.id}>
                  <div className="wf-edit-head">
                    <span className="wf-num">{i + 1}</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        className="catb-btn"
                        disabled={i === 0}
                        onClick={() => moveWorkflowStep(i, -1)}
                        title="Lên"
                      >
                        <span className="ms" style={{ fontSize: 14 }}>
                          arrow_upward
                        </span>
                      </button>
                      <button
                        type="button"
                        className="catb-btn"
                        disabled={i === workflowSteps.length - 1}
                        onClick={() => moveWorkflowStep(i, 1)}
                        title="Xuống"
                      >
                        <span className="ms" style={{ fontSize: 14 }}>
                          arrow_downward
                        </span>
                      </button>
                      <button
                        type="button"
                        className="catb-btn del"
                        onClick={() =>
                          setWorkflowSteps((prev) => prev.filter((s) => s.id !== step.id))
                        }
                        title="Xóa bước"
                      >
                        <span className="ms" style={{ fontSize: 14 }}>
                          close
                        </span>
                      </button>
                    </div>
                  </div>
                  <AutoResizeTextarea
                    value={step.title}
                    onChange={(val) =>
                      setWorkflowSteps((prev) =>
                        prev.map((s) => (s.id === step.id ? { ...s, title: val } : s))
                      )
                    }
                    placeholder="Tên bước quy trình..."
                    ariaLabel={`Tên bước ${i + 1}`}
                  />
                  <AutoResizeTextarea
                    value={step.desc}
                    onChange={(val) =>
                      setWorkflowSteps((prev) =>
                        prev.map((s) => (s.id === step.id ? { ...s, desc: val } : s))
                      )
                    }
                    placeholder="Mô tả ngắn (không bắt buộc)..."
                    ariaLabel={`Mô tả bước ${i + 1}`}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="workflow-grid">
              {savedWorkflow.map((step, i) => (
                <div className="wf-step" key={step.id} style={{ alignItems: 'flex-start' }}>
                  <span className="wf-num" style={{ marginTop: 1 }}>
                    {i + 1}
                  </span>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text)' }}>{step.title}</div>
                    {step.desc ? (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                        {step.desc}
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 5. Shared Payment & Revision Policy (db_settings) */}
        <div className="drawer-sec">
          <h4>Chính sách chỉnh sửa & Thanh toán</h4>
          {isEditing ? (
            <AutoResizeTextarea
              value={policyContent}
              onChange={setPolicyContent}
              placeholder="Nội dung chính sách..."
              ariaLabel="Chính sách thanh toán & chỉnh sửa"
            />
          ) : (
            <p
              style={{
                margin: 0,
                fontSize: '12.5px',
                color: 'var(--text-secondary)',
                whiteSpace: 'pre-line',
              }}
            >
              {savedPolicy}
            </p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="drawer-foot-stack">
        {isEditing && isDirty ? (
          <div className="card-dirty-bar" style={{ borderRadius: 10 }}>
            <span className="card-dirty-label">Có thay đổi trong Drawer</span>
            <div className="card-dirty-actions">
              <button
                type="button"
                className="btn-dirty-cancel"
                onClick={handleReset}
                disabled={saving}
              >
                Hủy
              </button>
              <button
                type="button"
                className="btn-dirty-save"
                onClick={handleSaveDrawer}
                disabled={saving}
              >
                {saving ? 'Đang lưu...' : 'Lưu nội dung Drawer'}
              </button>
            </div>
          </div>
        ) : null}

        <div className="drawer-foot-row">
          <div style={{ minWidth: 0, flex: '1 1 140px' }}>
            <div
              style={{
                fontSize: 11,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                fontWeight: 600,
              }}
            >
              Đầu tư tham khảo (NET)
            </div>
            {isEditing ? (
              <AutoResizeTextarea
                className="nums"
                value={pkgPrice}
                onChange={setPkgPrice}
                ariaLabel="Giá gói trong Drawer"
              />
            ) : (
              <div id="dPrice" className="nums" style={{ fontSize: 18, fontWeight: 700 }}>
                {savedPrice}
              </div>
            )}
          </div>

          <div className="drawer-actions-row">
            <button
              type="button"
              className="btn-outline"
              id="dCopyBtn"
              onClick={handleCopySummary}
              title="Sao chép tóm tắt & link gói này"
            >
              <span className="ms" style={{ fontSize: 15 }}>
                content_copy
              </span>{' '}
              Sao chép tóm tắt
            </button>
            <button
              type="button"
              className="nav-cta"
              id="dCtaBtn"
              onClick={() => onOpenContact(pkg)}
            >
              <span className="ms" style={{ fontSize: 16 }}>
                forum
              </span>{' '}
              Liên hệ tư vấn
            </button>
          </div>
        </div>
      </div>

      <IconPickerPopover
        key={iconPicker?.deliverableId || 'closed'}
        state={iconPicker}
        onSelect={(delId, iconName) => {
          setDeliverables((prev) =>
            prev.map((d) => (d.id === delId ? { ...d, icon: iconName } : d))
          );
          setIconPicker(null);
        }}
        onClose={() => setIconPicker(null)}
      />
    </>
  );
}

export default function PackageDrawer({
  pkg,
  onClose,
  onOpenContact,
}: {
  pkg: DbPackage | null;
  onClose: () => void;
  onOpenContact: (pkg: DbPackage) => void;
}) {
  const { isEditing, settingsMap } = useServiceGuide();
  const isOpen = Boolean(pkg);

  const drawerKey = pkg
    ? `${pkg.package_id}|${isEditing ? '1' : '0'}|${pkg.package_name}|${pkg.base_price_vnd}|${pkg.target_client}|${pkg.scope_rules}|${settingsMap.drawer_usp_title || ''}|${settingsMap.drawer_usp_body || ''}|${settingsMap.drawer_workflow_steps || ''}|${settingsMap.drawer_policy_content || ''}`
    : 'closed';

  return (
    <>
      <div
        className={`drawer-backdrop${isOpen ? ' open' : ''}`}
        id="drawerBackdrop"
        onClick={onClose}
      />
      <aside className={`drawer${isOpen ? ' open' : ''}`} id="detailDrawer">
        {pkg ? (
          <PackageDrawerInner
            key={drawerKey}
            pkg={pkg}
            onClose={onClose}
            onOpenContact={onOpenContact}
          />
        ) : (
          <div className="drawer-head">
            <h3 id="dTitle">Chi tiết gói dịch vụ</h3>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Đóng">
              <span className="ms">close</span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
