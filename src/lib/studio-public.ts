// Public Studio pages: published apps and builder portfolios (server side).
import { cache } from 'react';
import { callRpc } from './event-api';

export interface PublicApp {
  title: string;
  description: string;
  html: string;
  published_at: string;
  collects?: boolean;
  builder: { handle: string; name: string } | null;
}
export interface PublicBuilder {
  handle: string;
  name: string;
  headline: string;
  bio: string;
  link: string;
  projects: { slug: string; title: string; description: string; published_at: string }[];
}

/** null means "not found". A database problem throws, so it never looks like a missing page. */
async function read<T>(fn: string, args: Record<string, string>): Promise<T | null> {
  const r = await callRpc(fn, args);
  if (r.ok) return r.value as T | null;
  if (r.error === 'unconfigured') return null;
  throw new Error(`${fn} failed`);
}
export const getPublicApp = cache((slug: string) => (/^[a-z0-9-]{3,60}$/.test(slug) ? read<PublicApp>('lv_public_project', { p_slug: slug }) : Promise.resolve(null)));
export const getPublicBuilder = cache((handle: string) => (/^[a-z0-9-]{3,30}$/i.test(handle) ? read<PublicBuilder>('lv_public_builder', { p_handle: handle }) : Promise.resolve(null)));
