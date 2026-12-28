'use client';

import { useId, useRef, type Ref } from 'react';
import { ArrowUp, Loader2 } from 'lucide-react';
import { MAX_PROMPT, MAX_SKILLS, skills } from '@/lib/studio';

/** The box where people describe what they want. Shared by the home page, Studio and the workspace. */
export function PromptBox({ value, onChange, onSubmit, busy = false, label, placeholder, submitLabel, picked, onPick, rows = 3, boxRef }: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  busy?: boolean;
  label: string;
  placeholder: string;
  submitLabel: string;
  picked?: string[];
  onPick?: (ids: string[]) => void;
  rows?: number;
  boxRef?: Ref<HTMLTextAreaElement>;
}) {
  const id = useId();
  const panel = useRef<HTMLDetailsElement>(null);
  const ready = value.trim().length > 0 && !busy;
  const submit = () => {
    if (!ready) return;
    if (panel.current) panel.current.open = false;
    onSubmit();
  };
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); submit(); }}
      className="rounded-2xl border border-line bg-white p-3 text-left shadow-card transition focus-within:border-signal focus-within:ring-4 focus-within:ring-signal/15"
    >
      <label htmlFor={id} className="sr-only">{label}</label>
      <textarea
        id={id}
        ref={boxRef}
        rows={rows}
        maxLength={MAX_PROMPT}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }}
        placeholder={placeholder}
        className="block max-h-60 w-full resize-none bg-transparent [field-sizing:content] px-2 py-1 text-base leading-6 text-ink outline-none placeholder:text-muted/70"
      />
      <div className="mt-2 flex items-end justify-between gap-3">
        {onPick && picked ? (
          <details ref={panel} className="group min-w-0 flex-1">
            <summary className="inline-flex min-h-10 cursor-pointer list-none items-center rounded-full border border-line px-3 text-xs font-semibold text-muted hover:text-ink">
              Skills{picked.length ? `: ${picked.length} on` : ''}
            </summary>
            <div role="group" aria-label={`Skills, up to ${MAX_SKILLS}`} className="mt-2 flex flex-wrap gap-1.5">
              {skills.map((s) => {
                const on = picked.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    title={s.hint}
                    aria-pressed={on}
                    disabled={!on && picked.length >= MAX_SKILLS}
                    onClick={() => onPick(on ? picked.filter((x) => x !== s.id) : [...picked, s.id])}
                    className={`min-h-9 rounded-full border px-3 text-xs font-semibold transition disabled:opacity-40 ${on ? 'border-signal bg-signal/10 text-[#1D4ED8]' : 'border-line text-muted hover:text-ink'}`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </details>
        ) : <span />}
        <button type="submit" disabled={!ready} className="btn-primary shrink-0 !px-4 !py-2.5 disabled:opacity-40">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ArrowUp className="h-4 w-4" aria-hidden />} {submitLabel}
        </button>
      </div>
      <p className="mt-2 px-2 text-xs text-muted">Leave out private details. The AI company may keep what you type and learn from it.</p>
    </form>
  );
}
