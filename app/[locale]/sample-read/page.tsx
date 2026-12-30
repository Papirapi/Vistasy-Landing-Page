import Image from "next/image";
import type { CSSProperties } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pageMeta } from "@/lib/meta";
import { APP_URL } from "@/constants/navbar-items-list";
import { FREE_READINGS, SAMPLE_READ, type SampleReading } from "@/constants/sample-read";
import { inviteStrings } from "@/lib/invite-strings";
import { InviteForm } from "@/components/invite-form";
import { PageJsonLd } from "@/components/seo/json-ld";
import { DispensingLabel } from "@/components/label";
import { VerdictDemo, type CheckItem } from "@/components/home/verdict-demo";
import { Split } from "@/components/split";
import { Icon } from "@/components/icon";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params) {
  const { locale } = await params;
  return pageMeta(locale, "sample", "/sample-read");
}

// the three readings a free scan opens, each with the product it calls for (the copy is the home page's)
const CALLS = [
  { key: "texture", img: "/products/glycolic-7-exfoliating-toner.jpg" },
  { key: "photodamage", img: "/products/daily-defence-spf-50-fluid.jpg" },
  { key: "blemishes", img: "/products/azelaic-acid-10-booster.jpg" },
] as const;

const CHECKS = [
  { key: "a", img: "/products/gentle-gel-cleanser.jpg", kind: "caution" },
  { key: "b", img: "/products/azelaic-acid-10-booster.jpg", kind: "fits" },
  { key: "c", img: "/products/barrier-repair-cream.jpg", kind: "neutral" },
] as const;

