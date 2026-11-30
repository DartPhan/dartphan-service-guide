'use client';

import { useState } from 'react';
import {
  DEFAULT_SCOPE_BAR_BTN_ADDONS,
  DEFAULT_SCOPE_BAR_BTN_BRIEF,
  DEFAULT_SCOPE_BAR_DESC,
  DEFAULT_SCOPE_BAR_TITLE,
} from '@/lib/constants';
import { useServiceGuide } from './AppShellContext';
import AutoResizeTextarea from './AutoResizeTextarea';

function ScopeBarInner({
  addonsDefaultCat,
  onScrollToBrief,
}: {
  addonsDefaultCat: string;
  onScrollToBrief: () => void;
}) {
  const { isEditing, settingsMap, openAddonsModal, onSavedSettings, showToast } =
    useServiceGuide();

  const savedTitle = settingsMap.scope_bar_title || DEFAULT_SCOPE_BAR_TITLE;
  const savedDesc =
    settingsMap.scope_bar_desc !== undefined ? settingsMap.scope_bar_desc : DEFAULT_SCOPE_BAR_DESC;
  const savedBtnAddons = settingsMap.scope_bar_btn_addons || DEFAULT_SCOPE_BAR_BTN_ADDONS;
  const savedBtnBrief = settingsMap.scope_bar_btn_brief || DEFAULT_SCOPE_BAR_BTN_BRIEF;

  const [title, setTitle] = useState(savedTitle);
  const [desc, setDesc] = useState(savedDesc);
  const [btnAddons, setBtnAddons] = useState(savedBtnAddons);
  const [btnBrief, setBtnBrief] = useState(savedBtnBrief);
  const [saving, setSaving] = useState(false);

  const isDirty =
    isEditing &&
    (title !== savedTitle ||
      desc !== savedDesc ||
      btnAddons !== savedBtnAddons ||
      btnBrief !== savedBtnBrief);

  const handleReset = () => {
    setTitle(savedTitle);
    setDesc(savedDesc);
    setBtnAddons(savedBtnAddons);
    setBtnBrief(savedBtnBrief);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updates: Record<string, string> = {
        scope_bar_title: title.trim() || DEFAULT_SCOPE_BAR_TITLE,
        scope_bar_desc: desc.trim(),
        scope_bar_btn_addons: btnAddons.trim() || DEFAULT_SCOPE_BAR_BTN_ADDONS,
        scope_bar_btn_brief: btnBrief.trim() || DEFAULT_SCOPE_BAR_BTN_BRIEF,
      };
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Không thể lưu nội dung khối Scope riêng.');
      }
      onSavedSettings(updates);
      showToast('Đã lưu khối Scope riêng', '', 'success');
    } catch (err) {
      showToast('Lỗi khi lưu', err instanceof Error ? err.message : 'Lỗi không xác định', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!isEditing) {
    return (
      <div className="addons-thin-bar">
        <div className="scope-bar-copy">
          <div className="addons-thin-text">{savedTitle}</div>
          {savedDesc ? <div className="scope-bar-desc">{savedDesc}</div> : null}
        </div>
        <div className="addons-thin-actions">
          <button
            type="button"
            className="btn-outline"
            onClick={() => openAddonsModal(addonsDefaultCat)}
          >
            {savedBtnAddons}
          </button>
          <button type="button" className="nav-cta" onClick={onScrollToBrief}>
            {savedBtnBrief}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ marginBottom: 44 }}>
      <div className="addons-thin-bar" style={{ marginBottom: isDirty ? 0 : undefined }}>
        <div className="scope-bar-copy">
          <AutoResizeTextarea
            className="addons-thin-text"
            value={title}
            onChange={setTitle}
            placeholder="Tiêu đề khối Scope riêng..."
            ariaLabel="Tiêu đề khối Scope riêng"
          />
          <AutoResizeTextarea
            className="scope-bar-desc"
            value={desc}
            onChange={setDesc}
            placeholder="Mô tả ngắn (có thể để trống)..."
            ariaLabel="Mô tả khối Scope riêng"
          />
        </div>

        <div className="addons-thin-actions">
          <div className="scope-inline-btn-wrap">
            <input
              type="text"
              className="btn-outline"
              style={{ width: 140, cursor: 'text', textAlign: 'center' }}
              value={btnAddons}
              onChange={(e) => setBtnAddons(e.target.value)}
              aria-label="Nhãn nút xem bảng giá lẻ"
            />
            <button
              type="button"
              className="mini-icon-btn"
              onClick={() => openAddonsModal(addonsDefaultCat)}
              title="Mở xem Bảng giá lẻ"
            >
              <span className="ms" style={{ fontSize: 15 }}>
                open_in_new
              </span>
            </button>
          </div>

          <div className="scope-inline-btn-wrap">
            <input
              type="text"
              className="nav-cta"
              style={{ width: 175, cursor: 'text', textAlign: 'center' }}
              value={btnBrief}
              onChange={(e) => setBtnBrief(e.target.value)}
              aria-label="Nhãn nút báo giá Scope riêng"
            />
            <button
              type="button"
              className="mini-icon-btn"
              onClick={onScrollToBrief}
              title="Cuộn xuống Form Brief"
            >
              <span className="ms" style={{ fontSize: 15 }}>
                arrow_downward
              </span>
            </button>
          </div>
        </div>
      </div>

      {isDirty ? (
        <div
          className="card-dirty-bar"
          style={{ borderRadius: '0 0 14px 14px', borderTop: 'none', border: '1px solid var(--border)' }}
        >
          <span className="card-dirty-label">Chưa lưu khối Scope riêng</span>
          <div className="card-dirty-actions">
            <button type="button" className="btn-dirty-cancel" onClick={handleReset} disabled={saving}>
              Hủy
            </button>
            <button type="button" className="btn-dirty-save" onClick={handleSave} disabled={saving}>
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function ScopeBarSection({
  addonsDefaultCat,
  onScrollToBrief,
}: {
  addonsDefaultCat: string;
  onScrollToBrief: () => void;
}) {
  const { isEditing, settingsMap } = useServiceGuide();
  const scopeKey = `${isEditing ? '1' : '0'}|${settingsMap.scope_bar_title || ''}|${settingsMap.scope_bar_desc || ''}|${settingsMap.scope_bar_btn_addons || ''}|${settingsMap.scope_bar_btn_brief || ''}`;

  return (
    <ScopeBarInner
      key={scopeKey}
      addonsDefaultCat={addonsDefaultCat}
      onScrollToBrief={onScrollToBrief}
    />
  );
}
