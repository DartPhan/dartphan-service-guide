'use client';

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

export default function AutoResizeTextarea({
  value,
  onChange,
  className = '',
  placeholder,
  ariaLabel,
  registerRef,
  onClick,
}: {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
  ariaLabel?: string;
  registerRef?: (el: HTMLTextAreaElement | null) => void;
  onClick?: (e: React.MouseEvent<HTMLTextAreaElement>) => void;
}) {
  const localRef = useRef<HTMLTextAreaElement | null>(null);

  const adjustHeight = useCallback(() => {
    const el = localRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, []);

  useLayoutEffect(() => {
    adjustHeight();
  }, [value, adjustHeight]);

  useEffect(() => {
    window.addEventListener('resize', adjustHeight);
    return () => window.removeEventListener('resize', adjustHeight);
  }, [adjustHeight]);

  return (
    <textarea
      ref={(el) => {
        localRef.current = el;
        registerRef?.(el);
      }}
      rows={1}
      className={`inline-textarea ${className}`.trim()}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onClick={onClick}
      placeholder={placeholder}
      aria-label={ariaLabel}
    />
  );
}
