'use client';

import { useMemo, useRef, useState } from 'react';
import {
  DEFAULT_PREPRODUCTION_ADDONS,
  parsePreproductionAddons,
} from '@/lib/constants';
import type { PreproductionAddonsData } from '@/lib/types';
import { useServiceGuide } from './AppShellContext';
import AutoResizeTextarea from './AutoResizeTextarea';
import IconPickerPopover, { type IconPickerState } from './IconPickerPopover';

function PreproductionAddonsInner() {
  const { isEditing, settingsMap, onSavedSettings, showToast } = useServiceGuide();

  const savedData = useMemo(
    () => parsePreproductionAddons(settingsMap.preproduction_addons),
    [settingsMap.preproduction_addons]
  );

  const [draft, setDraft] = useState<PreproductionAddonsData>(savedData);
  const [saving, setSaving] = useState(false);
  const [iconPicker, setIconPicker] = useState<IconPickerState | null>(null);
  const seqRef = useRef(1);

  const isDirty = isEditing && JSON.stringify(draft) !== JSON.stringify(savedData);

  const handleReset = () => {
    setDraft(savedData);
  };

  const handleSave = async () => {
    const cleanedColumns = draft.columns.map((col) => ({
      ...col,
      title: col.title.trim() || 'Danh mục hỗ trợ',
      items: col.items
        .map((it) => ({
          ...it,
          name: it.name.trim(),
          price: it.price.trim(),
          description: it.description.replace(/\s+$/, ''),
        }))
        .filter((it) => it.name.length > 0 || it.price.length > 0 || it.description.trim().length > 0),
    }));

    const payloadObj: PreproductionAddonsData = {
      title: draft.title.trim() || DEFAULT_PREPRODUCTION_ADDONS.title,
      subtitle: draft.subtitle.replace(/\s+$/, ''),
      columns: cleanedColumns,
      footerNote: draft.footerNote.replace(/\s+$/, ''),
    };

    const serialized = JSON.stringify(payloadObj);

    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preproduction_addons: serialized }),
      });
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Không thể lưu nội dung Hỗ trợ chuẩn hóa đầu vào.');
      }
      onSavedSettings({ preproduction_addons: serialized });
      showToast('Đã lưu khối Hỗ trợ chuẩn hóa đầu vào', '', 'success');
    } catch (err) {
      showToast('Lỗi khi lưu', err instanceof Error ? err.message : 'Lỗi không xác định', 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateColumnTitle = (colId: string, nextTitle: string) => {
    setDraft((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === colId ? { ...col, title: nextTitle } : col
      ),
    }));
  };

  const updateColumnIcon = (colId: string, nextIcon: string) => {
    setDraft((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === colId ? { ...col, icon: nextIcon } : col
      ),
    }));
    setIconPicker(null);
  };

  const updateItemField = (
    colId: string,
    itemId: string,
    field: 'name' | 'price' | 'description',
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === colId
          ? {
              ...col,
              items: col.items.map((it) =>
                it.id === itemId ? { ...it, [field]: value } : it
              ),
            }
          : col
      ),
    }));
  };

  const addItem = (colId: string) => {
    const newId = `pp_item_${Date.now()}_${seqRef.current++}`;
    setDraft((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === colId
          ? {
              ...col,
              items: [
                ...col.items,
                { id: newId, name: '', price: '', description: '' },
              ],
            }
          : col
      ),
    }));
  };

  const deleteItem = (colId: string, itemId: string) => {
    setDraft((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === colId
          ? { ...col, items: col.items.filter((it) => it.id !== itemId) }
          : col
      ),
    }));
  };

  const displayData = isEditing ? draft : savedData;

  return (
    <section className="preprod-card" id="preproductionAddons">
      {/* Header */}
      <div className="preprod-head">
        {isEditing ? (
          <>
            <AutoResizeTextarea
              className="preprod-title-input"
              value={draft.title}
              onChange={(val) => setDraft((prev) => ({ ...prev, title: val }))}
              placeholder="Tiêu đề khối hỗ trợ..."
              ariaLabel="Tiêu đề khối hỗ trợ chuẩn hóa đầu vào"
            />
            <AutoResizeTextarea
              className="preprod-subtitle-input"
              value={draft.subtitle}
              onChange={(val) => setDraft((prev) => ({ ...prev, subtitle: val }))}
              placeholder="Mô tả phụ..."
              ariaLabel="Mô tả phụ khối hỗ trợ chuẩn hóa đầu vào"
            />
          </>
        ) : (
          <>
            <h2 className="preprod-title">{displayData.title}</h2>
            {displayData.subtitle ? (
              <p className="preprod-subtitle">{displayData.subtitle}</p>
            ) : null}
          </>
        )}
      </div>

      {/* 2-Column Body */}
      <div className="preprod-grid">
        {displayData.columns.map((col) => (
          <div className="preprod-col" key={col.id}>
            <div className="preprod-col-head">
              <div className="preprod-col-title-wrap">
                {isEditing ? (
                  <button
                    type="button"
                    className="preprod-col-icon preprod-col-icon-btn"
                    data-icon-trigger="1"
                    title={`Đổi icon (${col.icon})`}
                    aria-label={`Đổi icon cột ${col.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      const rect = e.currentTarget.getBoundingClientRect();
                      setIconPicker((prev) =>
                        prev?.deliverableId === col.id
                          ? null
                          : { deliverableId: col.id, currentIcon: col.icon, anchorRect: rect }
                      );
                    }}
                  >
                    <span className="ms" style={{ fontSize: 17 }}>
                      {col.icon}
                    </span>
                  </button>
                ) : (
                  <span className="preprod-col-icon">
                    <span className="ms" style={{ fontSize: 17 }}>
                      {col.icon}
                    </span>
                  </span>
                )}
                {isEditing ? (
                  <AutoResizeTextarea
                    className="preprod-col-title"
                    value={col.title}
                    onChange={(val) => updateColumnTitle(col.id, val)}
                    placeholder="Tên nhóm..."
                    ariaLabel={`Tên nhóm ${col.title}`}
                  />
                ) : (
                  <h3 className="preprod-col-title">{col.title}</h3>
                )}
              </div>

              {isEditing ? (
                <button
                  type="button"
                  className="btn-outline"
                  style={{ padding: '4px 10px', fontSize: 11.5, flexShrink: 0 }}
                  onClick={() => addItem(col.id)}
                >
                  + Thêm
                </button>
              ) : null}
            </div>

            <div className="preprod-items">
              {col.items.map((item) => (
                <div className="preprod-item" key={item.id}>
                  <div className="preprod-item-top">
                    {isEditing ? (
                      <>
                        <div style={{ flex: '1 1 180px', minWidth: 0 }}>
                          <AutoResizeTextarea
                            className="preprod-item-name"
                            value={item.name}
                            onChange={(val) =>
                              updateItemField(col.id, item.id, 'name', val)
                            }
                            placeholder="Tên hạng mục..."
                            ariaLabel="Tên hạng mục"
                          />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <AutoResizeTextarea
                            className="preprod-item-price nums"
                            value={item.price}
                            onChange={(val) =>
                              updateItemField(col.id, item.id, 'price', val)
                            }
                            placeholder="Khoảng giá..."
                            ariaLabel="Đơn giá tham khảo"
                          />
                          <button
                            type="button"
                            className="mini-icon-btn del"
                            onClick={() => deleteItem(col.id, item.id)}
                            title="Xóa hạng mục"
                            aria-label="Xóa hạng mục"
                          >
                            <span className="ms" style={{ fontSize: 15 }}>
                              close
                            </span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="preprod-item-name">{item.name}</div>
                        <div className="preprod-item-price nums">{item.price}</div>
                      </>
                    )}
                  </div>

                  {isEditing ? (
                    <AutoResizeTextarea
                      className="preprod-item-desc"
                      value={item.description}
                      onChange={(val) =>
                        updateItemField(col.id, item.id, 'description', val)
                      }
                      placeholder="Mô tả phạm vi thực hiện..."
                      ariaLabel="Mô tả hạng mục"
                    />
                  ) : item.description ? (
                    <div className="preprod-item-desc">{item.description}</div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Note */}
      {isEditing || displayData.footerNote ? (
        <div className="preprod-foot">
          {isEditing ? (
            <AutoResizeTextarea
              value={draft.footerNote}
              onChange={(val) => setDraft((prev) => ({ ...prev, footerNote: val }))}
              placeholder="Ghi chú chân card..."
              ariaLabel="Ghi chú chân card"
            />
          ) : (
            displayData.footerNote
          )}
        </div>
      ) : null}

      {/* Dirty Bar in Edit Mode */}
      {isDirty ? (
        <div className="card-dirty-bar">
          <span className="card-dirty-label">
            <span className="ms" style={{ fontSize: 15 }}>
              edit_note
            </span>{' '}
            Chưa lưu thay đổi khối Hỗ trợ đầu vào
          </span>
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
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </div>
      ) : null}

      <IconPickerPopover
        key={iconPicker?.deliverableId || 'preprod-closed'}
        state={iconPicker}
        onSelect={updateColumnIcon}
        onClose={() => setIconPicker(null)}
      />
    </section>
  );
}

export default function PreproductionAddonsSection() {
  const { isEditing, settingsMap } = useServiceGuide();
  const key = `${isEditing ? '1' : '0'}|${settingsMap.preproduction_addons || ''}`;
  return <PreproductionAddonsInner key={key} />;
}
