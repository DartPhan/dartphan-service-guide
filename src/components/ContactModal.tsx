'use client';

import { trackEvent } from '@/lib/analytics';
import { DEFAULT_CONTACTS } from '@/lib/constants';
import type { ToastType } from './ToastContainer';

export interface ContactModalState {
  open: boolean;
  contextMessage: string;
  title: string;
  subtitle: string;
  hideBriefBridge: boolean;
}

interface ChannelItem {
  key: 'telegram' | 'facebook' | 'instagram' | 'email' | 'zalo';
  name: string;
  sub: string;
  url: string;
  copyValue: string;
}

function ChannelIcon({ channel }: { channel: ChannelItem['key'] }) {
  if (channel === 'telegram') {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
      </svg>
    );
  }
  if (channel === 'facebook') {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    );
  }
  if (channel === 'instagram') {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    );
  }
  if (channel === 'email') {
    return (
      <span className="ms" style={{ fontSize: 18 }}>
        mail
      </span>
    );
  }
  return <span style={{ fontWeight: 800, fontSize: 11, letterSpacing: '-0.04em' }}>Zalo</span>;
}

export default function ContactModal({
  state,
  settingsMap,
  onClose,
  onJumpToBrief,
  onShowToast,
}: {
  state: ContactModalState;
  settingsMap: Record<string, string>;
  onClose: () => void;
  onJumpToBrief: () => void;
  onShowToast: (title: string, message?: string, type?: ToastType) => void;
}) {
  const email = (settingsMap.contact_email || DEFAULT_CONTACTS.email).trim();
  const tgUrl = settingsMap.contact_telegram_url || DEFAULT_CONTACTS.telegram_url;
  const fbUrl = settingsMap.contact_facebook_url || DEFAULT_CONTACTS.facebook_url;
  const igUrl = settingsMap.contact_instagram_url || DEFAULT_CONTACTS.instagram_url;
  const zaloUrl = settingsMap.contact_zalo_url || DEFAULT_CONTACTS.zalo_url;
  const trimmedContext = state.contextMessage.trim();

  const emailUrl = email
    ? trimmedContext
      ? `mailto:${email}?subject=${encodeURIComponent('[d.artphan] Trao đổi nhu cầu thiết kế')}&body=${encodeURIComponent(trimmedContext)}`
      : `mailto:${email}`
    : '';

  const channels: ChannelItem[] = [
    {
      key: 'telegram',
      name: 'Telegram',
      sub: settingsMap.contact_telegram_text || DEFAULT_CONTACTS.telegram_text,
      url: tgUrl,
      copyValue: tgUrl,
    },
    {
      key: 'facebook',
      name: 'Facebook / Messenger',
      sub: settingsMap.contact_facebook_text || DEFAULT_CONTACTS.facebook_text,
      url: fbUrl,
      copyValue: fbUrl,
    },
    {
      key: 'instagram',
      name: 'Instagram',
      sub: settingsMap.contact_instagram_text || DEFAULT_CONTACTS.instagram_text,
      url: igUrl,
      copyValue: igUrl,
    },
    {
      key: 'email',
      name: 'Email',
      sub: email,
      url: emailUrl,
      copyValue: email,
    },
    {
      key: 'zalo',
      name: 'Zalo',
      sub: settingsMap.contact_zalo_text || DEFAULT_CONTACTS.zalo_text,
      url: zaloUrl,
      copyValue: zaloUrl,
    },
  ];

  const copyText = (text: string, title: string, msg = '') => {
    if (!text) return;
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        onShowToast(title, msg, 'success');
      } catch {
        // ignore
      }
      ta.remove();
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => onShowToast(title, msg, 'success'))
        .catch(fallback);
    } else {
      fallback();
    }
  };

  const handleOpenChannel = (
    e: React.MouseEvent<HTMLAnchorElement>,
    ch: ChannelItem,
    hasUrl: boolean
  ) => {
    if (!hasUrl) {
      e.preventDefault();
      onShowToast(`Chưa gắn link ${ch.name}`, 'Vui lòng chọn kênh khác.', 'info');
      return;
    }

    trackEvent('contact_channel_click', {
      channel: ch.key,
      has_context: Boolean(trimmedContext),
    });

    if (ch.key !== 'email' && trimmedContext) {
      copyText(
        trimmedContext,
        'Đã sao chép tin nhắn — bạn chỉ cần dán vào khung chat',
        ch.name
      );
    }
  };

  return (
    <div
      className={`modal-backdrop contact-layer${state.open ? '' : ' hidden'}`}
      id="contactModal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card contact-card">
        <div className="modal-head">
          <div>
            <h3 id="cmTitle">{state.title}</h3>
            <div
              id="cmSubtitle"
              style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}
            >
              {state.subtitle}
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Đóng">
            <span className="ms">close</span>
          </button>
        </div>

        <div className="modal-body">
          <div
            id="cmContextBox"
            className={`cm-context-box${trimmedContext ? '' : ' hidden'}`}
          >
            <div className="cm-context-head">
              <span className="cm-context-label">Tin nhắn mẫu</span>
              <button
                type="button"
                className="btn-copy-mini"
                onClick={() =>
                  copyText(
                    trimmedContext,
                    'Đã sao chép tin nhắn — bạn chỉ cần dán vào khung chat'
                  )
                }
              >
                <span className="ms" style={{ fontSize: 15 }}>
                  content_copy
                </span>{' '}
                Sao chép tin nhắn
              </button>
            </div>
            <div className="cm-context-text" id="cmContextText">
              {trimmedContext}
            </div>
          </div>

          <div className="channel-list" id="cmChannelList">
            {channels.map((ch) => {
              const hasUrl = Boolean(ch.url && ch.url.trim() && ch.url.trim() !== '#');
              const isEmail = ch.key === 'email';
              return (
                <div className="channel-row" key={ch.key}>
                  <a
                    className="channel-main"
                    href={hasUrl ? ch.url : '#missing'}
                    target={hasUrl && !isEmail ? '_blank' : undefined}
                    rel={hasUrl && !isEmail ? 'noopener noreferrer' : undefined}
                    onClick={(e) => handleOpenChannel(e, ch, hasUrl)}
                  >
                    <span className="channel-icon">
                      <ChannelIcon channel={ch.key} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div className="channel-name">{ch.name}</div>
                      <div className="channel-sub">{ch.sub}</div>
                    </div>
                  </a>
                  <div className="channel-actions">
                    {ch.copyValue ? (
                      <button
                        type="button"
                        className="channel-act-btn"
                        onClick={() =>
                          copyText(ch.copyValue, `Đã sao chép ${ch.name}`, ch.copyValue)
                        }
                        title={`Sao chép ${isEmail ? 'email' : 'liên kết'}`}
                        aria-label={`Sao chép ${ch.name}`}
                      >
                        <span className="ms" style={{ fontSize: 16 }}>
                          content_copy
                        </span>
                      </button>
                    ) : null}
                    <a
                      className="channel-act-btn"
                      href={hasUrl ? ch.url : '#missing'}
                      target={hasUrl && !isEmail ? '_blank' : undefined}
                      rel={hasUrl && !isEmail ? 'noopener noreferrer' : undefined}
                      title={isEmail ? 'Gửi email' : 'Mở trong tab mới'}
                      aria-label={isEmail ? 'Gửi email' : `Mở ${ch.name}`}
                      onClick={(e) => handleOpenChannel(e, ch, hasUrl)}
                    >
                      <span className="ms" style={{ fontSize: 17 }}>
                        {isEmail ? 'mail' : 'open_in_new'}
                      </span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className={`cm-brief-bridge${state.hideBriefBridge ? ' hidden' : ''}`}
            id="cmBriefBridge"
          >
            <span>Cần chọn nhiều hạng mục & nhận Scope riêng?</span>
            <button type="button" className="cm-brief-link" onClick={onJumpToBrief}>
              Điền Form Brief{' '}
              <span className="ms" style={{ fontSize: 15 }}>
                arrow_downward
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
