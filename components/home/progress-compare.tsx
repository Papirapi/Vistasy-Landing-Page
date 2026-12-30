"use client";
import { BeforeAfter } from "@/components/craftwork/before-after";
import { cn } from "@/lib/utils";

// First scan against eight weeks later (sevenui before and after compare): the same readings in both panels, the
// first scan muted, so dragging the handle shows each value and its meter move. Sample values.
export function ProgressCompare({ rows, s }: { rows: { name: string; before: number; after: number }[]; s: { before: string; after: string; sample: string; compare: string } }) {
  const panel = (side: "before" | "after") => (
    <div className={cn("flex h-full flex-col justify-center px-5 pb-2 pt-11", side === "before" ? "cw-compare-before bg-sheet-3" : "bg-sheet-2")}>
      {rows.map((r) => (
        <div className="reading !py-2" key={r.name}>
          <span className="name !text-[0.8125rem]">{r.name}</span>
          <span className="val">{r[side]}</span>
          <span className="meter !h-1.5" style={{ "--v": r[side] / 100 } as React.CSSProperties}>
            <i />
          </span>
        </div>
      ))}
    </div>
  );
  const summary = `${s.before}: ${rows.map((r) => `${r.name} ${r.before}`).join(", ")}. ${s.after}: ${rows.map((r) => `${r.name} ${r.after}`).join(", ")}.`;
  return (
    <BeforeAfter
      before={panel("before")}
      after={panel("after")}
      beforeLabel={s.before}
      afterLabel={s.after}
      handleLabel={s.compare}
      // the frame takes whatever height its card has left (never less than its own), so a card stretched by a
      // taller neighbour has no gap above the slider
      className="flex-1"
      frameClassName="min-h-[164px] flex-1 rounded-[var(--r-tile)] shadow-[inset_0_0_0_1px_var(--rule-2)]"
      caption={
        <span className="block pt-3 text-micro text-ink-3">
          {s.sample}
          <span className="sr-only"> {summary}</span>
        </span>
      }
    />
  );
}
