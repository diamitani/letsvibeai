import type { ReactNode } from 'react';
import { starters } from '@/lib/studio';

/** A small drawing of each starter app, so the choice is a picture and not only a name. */
const pictures: Record<string, ReactNode> = {
  portfolio: (
    <div className="flex h-full items-center gap-4 bg-[#3A1D4D] px-5 text-white">
      <span className="h-14 w-14 shrink-0 rounded-full bg-[#F5A3C7]" />
      <span className="min-w-0">
        <span className="block text-base font-bold leading-tight">Hi, I&rsquo;m Maya.</span>
        <span className="mt-1 block text-[11px] leading-4 text-white/80">I turned a messy spreadsheet into a booking page.</span>
      </span>
    </div>
  ),
  directory: (
    <div className="flex h-full flex-col justify-center gap-1.5 bg-[#CDEBE6] px-5 text-[#0D3B36]">
      <span className="flex gap-1.5 text-[10px] font-semibold"><b className="rounded-full bg-[#0D3B36] px-2 py-0.5 text-white">Drums ok</b><b className="rounded-full bg-white px-2 py-0.5">Open late</b></span>
      {[['Basement 9', '$18/hr'], ['Loud House', '$25/hr']].map(([a, b]) => <span key={a} className="flex justify-between rounded-md bg-white px-2.5 py-1.5 text-[11px] font-semibold"><span>{a}</span><span>{b}</span></span>)}
    </div>
  ),
  storefront: (
    <div className="flex h-full items-center gap-4 bg-[#F6C445] px-5 text-[#3B2A00]">
      <span className="relative h-14 w-12 shrink-0 rounded-b-2xl rounded-t-md bg-[#B4482B]"><span className="absolute -right-3 top-3 h-7 w-4 rounded-r-full border-4 border-l-0 border-[#B4482B]" /></span>
      <span className="pl-1">
        <span className="block text-sm font-bold">Clay mug</span>
        <span className="block text-[11px]">2 in cart</span>
        <span className="mt-1 inline-block rounded-md bg-[#3B2A00] px-2.5 py-1 text-[11px] font-semibold text-white">Total $56</span>
      </span>
    </div>
  ),
  tracker: (
    <div className="flex h-full flex-col justify-center gap-2 bg-[#0C5C45] px-5 text-white">
      {([['Walk', 6], ['Read', 4], ['Stretch', 2]] as const).map(([name, done]) => (
        <span key={name} className="flex items-center justify-between text-[11px] font-semibold">{name}<span className="flex gap-1">{Array.from({ length: 7 }, (_, i) => <span key={i} className={`h-3.5 w-3.5 rounded-[4px] ${i < done ? 'bg-[#A7F0C6]' : 'bg-white/20'}`} />)}</span></span>
      ))}
    </div>
  ),
  quiz: (
    <div className="flex h-full flex-col justify-center gap-1.5 bg-[#4B3FC4] px-5 text-[11px] font-semibold text-white">
      <span className="mb-0.5 text-[13px] font-bold">What is a token?</span>
      <span className="rounded-md bg-white/15 px-2.5 py-1">A password</span>
      <span className="flex justify-between rounded-md bg-[#C9F7D8] px-2.5 py-1 text-[#0B4A24]">A small piece of text<span>Right</span></span>
    </div>
  ),
  calculator: (
    <div className="flex h-full items-end justify-center bg-[#C5D6F2] px-8 text-[11px] text-ink">
      <span className="w-full rounded-t-md bg-white px-3 pb-2.5 pt-3 shadow-card">
        <span className="flex justify-between"><span>Logo, 6 hrs</span><span>$390</span></span>
        <span className="mt-1 flex justify-between"><span>Edits, 2 hrs</span><span>$130</span></span>
        <span className="mt-2 flex justify-between border-t border-ink pt-1.5 text-[13px] font-bold"><span>Total</span><span>$520</span></span>
      </span>
    </div>
  ),
};

/** Six apps to start from. Without onPick they are only shown. */
export function ExampleApps({ onPick }: { onPick?: (prompt: string) => void }) {
  return (
    <ul className="grid gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
      {starters.map((s) => {
        const body = (
          <>
            <span aria-hidden className="block h-32 overflow-hidden rounded-xl transition group-hover:brightness-105">{pictures[s.id]}</span>
            <span className="mt-2.5 block font-semibold text-ink">{s.label}</span>
            <span className="block text-sm text-muted">{s.hint}</span>
          </>
        );
        return (
          <li key={s.id}>
            {onPick
              ? <button type="button" onClick={() => onPick(s.prompt)} className="group block w-full rounded-xl text-left focus-visible:outline-offset-4">{body}</button>
              : <div>{body}</div>}
          </li>
        );
      })}
    </ul>
  );
}
