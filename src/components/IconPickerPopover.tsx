'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DESIGN_ICON_CATALOG,
  ICON_CATEGORIES,
  type IconCatalogEntry,
  type IconCategoryId,
} from '@/lib/constants';

export interface IconPickerState {
  deliverableId: string;
  currentIcon: string;
  anchorRect: DOMRect;
}

function normalizeSearchText(val: string): string {
  return String(val || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim();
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
  const [activeCategory, setActiveCategory] = useState<IconCategoryId>('all');
  const [hoveredEntry, setHoveredEntry] = useState<IconCatalogEntry | null>(null);

  const normalizedQuery = normalizeSearchText(query);
  const ligatureQuery = query.trim().toLowerCase().replace(/\s+/g, '_');

  const filteredIcons = useMemo(() => {
    const byCategory =
      activeCategory === 'all'
        ? DESIGN_ICON_CATALOG
        : DESIGN_ICON_CATALOG.filter((item) => item.category === activeCategory);

    if (!normalizedQuery) return byCategory;

    const words = normalizedQuery.split(/\s+/).filter(Boolean);
    return byCategory.filter((item) => {
      const haystack = `${item.name.replace(/_/g, ' ')} ${item.name} ${normalizeSearchText(item.label)} ${item.keywords}`;
      return words.every((w) => haystack.includes(w));
    });
  }, [activeCategory, normalizedQuery]);

  // Position & clamp popover inside viewport bounds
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
  }, [state, activeCategory, filteredIcons.length]);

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

  if (!state || typeof document === 'undefined') return null;

  const isExactLigatureInput = /^[a-z0-9_]+$/.test(ligatureQuery);
  const customCandidate =
    isExactLigatureInput && !DESIGN_ICON_CATALOG.some((ic) => ic.name === ligatureQuery)
      ? ligatureQuery
      : '';

  const activeEntry =
    hoveredEntry ||
    DESIGN_ICON_CATALOG.find((ic) => ic.name === state.currentIcon) ||
    null;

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
            {hoveredEntry?.name ||
              (isExactLigatureInput ? ligatureQuery : '') ||
              state.currentIcon ||
              'widgets'}
          </span>
        </span>
        <input
          ref={inputRef}
          type="text"
          className="icon-picker-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              if (filteredIcons.length > 0 && normalizedQuery && !customCandidate) {
                e.preventDefault();
                onSelect(state.deliverableId, filteredIcons[0].name);
              } else if (customCandidate) {
                e.preventDefault();
                onSelect(state.deliverableId, customCandidate);
              }
            }
          }}
          placeholder="Tìm (logo, màu, sàn, sale, 3d, ngày...)"
        />
      </div>

      <div className="icon-picker-tabs" role="tablist" aria-label="Nhóm biểu tượng">
        {ICON_CATEGORIES.map((cat) => {
          const selected = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className={`icon-picker-tab${selected ? ' active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
            </button>
          );
        })}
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
            Dùng tên icon Google: <strong>&ldquo;{customCandidate}&rdquo;</strong>
          </span>
        </button>
      ) : null}

      <div className="icon-picker-grid">
        {filteredIcons.map((entry) => {
          const isActive = entry.name === state.currentIcon;
          return (
            <button
              key={entry.name}
              type="button"
              className={`icon-picker-cell${isActive ? ' active' : ''}`}
              onClick={() => onSelect(state.deliverableId, entry.name)}
              onMouseEnter={() => setHoveredEntry(entry)}
              onMouseLeave={() => setHoveredEntry(null)}
              title={`${entry.label} (${entry.name})`}
              aria-label={`${entry.label} (${entry.name})`}
            >
              <span className="ms" style={{ fontSize: 18 }}>
                {entry.name}
              </span>
            </button>
          );
        })}
        {!filteredIcons.length && !customCandidate ? (
          <div className="icon-picker-empty">
            Không khớp gợi ý. Bạn có thể gõ tên Material Symbol tiếng Anh (vd: verified_user).
          </div>
        ) : null}
      </div>

      <div className="icon-picker-footer">
        <span className="icon-picker-footer-label">
          {activeEntry ? activeEntry.label : 'Chọn biểu tượng'}
        </span>
        <span className="icon-picker-footer-meta">
          {hoveredEntry
            ? hoveredEntry.name
            : `${filteredIcons.length} biểu tượng`}
        </span>
      </div>
    </div>,
    document.body
  );
}
