'use client';

import { useMemo, useRef, useState } from 'react';
import { parsePricingFaq } from '@/lib/constants';
import type { FaqItem } from '@/lib/types';
import { useServiceGuide } from './AppShellContext';
import AutoResizeTextarea from './AutoResizeTextarea';

function PricingFaqInner() {
  const { isEditing, settingsMap, onSavedSettings, showToast } = useServiceGuide();

  const savedFaq = useMemo(
    () => parsePricingFaq(settingsMap.pricing_faq),
    [settingsMap.pricing_faq]
  );

  const [openId, setOpenId] = useState<string | null>(savedFaq[0]?.id || null);
  const [draftFaq, setDraftFaq] = useState<FaqItem[]>(savedFaq);
  const [saving, setSaving] = useState(false);
  const seqRef = useRef(1);

  const isDirty = isEditing && JSON.stringify(draftFaq) !== JSON.stringify(savedFaq);

  const handleReset = () => {
    setDraftFaq(savedFaq);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const cleaned = draftFaq
        .map((it) => ({
          id: it.id,
          question: it.question.trim(),
          answer: it.answer.replace(/\s+$/, ''),
        }))
        .filter((it) => it.question.length > 0);

      const serialized = JSON.stringify(cleaned);
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pricing_faq: serialized }),
      });
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Không thể lưu FAQ.');
      }

      onSavedSettings({ pricing_faq: serialized });
      showToast('Đã lưu danh sách FAQ', '', 'success');
    } catch (err) {
      showToast('Lỗi khi lưu', err instanceof Error ? err.message : 'Lỗi không xác định', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!isEditing && !savedFaq.length) return null;

  return (
    <section className="faq-section" id="pricingFaq">
      <div className="faq-head">
        <h2>Câu hỏi thường gặp</h2>
        {isEditing ? (
          <button
            type="button"
            className="btn-add-inline"
            style={{ display: 'inline-flex' }}
            onClick={() =>
              setDraftFaq((prev) => [
                ...prev,
                { id: `faq_${Date.now()}_${seqRef.current++}`, question: '', answer: '' },
              ])
            }
          >
            <span className="ms" style={{ fontSize: 16 }}>
              add
            </span>{' '}
            Thêm câu hỏi
          </button>
        ) : null}
      </div>

      <div className="faq-list">
        {isEditing ? (
          <>
            {draftFaq.map((item, idx) => (
              <div className="faq-edit-item" key={item.id}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <span
                    className="wf-num"
                    style={{ marginTop: 4, flexShrink: 0 }}
                  >
                    {idx + 1}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <AutoResizeTextarea
                      value={item.question}
                      onChange={(val) =>
                        setDraftFaq((prev) =>
                          prev.map((q) => (q.id === item.id ? { ...q, question: val } : q))
                        )
                      }
                      className="addon-name"
                      placeholder="Nhập câu hỏi..."
                      ariaLabel={`Câu hỏi FAQ ${idx + 1}`}
                    />
                  </div>
                  <button
                    type="button"
                    className="mini-icon-btn del"
                    style={{ flexShrink: 0 }}
                    onClick={() =>
                      setDraftFaq((prev) => prev.filter((q) => q.id !== item.id))
                    }
                    title="Xóa câu hỏi"
                  >
                    <span className="ms" style={{ fontSize: 15 }}>
                      close
                    </span>
                  </button>
                </div>
                <div style={{ paddingLeft: 28 }}>
                  <AutoResizeTextarea
                    value={item.answer}
                    onChange={(val) =>
                      setDraftFaq((prev) =>
                        prev.map((q) => (q.id === item.id ? { ...q, answer: val } : q))
                      )
                    }
                    className="addon-desc"
                    placeholder="Nhập câu trả lời chi tiết..."
                    ariaLabel={`Trả lời FAQ ${idx + 1}`}
                  />
                </div>
              </div>
            ))}

            {isDirty ? (
              <div className="card-dirty-bar">
                <span className="card-dirty-label">Chưa lưu chỉnh sửa FAQ</span>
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
                    {saving ? 'Đang lưu...' : 'Lưu FAQ'}
                  </button>
                </div>
              </div>
            ) : null}
          </>
        ) : (
          savedFaq.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div className="faq-item" key={item.id}>
                <button
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                >
                  <span>{item.question}</span>
                  <span className="ms" style={{ fontSize: 20, flexShrink: 0 }}>
                    {isOpen ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {isOpen ? <div className="faq-answer">{item.answer}</div> : null}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

export default function PricingFaqSection() {
  const { isEditing, settingsMap } = useServiceGuide();
  const key = `${isEditing ? '1' : '0'}|${settingsMap.pricing_faq || ''}`;
  return <PricingFaqInner key={key} />;
}