// One whole read, laid open: the photo stays while the sixteen readings pass it, and the marker moves to the part
// of the face each one is read from (the kit's scrollytelling, lib/motion.ts; the marker is CSS, .sr-* in
// app/globals.css). Then what the top three call for, a product check, and the invite. Everything is text on the
// page from the first paint: no script is needed to read it.
export default async function SampleRead({ params }: Params) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("SamplePage");
  const h = await getTranslations("HomePage");
  const how = await getTranslations("HowItWorksPage");

  const checks: CheckItem[] = CHECKS.map((c) => ({ ...c, name: h(`check.items.${c.key}.name`), meta: h(`check.items.${c.key}.meta`), title: h(`check.items.${c.key}.title`), text: h(`check.items.${c.key}.text`) }));
  const range = (r: SampleReading) => (r.value === null ? "" : t("reads", { lo: r.lo ?? 0, hi: r.hi ?? 0 }));
  const step = (r: SampleReading, i: number) => (
    <li key={r.key} id={r.key} data-scrolly-step="" data-region={r.region} data-on={i === 0 ? "true" : "false"} className="sr-step">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-title">{t(`readings.${r.key}.name`)}</h3>
        {r.value === null ? (
          <span className="v-tag">{t("unread")}</span>
        ) : (
          <span className="font-mono text-[1.25rem] font-medium">
            {r.value}
            <small className="ml-0.5 text-[0.8125rem] font-normal text-ink-3">{h("sheet.of100")}</small>
          </span>
        )}
      </div>
      {r.value !== null && (
        <span className="meter mt-3" style={{ "--v": r.value / 100, "--lo": (r.lo ?? 0) / 100, "--hi": (r.hi ?? 0) / 100 } as CSSProperties}>
          <i />
          <b />
        </span>
      )}
      <p className="mt-3 text-ink-2">{t(`readings.${r.key}.what`)}</p>
      {r.value === null ? (
        <p className="mt-2 text-small text-ink-3">{t("unreadText")}</p>
      ) : (
        <p className="mt-2 text-small text-ink-3">
          {t("uses")}: <span className="text-ink">{t(`readings.${r.key}.uses`)}</span>
        </p>
      )}
    </li>
  );

  return (
    <>
      <PageJsonLd locale={locale} metaKey="sample" path="/sample-read" />

      <section aria-labelledby="sr-h">
        <div className="wrap pt-10 pb-[var(--space-section)] md:pt-16">
          <div data-intro="" className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-16">
            <Split id="sr-h" as="h1" intro text={t("title")} className="text-hero max-w-[9ch]" />
            <p className="lede max-w-[27rem] md:pb-2" data-hero-fade="">
              {t("lede")}
            </p>
          </div>

          <div data-scrolly="" className="sr mt-10 md:mt-14 lg:grid lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:items-start lg:gap-14 xl:gap-20">
            <div className="scrolly-visual sr-visual">
              <div className="sr-card s3">
                <div className="sr-photo" role="img" aria-label={t("photoAlt")}>
                  <span className="cam-backdrop" />
                  <span className="sr-img">
                    <Image src="/hero-section/young-woman-taking-selfie.webp" alt="" fill priority quality={90} sizes="(min-width: 1024px) 1000px, 380px" />
                  </span>
                  <span className="sr-mark" />
                  <span className="sr-mark b" />
                </div>
                {/* what is being read now, under the photo; the list beside it says the same, so this is decoration */}
                <div className="scrolly-panels sr-now" aria-hidden="true">
                  {SAMPLE_READ.map((r, i) => (
                    <div key={r.key} data-scrolly-panel="" data-on={i === 0 ? "true" : "false"} className="scrolly-panel sr-cap">
                      <span className="min-w-0">
                        <span className="block text-micro text-ink-3">{t(`regions.${r.region}`)}</span>
                        <span className="block text-title">{t(`readings.${r.key}.name`)}</span>
                        <span className="block text-micro text-ink-3">{r.value === null ? t("unread") : range(r)}</span>
                      </span>
                      <span className="font-mono text-[2.25rem] leading-none font-medium tracking-[-0.03em]">{r.value ?? ""}</span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="sr-note mt-4 text-micro text-ink-3">
                {t("sample")}. {h("sheet.scale")}
              </p>
            </div>

            <div data-scrolly-steps="" className="mt-6 flex flex-col gap-10 lg:mt-0">
              <p className="sr-top-note -mb-4 text-small text-ink-3">
                {t("sample")}. {h("sheet.scale")}
              </p>
              {([
                ["top", SAMPLE_READ.slice(0, FREE_READINGS), "free", "s2"],
                ["rest", SAMPLE_READ.slice(FREE_READINGS), "premium", "s1"],
              ] as const).map(([key, list, plan, level]) => (
                <section key={key} aria-labelledby={`sr-${key}`} className={`${level} p-2 sm:p-3`}>
                  <div className="flex items-center justify-between gap-4 px-4 pt-4 pb-3 sm:px-5">
                    <h2 id={`sr-${key}`} className="text-headline">
                      {t(key)}
                    </h2>
                    <span className={plan === "free" ? "v-tag ok" : "v-tag cross"}>{t(plan)}</span>
                  </div>
                  <ol>{list.map((r, i) => step(r, key === "top" ? i : i + FREE_READINGS))}</ol>
                </section>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="sr-calls" className="band">
        <div className="wrap py-[var(--space-section)]">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-16">
            <Split id="sr-calls" text={t("calls.title")} className="text-display max-w-[14ch]" />
            <p className="max-w-[27rem] text-ink-2 md:pb-1">{t("calls.text")}</p>
          </div>
          <ul className="mt-12 grid gap-10 md:mt-16 md:grid-cols-3 md:gap-6">
            {CALLS.map((c) => {
              const p = (k: string) => h(`label.products.${c.key}.${k}`);
              return (
                <li key={c.key} data-reveal="lift" className="flex flex-col">
                  <p className="mb-4 flex items-baseline justify-between px-1">
                    <span className="text-title">{t(`readings.${c.key}.name`)}</span>
                    <span className="font-mono text-[1.25rem] font-medium">{SAMPLE_READ.find((r) => r.key === c.key)?.value}</span>
                  </p>
                  <DispensingLabel
                    className="sheet-lift flex-1"
                    data={{
                      head: p("head"),
                      when: p("when"),
                      brand: h("label.brand"),
                      name: p("name"),
                      meta: p("meta"),
                      img: c.img,
                      fields: [{ active: p("active"), holds: p("holds"), needs: p("needs"), tag: p("tag"), tagKind: c.key === "blemishes" ? "neutral" : "ok" }],
                      direction: p("direction"),
                    }}
                  />
                </li>
              );
            })}
          </ul>
          <div className="mt-14 border-t border-rule pt-8 md:mt-16">
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
              <h3 className="text-title">{t("calls.grades")}</h3>
              <a href={`${APP_URL}/methodology.html`} className="link-arrow">
                <span>{t("calls.link")}</span>
                <Icon name="i-arrow-up-right" />
              </a>
            </div>
            <ul className="mt-6 grid gap-4 md:grid-cols-3 md:gap-6">
              {(["a", "b", "c"] as const).map((g) => (
                <li key={g} className="flex items-center gap-3">
                  <span className="grade" aria-hidden="true">
                    {g.toUpperCase()}
                  </span>
                  <span>
                    <span className="sr-only">{g.toUpperCase()}: </span>
                    {h(`bento.evidence.${g}`)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="sr-check">
        <div className="wrap grid gap-10 py-[var(--space-section)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-center lg:gap-20">
          <div>
            <span className="v-tag ok">{t("free")}</span>
            <Split id="sr-check" text={t("check.title")} className="text-display mt-5 max-w-[12ch]" />
            <p className="mt-5 max-w-[30rem] text-ink-2">{h("check.text")}</p>
          </div>
          <div className="s2 p-6 sm:p-8" data-reveal="lift">
            <VerdictDemo items={checks} group={h("check.group")} how={h("check.how")} bare />
          </div>
        </div>
      </section>

      <section aria-labelledby="sr-close" className="band">
        <div className="wrap py-[var(--space-section)]">
          <div className="s3 grid gap-10 p-7 sm:p-10 md:p-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-end lg:gap-16" data-reveal="lift">
            <div>
              <Split id="sr-close" text={how("close.title")} className="text-display max-w-[13ch]" />
              <p className="lede mt-5 max-w-[30rem]">{how("close.text")}</p>
            </div>
            <div>
              <InviteForm strings={await inviteStrings()} stacked />
              <p className="mt-4 text-small text-ink-3">
                {h("close.note")}{" "}
                <Link href="/pricing" className="link">
                  {how("steps.progress.premium")}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
