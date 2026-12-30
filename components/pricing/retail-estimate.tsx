"use client";
import { useId, useState, type CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import { NumberFlow } from "@/components/craftwork/number-flow";
import retail from "@/constants/retail-plans.json";

export type EstimateStrings = { title: string; scans: string; on: string; flat: string; extra: string; switch: string; more: string; cta: string };
type PlanNumbers = (typeof retail.plans)[number];

const cost = (p: PlanNumbers, n: number) => p.monthly + Math.max(0, n - p.included) * p.extra;
const [SMALL, LARGE] = retail.plans;
// where the larger plan becomes the cheaper one: 290 + 0.25 (n - 1,000) reaches 990 at 3,800 scans
const SWITCH = Math.ceil(SMALL.included + (LARGE.monthly - SMALL.monthly) / SMALL.extra);
const STEP = 100;

// What a store would pay, before any form: scans a month in, the cheaper plan and its monthly price out. The numbers
// are constants/retail-plans.json, which check:prices holds to the plans written above it.
export function RetailEstimate({ locale, names, s }: { locale: string; names: Record<string, string>; s: EstimateStrings }) {
  const [scans, setScans] = useState(3000);
  const [draft, setDraft] = useState<string | null>(null);
  const id = useId();
  const int = new Intl.NumberFormat(locale);
  const euro = (v: number) => {
    const dec = Number.isInteger(v) ? 0 : 2;
    return `${new Intl.NumberFormat(locale, { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(v)}\u00a0€`;
  };
  const fill = (text: string, v: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "");
  const plan = cost(LARGE, scans) <= cost(SMALL, scans) ? LARGE : SMALL;
  const total = Math.round(cost(plan, scans));
  const extra = Math.max(0, scans - plan.included);
  const words = { base: euro(plan.monthly), included: int.format(plan.included), rate: euro(plan.extra), plan: names[plan.key] };

  return (
    <div className="s2 grid gap-8 p-6 sm:p-9 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
      <div>
        <h2 className="text-headline max-w-[18ch]">{s.title}</h2>
        <div className="mt-8 flex items-center justify-between gap-6">
          <label htmlFor={id} className="font-medium">
            {s.scans}
          </label>
          {/* selected on focus, so typing replaces the number; plain digits while typing, formatted at rest */}
          <input
            id={id}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            className="est-number"
            value={draft ?? int.format(scans)}
            onFocus={(e) => e.currentTarget.select()}
            onBlur={() => setDraft(null)}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
              setDraft(digits);
              if (digits) setScans(Math.min(retail.max, Math.max(1, Number(digits))));
            }}
          />
        </div>
        <input
          type="range"
          aria-label={s.scans}
          className="est-range mt-3"
          min={STEP}
          max={retail.max}
          step={STEP}
          value={scans}
          onChange={(e) => setScans(Number(e.target.value))}
          aria-valuetext={int.format(scans)}
          style={{ "--v": Math.max(0, scans - STEP) / (retail.max - STEP) } as CSSProperties}
        />
        <p className="mt-4 text-small text-ink-3">
          {scans >= retail.max ? fill(s.more, { n: int.format(retail.max) }) : fill(s.switch, { plan: names[LARGE.key], n: int.format(SWITCH) })}
        </p>
      </div>
      <div className="flex flex-col items-start justify-end lg:border-l lg:border-rule lg:pl-16">
        <p className="text-[2.75rem] leading-none font-medium tracking-[-0.035em]">
          <NumberFlow value={`${total}\u00a0€`} className="whitespace-nowrap" />
        </p>
        <p className="mt-2 text-title">{fill(s.on, words)}</p>
        <p className="mt-3 text-small text-ink-2">{fill(extra ? s.extra : s.flat, { ...words, n: int.format(extra) })}</p>
        <Link href={`/contact?scans=${scans}#retailers`} className="btn btn-secondary mt-7">
          {s.cta}
        </Link>
      </div>
    </div>
  );
}
