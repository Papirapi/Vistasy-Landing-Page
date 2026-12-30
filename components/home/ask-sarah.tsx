"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { SiriOrb, useSimulatedAmplitude, type AIState } from "@/components/craftwork/siri-orb";
import { cn } from "@/lib/utils";

// Sarah's live avatar is the Smooth UI Siri orb in our violet and lavender: it breathes at rest and, when she
// answers, swells and quickens with a simulated voice while the bubble shows its typing dots, then the reply.
const ORB_COLORS = {
  bg: "var(--lav)",
  c1: "var(--cross)",
  c2: "color-mix(in srgb, var(--cross) 45%, var(--lav))",
  // mixed toward the constant sticker ink so the orb keeps its depth on the dark theme's paler violets
  c3: "color-mix(in srgb, var(--cross) 72%, var(--sticker-ink))",
  c4: "color-mix(in srgb, var(--cross) 70%, var(--lav))",
};
const THINK_MS = 450;
const SPEAK_MS = 1700;

// Ask Sarah about the sample read: three questions, the last one answered with "I have no data", which is the point.
export function AskSarah({ items, group, note }: { items: { q: string; a: string }[]; group: string; note: string }) {
  const reduce = useReducedMotion();
  const [q, setQ] = useState(0);
  const [typing, setTyping] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const phase: AIState = speaking ? "streaming" : "idle";
  const timers = useRef<number[]>([]);
  const amplitude = useSimulatedAmplitude(phase);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const ask = (k: number) => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setQ(k);
    setTyping(false);
    if (reduce) return;
    // the orb speaks for the whole reply; the bubble's typing dots carry the pause before the answer
    setTyping(true);
    setSpeaking(true);
    timers.current.push(window.setTimeout(() => setTyping(false), THINK_MS));
    timers.current.push(window.setTimeout(() => setSpeaking(false), THINK_MS + SPEAK_MS));
  };
  return (
    <div>
      <div role="group" aria-label={group} className="flex flex-wrap gap-2">
        {items.map((f, k) => (
          <button
            key={f.q}
            type="button"
            aria-pressed={q === k}
            onClick={() => ask(k)}
            className={cn("chip !min-h-[40px] text-left !text-[0.8125rem]", q === k && "!bg-cross-soft")}
          >
            {f.q}
          </button>
        ))}
      </div>
      <div className="mt-5 flex items-end gap-3">
        <span aria-hidden="true" className="grid h-10 w-10 flex-none place-items-center">
          <SiriOrb size="40px" state={phase} amplitude={amplitude} colors={ORB_COLORS} />
        </span>
        {/* tall enough for the longest answer, so the card never changes height */}
        <div className="flex min-h-[4.75rem] items-end" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <m.p key={q} className="bubble" data-typing={typing ? "on" : undefined} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <span className="bubble-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="bubble-text">{items[q].a}</span>
            </m.p>
          </AnimatePresence>
        </div>
      </div>
      <p className="mt-3 text-micro text-ink-3">{note}</p>
      {/* the answers not on screen, in the page for readers that never tap (search engines, assistants) */}
      <div hidden>{items.map((f, k) => k !== q && <p key={f.q}>{f.a}</p>)}</div>
    </div>
  );
}
