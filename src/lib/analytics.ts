'use client';

// Fan-out event tracking: PostHog, GA4 (gtag) and Microsoft Clarity.
// Safe to call anywhere on the client; no-ops if a vendor is blocked or not loaded.
export function track(event: string, props?: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  type AnalyticsWindow = Window & {
    posthog?: { capture?: (event: string, props?: Record<string, unknown>) => void };
    gtag?: (command: string, event: string, params?: Record<string, unknown>) => void;
    clarity?: (command: string, event: string) => void;
  };
  const w = window as AnalyticsWindow;
  try { w.posthog?.capture?.(event, props); } catch {}
  try { w.gtag?.('event', event, props ?? {}); } catch {}
  try { w.clarity?.('event', event); } catch {}
}
