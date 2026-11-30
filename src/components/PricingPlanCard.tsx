'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_CTA_LABEL,
  getPkgCtaLabel,
  getPkgDisplayPrice,
  parseDeliverables,
  serializeDeliverables,
} from '@/lib/constants';
import type { DbPackage, DeliverableItem } from '@/lib/types';
import { useServiceGuide } from './AppShellContext';
import AutoResizeTextarea from './AutoResizeTextarea';
import IconPickerPopover, { type IconPickerState } from './IconPickerPopover';

export default function PricingPlanCard({
  pkg,
  activeIntent,
  isHorizontal,
  canMoveLeft,
  canMoveRight,
  onMoveDirection,
}: {
  pkg: DbPackage;
  activeIntent: string;
  isHorizontal: boolean;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  onMoveDirection: (dir: -1 | 1) => void;
}) {
  const {
    isEditing,
    openPackageDrawer,
    openEditModal,
    confirmDeletePackage,
    onSavedPackage,
    showToast,
  } = useServiceGuide();

  const savedPrice = useMemo(() => getPkgDisplayPrice(pkg), [pkg]);
  const savedCta = useMemo(() => getPkgCtaLabel(pkg), [pkg]);
  const savedDeliverables = useMemo(() => parseDeliverables(pkg.scope_rules), [pkg.scope_rules]);

  const [packageName, setPackageName] = useState(pkg.package_name || '');
  const [targetClient, setTargetClient] = useState(pkg.target_client || '');
  const [basePrice, setBasePrice] = useState(savedPrice);
  const [ctaLabel, setCtaLabel] = useState(savedCta);
  const [deliverables, setDeliverables] = useState<DeliverableItem[]>(savedDeliverables);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);

  // Drag & drop + Icon picker state
  const [dragReadyIndex, setDragReadyIndex] = useState<number | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<{ index: number; pos: 'before' | 'after' } | null>(
    null
  );
  const [iconPicker, setIconPicker] = useState<IconPickerState | null>(null);

  const newSeqRef = useRef(1);
  const dragReadyRef = useRef<number | null>(null);
  const draggedIndexRef = useRef<number | null>(null);
  const pendingFocusIdRef = useRef<string | null>(null);
  const deliverableTextareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  useEffect(() => {
    const id = pendingFocusIdRef.current;
    if (id && deliverableTextareaRefs.current[id]) {
      deliverableTextareaRefs.current[id]?.focus();
      pendingFocusIdRef.current = null;
    }
  }, [deliverables]);

  const isFeatured = Boolean(pkg.is_featured);
  const isPopular = Boolean(pkg.is_popular);
  const isInactive = String(pkg.status || 'Active').trim().toLowerCase() === 'inactive';

  const isDirty =
    isEditing &&
    (packageName !== (pkg.package_name || '') ||
      targetClient !== (pkg.target_client || '') ||
      basePrice !== savedPrice ||
      ctaLabel !== savedCta ||
      JSON.stringify(deliverables) !== JSON.stringify(savedDeliverables));

  const handleCancelDraft = () => {
    setPackageName(pkg.package_name || '');
    setTargetClient(pkg.target_client || '');
    setBasePrice(savedPrice);
    setCtaLabel(savedCta);
    setDeliverables(savedDeliverables);
    setIconPicker(null);
  };

  const persistPackageUpdate = async (
    overrides: Partial<DbPackage> = {},
    toastTitle = 'Đã lưu thay đổi'
  ) => {
    const trimmedName = (overrides.package_name ?? packageName).trim();
    if (!trimmedName) {
      showToast('Thiếu tên gói', 'Tên gói không được để trống.', 'warning');
      return;
    }

    const cleanedDeliverables = deliverables.filter((d) => d.text.trim().length > 0);
    const payload: Partial<DbPackage> = {
      package_id: pkg.package_id,
      category_name: pkg.category_name,
      package_name: trimmedName,
      slug: pkg.slug,
      target_client: targetClient.replace(/\s+$/, ''),
      base_price_vnd: basePrice.trim() || 'Liên hệ tư vấn',
      scope_rules: serializeDeliverables(cleanedDeliverables),
      cta_label: ctaLabel.trim() || DEFAULT_CTA_LABEL,
      is_featured: pkg.is_featured,
      is_popular: pkg.is_popular,
      status: pkg.status || 'Active',
      sort_order: pkg.sort_order,
      ...overrides,
    };

    const res = await fetch('/api/admin/packages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      success?: boolean;
      item?: DbPackage;
      warning?: string;
      error?: string;
    };

    if (!res.ok || !data.success || !data.item) {
      throw new Error(data.error || 'Không thể lưu thay đổi gói.');
    }

    onSavedPackage(data.item);
    setIconPicker(null);
    showToast(toastTitle, data.item.package_name, 'success');
    if (data.warning) {
      showToast('Lưu ý cấu trúc Supabase', data.warning, 'warning', 6000);
    }
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      await persistPackageUpdate({}, 'Đã lưu thay đổi gói');
    } catch (err) {
      showToast('Lỗi khi lưu', err instanceof Error ? err.message : 'Lỗi không xác định', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (
    overrides: Partial<DbPackage>,
    label: string
  ) => {
    setToggling(true);
    try {
      await persistPackageUpdate(overrides, label);
    } catch (err) {
      showToast('Lỗi cập nhật', err instanceof Error ? err.message : 'Lỗi không xác định', 'error');
    } finally {
      setToggling(false);
    }
  };

  const handleAddDeliverable = () => {
    const newId = `del_${Date.now()}_${newSeqRef.current++}`;
    pendingFocusIdRef.current = newId;
    setDeliverables((prev) => [...prev, { id: newId, icon: 'widgets', text: '' }]);
  };

  const handleDeleteDeliverable = (id: string) => {
    setDeliverables((prev) => prev.filter((item) => item.id !== id));
    setIconPicker((prev) => (prev?.deliverableId === id ? null : prev));
  };

  const handleUpdateDeliverableText = (id: string, nextText: string) => {
    setDeliverables((prev) =>
      prev.map((item) => (item.id === id ? { ...item, text: nextText } : item))
    );
  };

  const handleSelectIcon = (deliverableId: string, iconName: string) => {
    setDeliverables((prev) =>
      prev.map((item) => (item.id === deliverableId ? { ...item, icon: iconName } : item))
    );
    setIconPicker(null);
  };

  const displayList = isEditing ? deliverables : savedDeliverables;

  return (
    <div
      className={`plan-card${isFeatured ? ' featured' : ''}${isHorizontal ? ' horizontal' : ''}`}
      data-package-id={pkg.package_id}
    >
      {/* DEDICATED TOP ADMIN TOOLBAR (only in Edit Mode, separate from .plan-body) */}
      {isEditing ? (
        <div className="card-admin-toolbar">
          <div className="card-admin-group">
            <button
              type="button"
              className="catb-btn"
              disabled={!canMoveLeft || toggling}
              onClick={() => onMoveDirection(-1)}
              title="Di chuyển sang trái"
              aria-label="Di chuyển gói sang trái"
            >
              <span className="ms" style={{ fontSize: 15 }}>
                arrow_back
              </span>
            </button>
            <button
              type="button"
              className="catb-btn"
              disabled={!canMoveRight || toggling}
              onClick={() => onMoveDirection(1)}
              title="Di chuyển sang phải"
              aria-label="Di chuyển gói sang phải"
            >
              <span className="ms" style={{ fontSize: 15 }}>
                arrow_forward
              </span>
            </button>
            <button
              type="button"
              className={`catb-btn${isFeatured ? ' active-blue' : ''}`}
              disabled={toggling}
              onClick={() =>
                handleQuickToggle(
                  { is_featured: !isFeatured },
                  !isFeatured ? 'Đã bật nhãn Đề xuất' : 'Đã tắt nhãn Đề xuất'
                )
              }
              title="Bật/tắt nhãn Đề xuất"
            >
              ⚡ Đề xuất
            </button>
            <button
              type="button"
              className={`catb-btn${isPopular ? ' active-dark' : ''}`}
              disabled={toggling}
              onClick={() =>
                handleQuickToggle(
                  { is_popular: !isPopular },
                  !isPopular ? 'Đã thêm vào Phổ biến nhất' : 'Đã gỡ khỏi Phổ biến nhất'
                )
              }
              title="Hiện ở tab Phổ biến nhất"
            >
              ★ Phổ biến
            </button>
          </div>

          <div className="card-admin-group">
            <button
              type="button"
              className={`catb-btn${isInactive ? ' active-amber' : ''}`}
              disabled={toggling}
              onClick={() =>
                handleQuickToggle(
                  { status: isInactive ? 'Active' : 'Inactive' },
                  isInactive ? 'Đã kích hoạt gói (Active)' : 'Đã ẩn gói khỏi khách (Inactive)'
                )
              }
              title={isInactive ? 'Đang ẩn (Inactive) — Bấm để Hiện' : 'Đang hiện (Active) — Bấm để Ẩn'}
            >
              <span className="ms" style={{ fontSize: 14 }}>
                {isInactive ? 'visibility_off' : 'visibility'}
              </span>
            </button>
            <button
              type="button"
              className="catb-btn"
              onClick={() => openEditModal({ kind: 'package', item: pkg })}
              title="Sửa danh mục / Slug (Modal)"
            >
              <span className="ms" style={{ fontSize: 14 }}>
                tune
              </span>
            </button>
            <button
              type="button"
              className="catb-btn del"
              onClick={() => confirmDeletePackage(pkg.package_id)}
              title="Xóa gói"
            >
              <span className="ms" style={{ fontSize: 14 }}>
                delete
              </span>
            </button>
          </div>
        </div>
      ) : null}

      <div className="plan-body">
        <div>
          {/* Corner "Đề xuất" Badge when not in popular tab */}
          {activeIntent !== 'popular' && isFeatured ? (
            <span className="rec-badge rec-badge-corner">
              <span className="ms" style={{ fontSize: 14 }}>
                bolt
              </span>{' '}
              Đề xuất
            </span>
          ) : null}

          {activeIntent === 'popular' ? (
            <div className="plan-top-row">
              <span className="tier-pill">{pkg.category_name}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {isEditing && isInactive ? (
                  <span className="status-pill-inactive">Inactive</span>
                ) : null}
                {isFeatured ? (
                  <span className="rec-badge">
                    <span className="ms" style={{ fontSize: 15 }}>
                      bolt
                    </span>{' '}
                    Đề xuất
                  </span>
                ) : null}
              </div>
            </div>
          ) : isEditing && isInactive ? (
            <span className="status-pill-inactive status-pill-corner">Inactive (Đang ẩn)</span>
          ) : null}

          {/* Package Name */}
          {isEditing ? (
            <AutoResizeTextarea
              className={`inline-name${
                activeIntent !== 'popular' && isFeatured ? ' plan-name-has-badge' : ''
              }`}
              value={packageName}
              onChange={setPackageName}
              placeholder="Tên gói dịch vụ..."
              ariaLabel="Tên gói dịch vụ"
            />
          ) : (
            <h3
              className={`plan-name${
                activeIntent !== 'popular' && isFeatured ? ' plan-name-has-badge' : ''
              }`}
            >
              {pkg.package_name}
            </h3>
          )}

          {/* Target Client */}
          {isEditing ? (
            <AutoResizeTextarea
              className="inline-target"
              value={targetClient}
              onChange={setTargetClient}
              placeholder="Đối tượng phù hợp..."
              ariaLabel="Đối tượng phù hợp"
            />
          ) : (
            <div className="plan-target">{pkg.target_client || ''}</div>
          )}

          {/* Price */}
          {isEditing ? (
            <AutoResizeTextarea
              className="inline-price nums"
              value={basePrice}
              onChange={setBasePrice}
              placeholder="Mức giá tham khảo..."
              ariaLabel="Mức giá tham khảo"
            />
          ) : (
            <div className="plan-price nums" style={{ marginTop: 4 }}>
              {savedPrice}
            </div>
          )}

          {/* CTA Button */}
          {isEditing ? (
            <div className="btn-cta-edit-wrap">
              <div className="btn-cta-edit-box" onClick={(e) => e.stopPropagation()}>
                <input
                  type="text"
                  className="btn-cta-edit-input"
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  placeholder={DEFAULT_CTA_LABEL}
                  aria-label="Chữ trên nút CTA"
                />
              </div>
              <button
                type="button"
                className="btn-cta-preview"
                onClick={() => openPackageDrawer(pkg.package_id)}
                title="Mở & sửa nội dung Drawer"
                aria-label="Mở Package Drawer"
              >
                <span className="ms" style={{ fontSize: 17 }}>
                  open_in_new
                </span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn-cta"
              onClick={() => openPackageDrawer(pkg.package_id)}
            >
              {savedCta}{' '}
              <span className="ms arrow" style={{ fontSize: 16 }}>
                arrow_forward
              </span>
            </button>
          )}
        </div>

        {/* Deliverables List */}
        <div>
          <ul className="feat-list">
            {displayList.map((feat, idx) => {
              if (!isEditing) {
                return (
                  <li key={feat.id}>
                    <span className="feat-icon">
                      <span className="ms">{feat.icon}</span>
                    </span>
                    <span className="feat-item-text">{feat.text}</span>
                  </li>
                );
              }

              const isBeingDragged = draggedIndex === idx;
              const dropCls =
                dropTarget?.index === idx
                  ? dropTarget.pos === 'before'
                    ? ' drop-before'
                    : ' drop-after'
                  : '';

              return (
                <li
                  key={feat.id}
                  className={`feat-row-editing${isBeingDragged ? ' is-dragging' : ''}${dropCls}`}
                  draggable={dragReadyIndex === idx}
                  onDragStart={(e) => {
                    if (dragReadyRef.current !== idx && dragReadyIndex !== idx) {
                      e.preventDefault();
                      return;
                    }
                    draggedIndexRef.current = idx;
                    setDraggedIndex(idx);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', String(idx));
                  }}
                  onDragOver={(e) => {
                    if (draggedIndexRef.current === null) return;
                    e.preventDefault();
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pos = e.clientY - rect.top < rect.height / 2 ? 'before' : 'after';
                    if (dropTarget?.index !== idx || dropTarget.pos !== pos) {
                      setDropTarget({ index: idx, pos });
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const fromIdx = draggedIndexRef.current;
                    if (fromIdx === null) return;
                    let insertAt = idx + (dropTarget?.pos === 'after' ? 1 : 0);
                    if (fromIdx < insertAt) insertAt -= 1;
                    if (insertAt !== fromIdx) {
                      setDeliverables((prev) => {
                        const next = [...prev];
                        const [moved] = next.splice(fromIdx, 1);
                        next.splice(insertAt, 0, moved);
                        return next;
                      });
                    }
                    dragReadyRef.current = null;
                    draggedIndexRef.current = null;
                    setDraggedIndex(null);
                    setDragReadyIndex(null);
                    setDropTarget(null);
                  }}
                  onDragEnd={(e) => {
                    e.currentTarget.setAttribute('draggable', 'false');
                    dragReadyRef.current = null;
                    draggedIndexRef.current = null;
                    setDraggedIndex(null);
                    setDragReadyIndex(null);
                    setDropTarget(null);
                  }}
                >
                  <button
                    type="button"
                    className="drag-handle"
                    aria-label="Kéo để sắp xếp lại thứ tự"
                    title="Kéo để sắp xếp"
                    onMouseDown={(e) => {
                      dragReadyRef.current = idx;
                      setDragReadyIndex(idx);
                      e.currentTarget.closest('li')?.setAttribute('draggable', 'true');
                    }}
                    onMouseUp={(e) => {
                      dragReadyRef.current = null;
                      setDragReadyIndex(null);
                      e.currentTarget.closest('li')?.setAttribute('draggable', 'false');
                    }}
                  >
                    <span className="ms" style={{ fontSize: 16 }}>
                      drag_indicator
                    </span>
                  </button>

                  <button
                    type="button"
                    className="feat-icon feat-icon-btn"
                    data-icon-trigger="1"
                    title="Đổi icon"
                    aria-label="Đổi icon hạng mục"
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
                      onChange={(val) => handleUpdateDeliverableText(feat.id, val)}
                      placeholder="Nhập hạng mục bàn giao (Enter để xuống dòng)..."
                      ariaLabel={`Hạng mục bàn giao ${idx + 1}`}
                      registerRef={(el) => {
                        deliverableTextareaRefs.current[feat.id] = el;
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    className="feat-del-btn"
                    onClick={() => handleDeleteDeliverable(feat.id)}
                    aria-label="Xóa hạng mục"
                    title="Xóa dòng"
                  >
                    <span className="ms" style={{ fontSize: 15 }}>
                      close
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {isEditing ? (
            <button
              type="button"
              className="btn-add-deliverable"
              onClick={handleAddDeliverable}
            >
              <span className="ms" style={{ fontSize: 16 }}>
                add
              </span>{' '}
              Thêm hạng mục
            </button>
          ) : null}
        </div>
      </div>

      {/* Per-Card Dirty State Bar */}
      {isDirty ? (
        <div className="card-dirty-bar" role="status">
          <span className="card-dirty-label">
            <span className="ms" style={{ fontSize: 15 }}>
              edit_note
            </span>{' '}
            Chưa lưu thay đổi
          </span>
          <div className="card-dirty-actions">
            <button
              type="button"
              className="btn-dirty-cancel"
              onClick={handleCancelDraft}
              disabled={saving}
            >
              Hủy
            </button>
            <button
              type="button"
              className="btn-dirty-save"
              onClick={handleSaveDraft}
              disabled={saving}
            >
              {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </div>
      ) : null}

      <IconPickerPopover
        key={iconPicker?.deliverableId || 'closed'}
        state={iconPicker}
        onSelect={handleSelectIcon}
        onClose={() => setIconPicker(null)}
      />
    </div>
  );
}
