"use client";
import { useState, type CSSProperties } from "react";

export type ExplorerReading = { key: string; name: string; value: number | null; what: string; uses: string; free: boolean };
export type ExplorerStrings = { group: string; of100: string; unread: string; unreadText: string; uses: string; free: string; premium: string };

// All sixteen readings of the sample read: pick one, and the panel says what it means and which ingredients we
// look for (the sample page's own copy). Every panel is in the HTML and they share one grid cell (.reads-now),
// so the card keeps the height of its longest reading and nothing jumps; only the chosen one is visible.
export function ReadingExplorer({ items, s }: { items: ExplorerReading[]; s: ExplorerStrings }) {
  const [on, setOn] = useState(0);
  return (
    <div className="reads">
      <div className="reads-now" aria-live="polite">
        {items.map((r, i) => (
          <div key={r.key} className="reads-panel" data-on={i === on}>
            <p className="flex items-center justify-between gap-4">
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="text-title">{r.name}</span>
                <span className={r.free ? "v-tag ok" : "v-tag cross"}>{r.free ? s.free : s.premium}</span>
              </span>
              {r.value === null ? (
                <span className="v-tag">{s.unread}</span>
              ) : (
                <span className="font-mono text-[1.5rem] leading-none font-medium tracking-[-0.02em]">
                  {r.value}
                  <small className="ml-0.5 text-[0.8125rem] font-normal tracking-normal text-ink-3">{s.of100}</small>
                </span>
              )}
            </p>
            <p className="mt-2 text-small text-ink-2">{r.what}</p>
            <p className="mt-1 text-small text-ink-3">
              {r.value === null ? (
                s.unreadText
              ) : (
                <>
                  {s.uses} <span className="text-ink">{r.uses}</span>
                </>
              )}
            </p>
          </div>
        ))}
      </div>
      <div role="group" aria-label={s.group} className="all-reads" data-meters="">
        {items.map((r, i) => (
          <button key={r.key} type="button" aria-pressed={i === on} onClick={() => setOn(i)} data-free={r.free ? "" : undefined} className="read-btn">
            <span className="block text-[0.8125rem] font-medium">{r.name}</span>
            <span className="mt-1.5 flex items-center gap-2.5">
              <span className="meter !h-1.5 flex-1" style={{ "--v": (r.value ?? 0) / 100 } as CSSProperties}>
                {r.value !== null && <i />}
              </span>
              <span className={r.value === null ? "text-micro text-ink-3" : "w-[2ch] text-right font-mono text-small font-medium"}>{r.value ?? s.unread}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
