'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DESIGN_ICONS_PRESET } from '@/lib/constants';

export interface IconPickerState {
  deliverableId: string;
  currentIcon: string;
  anchorRect: DOMRect;
}

export default function IconPickerPopover({
  state,
  onSelect,
  onClose,
}: {
  state: IconPickerState | null;
  onSelect: (deliverableId: string, iconName: string) => void;
  onClose: () => void;
}) {
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');

  // Reset search query when target deliverable changes (via key on inner content)
  useLayoutEffect(() => {
    const el = popoverRef.current;
    if (!state || !el) return;

    el.style.left = '0px';
    el.style.top = '0px';

    const popRect = el.getBoundingClientRect();
    const anchor = state.anchorRect;

    let left = anchor.left;
    let top = anchor.bottom + 8;

    if (left + popRect.width > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - popRect.width - 12);
    }
    if (left < 12) left = 12;

    if (top + popRect.height > window.innerHeight - 12) {
      top = Math.max(12, anchor.top - popRect.height - 8);
    }

    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }, [state]);

  useEffect(() => {
    if (!state) return;
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        onClose();
      }
    };

    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (popoverRef.current?.contains(target)) return;
      if (target?.closest('[data-icon-trigger]')) return;
      onClose();
    };

    window.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('mousedown', onPointerDown, true);

    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('mousedown', onPointerDown, true);
    };
  }, [onClose, state]);

  const normalizedQuery = query.trim().toLowerCase().replace(/\s+/g, '_');

  const filteredIcons = useMemo(() => {
    if (!normalizedQuery) return DESIGN_ICONS_PRESET;
    return DESIGN_ICONS_PRESET.filter((ic) => ic.includes(normalizedQuery));
  }, [normalizedQuery]);

  if (!state || typeof document === 'undefined') return null;

  const customCandidate =
    normalizedQuery && !DESIGN_ICONS_PRESET.includes(normalizedQuery) ? normalizedQuery : '';

  return createPortal(
    <div
      ref={popoverRef}
      className="icon-picker-popover"
      role="dialog"
      aria-label="Chọn biểu tượng"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="icon-picker-search-row">
        <span className="icon-picker-preview" title="Xem trước icon">
          <span className="ms" style={{ fontSize: 18 }}>
            {normalizedQuery || state.currentIcon || 'widgets'}
          </span>
        </span>
        <input
          ref={inputRef}
          type="text"
          className="icon-picker-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && normalizedQuery) {
              e.preventDefault();
              onSelect(state.deliverableId, normalizedQuery);
            }
          }}
          placeholder="Tìm hoặc nhập tên icon..."
        />
      </div>

      {customCandidate ? (
        <button
          type="button"
          className="icon-picker-custom-btn"
          onClick={() => onSelect(state.deliverableId, customCandidate)}
        >
          <span className="ms" style={{ fontSize: 17 }}>
            {customCandidate}
          </span>
          <span>
            Dùng icon <strong>&ldquo;{customCandidate}&rdquo;</strong>
          </span>
        </button>
      ) : null}

      <div className="icon-picker-grid">
        {filteredIcons.map((iconName) => {
          const isActive = iconName === state.currentIcon;
          return (
            <button
              key={iconName}
              type="button"
              className={`icon-picker-cell${isActive ? ' active' : ''}`}
              onClick={() => onSelect(state.deliverableId, iconName)}
              title={iconName}
              aria-label={iconName}
            >
              <span className="ms" style={{ fontSize: 18 }}>
                {iconName}
              </span>
            </button>
          );
        })}
        {!filteredIcons.length && !customCandidate ? (
          <div className="icon-picker-empty">Không có trong danh sách gợi ý</div>
        ) : null}
      </div>
    </div>,
    document.body
  );
}
