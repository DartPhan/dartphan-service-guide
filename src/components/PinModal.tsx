'use client';

import { useEffect, useRef, useState } from 'react';
import type { ToastType } from './ToastContainer';

export default function PinModal({
  open,
  onClose,
  onSuccess,
  onShowToast,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => Promise<void> | void;
  onShowToast: (title: string, message?: string, type?: ToastType) => void;
}) {
  const [pin, setPin] = useState('');
  const [checking, setChecking] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 100);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pin.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }

    setChecking(true);
    try {
      const res = await fetch('/api/admin/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: trimmed }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (data.ok && res.ok) {
        setPin('');
        await onSuccess();
      } else {
        onShowToast(
          'Không thể mở khóa',
          data.error || 'Vui lòng kiểm tra lại mã PIN quản trị.',
          'error'
        );
        setPin('');
        inputRef.current?.focus();
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Lỗi không xác định';
      onShowToast('Lỗi xác thực', message, 'error');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      className={`modal-backdrop${open ? '' : ' hidden'}`}
      id="pinModal"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setPin('');
          onClose();
        }
      }}
    >
      <div className="modal-card pin-card">
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: 'var(--surface-muted)',
            margin: '0 auto 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span className="ms" style={{ fontSize: 22 }}>
            lock
          </span>
        </div>
        <h3 style={{ margin: '0 0 6px', fontSize: 18 }}>Mở khóa Chế độ Chỉnh sửa</h3>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>
          Nhập mã PIN quản trị của d.artphan
        </p>
        <form onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="password"
            id="pinInput"
            className="pin-input"
            maxLength={12}
            placeholder="••••"
            autoComplete="off"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
          />
          <button type="submit" className="btn-submit" id="btnUnlock" disabled={checking}>
            {checking ? 'Đang kiểm tra...' : 'Mở khóa'}
          </button>
        </form>
        <button
          type="button"
          style={{
            marginTop: 12,
            border: 'none',
            background: 'none',
            color: 'var(--text-muted)',
            fontSize: 12.5,
            cursor: 'pointer',
          }}
          onClick={() => {
            setPin('');
            onClose();
          }}
        >
          Quay lại trang khách
        </button>
      </div>
    </div>
  );
}
