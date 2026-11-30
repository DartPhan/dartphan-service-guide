'use client';

import { useMemo, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import {
  BRIEF_NEED_CHIPS,
  SLUG_MAP,
  buildBriefMessage,
  formatVnDate,
  resolveBriefChipLabelForCategory,
  toIsoDate,
} from '@/lib/constants';
import type { BriefSubmitResponse } from '@/lib/types';
import { useServiceGuide } from './AppShellContext';

const QUICK_TIMELINES = [
  { days: 7, label: 'Gấp < 1 tuần' },
  { days: 14, label: '2 tuần' },
  { days: 30, label: '1 tháng' },
  { days: 0, label: 'Linh hoạt' },
];

export default function BriefSection({ initialCatSlug = '' }: { initialCatSlug?: string }) {
  const { briefContext, setBriefContext, openContactModal, showToast } = useServiceGuide();

  const [selectedNeeds, setSelectedNeeds] = useState<Set<string>>(() => {
    const initialSet = new Set<string>();
    const slugCats = initialCatSlug
      ? initialCatSlug
          .split(',')
          .map((s) => SLUG_MAP[s.trim()])
          .filter(Boolean)
      : [];
    const candidates = briefContext?.category ? [briefContext.category] : slugCats;
    candidates.forEach((c) => {
      const mappedLabel = resolveBriefChipLabelForCategory(c);
      if (mappedLabel) initialSet.add(mappedLabel);
    });
    return initialSet;
  });

  const [quickTimelineLabel, setQuickTimelineLabel] = useState('');
  const [showCustomDates, setShowCustomDates] = useState(false);
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [brand, setBrand] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState(''); // Honeypot trap
  const [submitting, setSubmitting] = useState(false);

  const [submittedState, setSubmittedState] = useState<{
    leadId: string;
    clientName: string;
    messageTemplate: string;
    notificationWarning?: string;
  } | null>(null);

  const toggleNeed = (label: string) => {
    setSelectedNeeds((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  const timelineDisplayText = useMemo(() => {
    if ((showCustomDates || !quickTimelineLabel) && (dateStart || dateEnd)) {
      if (dateStart && dateEnd) {
        const diffMs = new Date(dateEnd).getTime() - new Date(dateStart).getTime();
        const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
        const rangeStr = `${formatVnDate(dateStart)} → ${formatVnDate(dateEnd)}`;
        if (quickTimelineLabel) return `${rangeStr} (${quickTimelineLabel})`;
        if (days >= 0) return `${rangeStr} (${days === 0 ? 'trong ngày' : `${days} ngày`})`;
        return rangeStr;
      }
      if (dateStart) return `Từ ${formatVnDate(dateStart)}`;
      if (dateEnd) return `Trước ${formatVnDate(dateEnd)}`;
    }
    return quickTimelineLabel || '';
  }, [showCustomDates, dateStart, dateEnd, quickTimelineLabel]);

  const pickQuickTimeline = (days: number, label: string) => {
    setQuickTimelineLabel(label);
    if (days > 0) {
      const start = new Date();
      const end = new Date();
      end.setDate(start.getDate() + days);
      setDateStart(toIsoDate(start));
      setDateEnd(toIsoDate(end));
    } else {
      setDateStart('');
      setDateEnd('');
    }
  };

  const handleDateStartChange = (value: string) => {
    setQuickTimelineLabel('');
    setDateStart(value);
    if (value && dateEnd && value > dateEnd) {
      setDateEnd(value);
    }
  };

  const handleDateEndChange = (value: string) => {
    setQuickTimelineLabel('');
    if (value && dateStart && value < dateStart) {
      setDateEnd(dateStart);
      return;
    }
    setDateEnd(value);
  };

  const handleBriefSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName || !trimmedPhone) {
      showToast(
        'Thiếu thông tin liên hệ',
        'Vui lòng nhập Tên của bạn và Kênh liên hệ.',
        'warning'
      );
      return;
    }

    const interestedItems: string[] = [];
    const chosenCategories = new Set<string>();

    if (briefContext?.label) {
      interestedItems.push(briefContext.label);
      if (briefContext.category) chosenCategories.add(briefContext.category);
    }

    BRIEF_NEED_CHIPS.forEach((chip) => {
      if (selectedNeeds.has(chip.label)) {
        interestedItems.push(chip.label);
        chosenCategories.add(chip.category);
      }
    });

    if (!interestedItems.length) {
      showToast(
        'Chưa chọn nhu cầu thiết kế',
        'Vui lòng chọn ít nhất 1 chip nhu cầu phía trên.',
        'warning'
      );
      return;
    }

    setSubmitting(true);
    const payload = {
      client_name: trimmedName,
      phone_zalo: trimmedPhone,
      brand_name: brand.trim(),
      email: email.trim(),
      selected_categories: [...chosenCategories].join(', '),
      interested_service: interestedItems.join(', '),
      timeline_range: timelineDisplayText,
      budget: '',
      notes: notes.trim(),
      website_url: websiteUrl,
    };

    try {
      const res = await fetch('/api/brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as BriefSubmitResponse & { error?: string };
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Không thể lưu yêu cầu Brief.');
      }

      const finalMessage =
        data.message_template || buildBriefMessage(data.lead_id, payload);

      // Confirmation screen shown inline — user explicitly clicks CTA to open Contact Modal
      setSubmittedState({
        leadId: data.lead_id,
        clientName: payload.client_name,
        messageTemplate: finalMessage,
        notificationWarning: data.notification_warning,
      });

      trackEvent('brief_submit', {
        lead_id: data.lead_id,
        interested_service: payload.interested_service,
      });

      showToast('Đã lưu hồ sơ Brief', `Mã hồ sơ: ${data.lead_id}`, 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Lỗi không xác định';
      showToast('Không thể lưu yêu cầu', message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const resetBriefForm = () => {
    setName('');
    setPhone('');
    setBrand('');
    setEmail('');
    setSelectedNeeds(new Set());
    setBriefContext(null);
    setQuickTimelineLabel('');
    setShowCustomDates(false);
    setDateStart('');
    setDateEnd('');
    setNotes('');
    setWebsiteUrl('');
    setSubmittedState(null);
  };

  return (
    <section className="brief-card-single" id="briefSection">
      <div className="brief-single-head">
        <h2>Gửi yêu cầu Scope riêng</h2>
      </div>

      {briefContext && !submittedState ? (
        <div className="brief-context-pill" id="briefContextPill">
          <span>Đang quan tâm: {briefContext.label}</span>
          <button
            type="button"
            onClick={() => setBriefContext(null)}
            aria-label="Bỏ chọn mục đang quan tâm"
            title="Bỏ chọn"
          >
            ×
          </button>
        </div>
      ) : null}

      <form
        id="briefForm"
        className={`form-grid${submittedState ? ' hidden' : ''}`}
        onSubmit={handleBriefSubmit}
      >
        {/* Honeypot anti-spam trap (hidden from real users) */}
        <input
          type="text"
          name="website_url"
          className="hp-trap"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
        />

        {/* 1. Nhu cầu thiết kế (1 hàng Chips chọn nhiều) */}
        <div className="field full">
          <label>Nhu cầu thiết kế *</label>
          <div className="f-chip-group" id="briefNeedChips">
            {BRIEF_NEED_CHIPS.map((chip) => {
              const active = selectedNeeds.has(chip.label);
              return (
                <button
                  key={chip.id}
                  type="button"
                  className={`f-chip${active ? ' active' : ''}`}
                  onClick={() => toggleNeed(chip.label)}
                >
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Tiến độ mong muốn */}
        <div className="field full">
          <label>Tiến độ mong muốn</label>
          <div className="time-quick-chips" id="timeQuickChips" style={{ marginBottom: 0 }}>
            {QUICK_TIMELINES.map((q) => (
              <button
                key={q.label}
                type="button"
                className={`tq-chip${quickTimelineLabel === q.label ? ' active' : ''}`}
                data-days={q.days}
                onClick={() => pickQuickTimeline(q.days, q.label)}
              >
                {q.label}
              </button>
            ))}
            <button
              type="button"
              className={`date-toggle-btn${showCustomDates ? ' active' : ''}`}
              onClick={() => setShowCustomDates((prev) => !prev)}
            >
              <span className="ms" style={{ fontSize: 15 }}>
                calendar_today
              </span>{' '}
              Chọn ngày cụ thể
            </button>
          </div>

          {showCustomDates ? (
            <div className="date-range-labeled" id="customDateWrap">
              <div className="date-sub-field">
                <label htmlFor="fDateStart">Từ ngày</label>
                <input
                  type="date"
                  id="fDateStart"
                  value={dateStart}
                  onChange={(e) => handleDateStartChange(e.target.value)}
                />
              </div>
              <div className="date-sub-field">
                <label htmlFor="fDateEnd">Đến ngày</label>
                <input
                  type="date"
                  id="fDateEnd"
                  min={dateStart || undefined}
                  value={dateEnd}
                  onChange={(e) => handleDateEndChange(e.target.value)}
                />
              </div>
            </div>
          ) : null}

          {timelineDisplayText ? (
            <div id="dateSummary" className="date-summary">
              Khoảng thời gian dự kiến: {timelineDisplayText}
            </div>
          ) : null}
        </div>

        {/* 3. Thông tin liên hệ */}
        <div className="field">
          <label htmlFor="fName">Tên của bạn *</label>
          <input
            id="fName"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="VD: Nguyễn Minh Anh"
          />
        </div>
        <div className="field">
          <label htmlFor="fPhone">Kênh liên hệ (Telegram / SĐT / FB) *</label>
          <input
            id="fPhone"
            required
            maxLength={120}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="VD: @username hoặc 090x xxx xxx"
          />
        </div>
        <div className="field">
          <label htmlFor="fBrand">Tên thương hiệu / Công ty</label>
          <input
            id="fBrand"
            maxLength={160}
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="VD: Tên thương hiệu / Công ty của bạn"
          />
        </div>
        <div className="field">
          <label htmlFor="fEmail">Email (không bắt buộc)</label>
          <input
            id="fEmail"
            type="email"
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="VD: email@domain.com"
          />
        </div>

        {/* 4. Ghi chú ngắn */}
        <div className="field full">
          <label htmlFor="fNotes">Ghi chú ngắn (không bắt buộc)</label>
          <textarea
            id="fNotes"
            rows={3}
            maxLength={2000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ngân sách dự kiến, link tham khảo hoặc mục tiêu dự án..."
          />
        </div>

        <div className="field full">
          <button type="submit" className="btn-submit" id="btnSubmit" disabled={submitting}>
            {submitting ? (
              'Đang lưu hồ sơ Brief...'
            ) : (
              <>
                Gửi thông tin nhận tư vấn{' '}
                <span className="ms" style={{ fontSize: 17 }}>
                  send
                </span>
              </>
            )}
          </button>
        </div>
      </form>

      <div id="briefSuccess" className={`success-box${submittedState ? '' : ' hidden'}`}>
        {submittedState ? (
          <>
            <div>
              <strong>Đã tiếp nhận yêu cầu ({submittedState.leadId})!</strong>
              <br />
              Cảm ơn {submittedState.clientName}, hồ sơ Brief của bạn đã được lưu lại. Bấm nút
              bên dưới để mở kênh liên hệ kèm tin nhắn tóm tắt sẵn.
            </div>
            {submittedState.notificationWarning ? (
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--amber)',
                  background: 'var(--amber-soft)',
                  padding: '8px 10px',
                  borderRadius: 8,
                }}
              >
                Lưu ý: {submittedState.notificationWarning}
              </div>
            ) : null}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className="nav-cta"
                id="btnOpenBriefContact"
                onClick={() =>
                  openContactModal(submittedState.messageTemplate, {
                    rawMessage: true,
                    source: 'brief_confirmation',
                    title: `Gửi Brief (${submittedState.leadId}) cho Đạt`,
                    subtitle: 'Chọn kênh bên dưới hoặc bấm Sao chép tin nhắn',
                    hideBriefBridge: true,
                  })
                }
              >
                Chọn kênh trao đổi ngay{' '}
                <span className="ms" style={{ fontSize: 16 }}>
                  arrow_forward
                </span>
              </button>
              <button type="button" className="btn-outline" onClick={resetBriefForm}>
                Gửi yêu cầu khác
              </button>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
