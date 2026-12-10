'use client';

// Fan-out event tracking: PostHog, GA4 (gtag) and Microsoft Clarity.
// Safe to call anywhere on the client; no-ops if a vendor is blocked or not loaded.
export function track(event: string, props?: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  const w = window as unknown as Record<string, any>;
  try { w.posthog?.capture?.(event, props); } catch {}
  try { w.gtag?.('event', event, props ?? {}); } catch {}
  try { w.clarity?.('event', event); } catch {}
}
