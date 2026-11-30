'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: number;
  title: string;
  message?: string;
  type: ToastType;
  duration: number;
}

const ICONS: Record<ToastType, string> = {
  success: 'check_circle',
  error: 'error',
  info: 'info',
  warning: 'warning',
};

function ToastRow({
  toast,
  onRemove,
}: {
  toast: ToastItem;
  onRemove: (id: number) => void;
}) {
  const [shown, setShown] = useState(false);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(false);
  const remainingRef = useRef(toast.duration);
  const lastTickRef = useRef(0);
  const closedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const removeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    if (closedRef.current) return;
    closedRef.current = true;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setShown(false);
    removeTimerRef.current = setTimeout(() => onRemove(toast.id), 280);
  }, [onRemove, toast.id]);

  useEffect(() => {
    const enterRaf = requestAnimationFrame(() => setShown(true));
    lastTickRef.current = performance.now();

    const tick = (now: number) => {
      if (closedRef.current) return;
      if (!pausedRef.current) {
        remainingRef.current -= now - lastTickRef.current;
        const pct = Math.max(0, remainingRef.current / toast.duration);
        if (fillRef.current) {
          fillRef.current.style.transform = `scaleX(${pct})`;
        }
        if (remainingRef.current <= 0) {
          dismiss();
          return;
        }
      }
      lastTickRef.current = now;
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(enterRaf);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (removeTimerRef.current !== null) clearTimeout(removeTimerRef.current);
    };
  }, [dismiss, toast.duration]);

  return (
    <div
      className={`toast ${toast.type}${shown ? ' show' : ''}`}
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
        lastTickRef.current = performance.now();
      }}
    >
      <span className="toast-icon">
        <span className="ms">{ICONS[toast.type] || 'info'}</span>
      </span>
      <div className="toast-content">
        <div className="toast-title">{toast.title}</div>
        {toast.message ? <div className="toast-msg">{toast.message}</div> : null}
      </div>
      <button type="button" className="toast-close" aria-label="Đóng" onClick={dismiss}>
        <span className="ms" style={{ fontSize: 16 }}>
          close
        </span>
      </button>
      <div className="toast-bar-track">
        <div ref={fillRef} className="toast-bar-fill" />
      </div>
    </div>
  );
}

export default function ToastContainer({
  toasts,
  onRemove,
}: {
  toasts: ToastItem[];
  onRemove: (id: number) => void;
}) {
  return (
    <div className="toast-container" id="toastContainer">
      {toasts.map((t) => (
        <ToastRow key={t.id} toast={t} onRemove={onRemove} />
      ))}
    </div>
  );
}
