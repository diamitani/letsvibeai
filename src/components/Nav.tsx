'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, FlaskConical, LayoutDashboard, LogOut, Menu, UserRound, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { Logo } from './Brand';
import { nav } from '@/lib/site';

export function Nav() {
  const path = usePathname() || '/';
  const { user, ready, openAuth, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [group, setGroup] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
    setGroup(null);
  }, [path]);

  useEffect(() => {
    if (!menu && !group) return;
    const close = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
      if (!navRef.current?.contains(e.target as Node)) setGroup(null);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menu, group]);

  const active = (href: string) => path === href || path.startsWith(`${href}/`);
  const initial = user?.name?.[0]?.toUpperCase() || '?';
  const dark = path === '/';

  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur-md ${dark ? 'border-white/10 bg-[#090D17]/90' : 'border-line/80 bg-white/90'}`}>
      <div className="wrap flex h-16 items-center justify-between gap-2 xl:gap-4">
        <Logo dark={dark} />
        <nav
          ref={navRef}
          className="hidden items-center gap-1 lg:flex"
          aria-label="Main"
          onKeyDown={(e) => { if (e.key === 'Escape' && group) { setGroup(null); (e.currentTarget.querySelector('[aria-expanded="true"]') as HTMLElement | null)?.focus(); } }}
          onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setGroup(null); }}
        >
          {nav.map((l) => {
            const on = 'items' in l ? l.items.some((i) => active(i.href)) : active(l.href);
            const look = `inline-flex min-h-10 items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition ${dark ? (on ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white') : (on ? 'bg-navy/5 text-ink' : 'text-muted hover:text-ink')}`;
            if (!('items' in l)) return <Link key={l.label} href={l.href} aria-current={path === l.href ? 'page' : undefined} className={look}>{l.label}</Link>;
            const shown = group === l.label;
            return (
              <div key={l.label} className="relative">
                <button type="button" className={look} aria-expanded={shown} onClick={() => setGroup(shown ? null : l.label)}>
                  {l.label} <ChevronDown className={`h-4 w-4 transition-transform ${shown ? 'rotate-180' : ''}`} aria-hidden />
                </button>
                {shown && (
                  <ul className="absolute left-0 mt-2 w-72 rounded-2xl border border-line bg-white p-2 shadow-lift">
                    {l.items.map((i) => (
                      <li key={i.href}>
                        <Link href={i.href} onClick={() => setGroup(null)} aria-current={path === i.href ? 'page' : undefined} className={`block rounded-xl px-3 py-2.5 hover:bg-mist ${active(i.href) ? 'bg-mist' : ''}`}>
                          <span className="block text-sm font-semibold text-ink">{i.label}</span>
                          <span className="block text-xs text-muted">{i.hint}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          {ready && !user && (
            <>
              <button type="button" onClick={() => openAuth('signin')} className={`hidden whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-semibold sm:block xl:px-3.5 ${dark ? 'text-white/70 hover:text-white' : 'text-muted hover:text-ink'}`}>
                Sign in
              </button>
              <button type="button" onClick={() => { setOpen(false); openAuth('signup'); }} className="btn-primary whitespace-nowrap !px-3 !py-2.5 xl:!px-4">
                Join free
              </button>
            </>
          )}
          {user && (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenu((m) => !m)}
                className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-2.5 text-sm font-medium ${dark ? 'border-white/20 text-white hover:bg-white/10' : 'border-line text-ink hover:bg-mist'}`}
                aria-expanded={menu}
                aria-haspopup="menu"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-signal via-violet to-growth text-sm font-bold text-white">{initial}</span>
                <span className="hidden max-w-[9rem] truncate sm:block">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-muted" />
              </button>
              {menu && (
                <div role="menu" className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-line bg-white py-2 text-ink shadow-lift">
                  <p className="truncate px-4 pb-2 pt-1 text-xs text-muted">{user.email}</p>
                  <Link href="/account" role="menuitem" className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium hover:bg-mist">
                    <UserRound className="h-4 w-4 text-signal" /> My learning
                  </Link>
                  <Link href="/dashboard" role="menuitem" className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium hover:bg-mist">
                    <LayoutDashboard className="h-4 w-4 text-signal" /> Dashboard
                  </Link>
                  <Link href="/lab" role="menuitem" className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium hover:bg-mist">
                    <FlaskConical className="h-4 w-4 text-violet" /> My lab
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={async () => {
                      await signOut();
                      setMenu(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium hover:bg-mist"
                  >
                    <LogOut className="h-4 w-4 text-muted" /> Sign out
                  </button>
                </div>
              )}
            </div>
          )}
          <button type="button" className={`rounded-lg p-2 lg:hidden ${dark ? 'text-white' : 'text-ink'}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-line bg-white lg:hidden" aria-label="Mobile">
          <div className="wrap flex max-h-[calc(100dvh-4rem)] flex-col overflow-y-auto py-3">
            {nav.map((l) => ('items' in l ? (
              <div key={l.label} className="border-b border-line py-3">
                <p className="px-2 text-sm font-semibold text-muted">{l.label}</p>
                <ul className="mt-1 grid grid-cols-2">
                  {l.items.map((i) => <li key={i.href}><Link href={i.href} className="block rounded-lg px-2 py-2.5 text-base font-medium text-ink hover:bg-mist">{i.label}</Link></li>)}
                </ul>
              </div>
            ) : (
              <Link key={l.label} href={l.href} className="rounded-lg px-2 py-3 text-base font-medium text-ink hover:bg-mist">
                {l.label}
              </Link>
            )))}
            {ready && !user && (
              <button type="button" onClick={() => { setOpen(false); openAuth('signin'); }} className="btn-ghost mt-2">
                Sign in
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
