export type AnalyticsEventName =
  | 'pricing_tab_select'
  | 'package_drawer_open'
  | 'package_copy_summary'
  | 'contact_modal_open'
  | 'contact_channel_click'
  | 'brief_submit';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    va?: (command: 'event', options: { name: string; data?: Record<string, unknown> }) => void;
  }
}

export function trackEvent(
  name: AnalyticsEventName,
  payload: Record<string, unknown> = {}
): void {
  if (typeof window === 'undefined') return;

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, payload);
    }
    if (typeof window.va === 'function') {
      window.va('event', { name, data: payload });
    }
    if (process.env.NODE_ENV === 'development') {
      console.debug('[analytics]', name, payload);
    }
  } catch {
    // Fail-safe: tracking must never block UI
  }
}
