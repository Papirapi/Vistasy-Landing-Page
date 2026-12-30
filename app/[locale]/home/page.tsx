import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { pageMeta } from "@/lib/meta";
import { APP_URL, CONTACT_EMAIL } from "@/constants/navbar-items-list";
import { HeroMotion } from "@/components/home/hero-motion";
import { Phone, PhoneLayers } from "@/components/home/phone";
import { MetallicLink } from "@/components/craftwork/metallic-button";
import { ContactReveal } from "@/components/craftwork/contact-reveal";
import { WebGLLiquid } from "@/components/craftwork/webgl-liquid";
import { HighlightPhrase } from "@/components/craftwork/highlighter";
import ScrollRevealParagraph from "@/components/craftwork/scroll-reveal-paragraph";
import { DispensingLabel } from "@/components/label";
import { VerdictBand } from "@/components/verdict";
import { VerdictDemo, type CheckItem } from "@/components/home/verdict-demo";
import LogoCloud from "@/components/home/logo-cloud";
import { AskSarah } from "@/components/home/ask-sarah";
import { ProgressCompare } from "@/components/home/progress-compare";
import { ReadingExplorer } from "@/components/home/reading-explorer";
import { More } from "@/components/more";
import { FREE_READINGS, SAMPLE_READ } from "@/constants/sample-read";
import { InviteForm } from "@/components/invite-form";
import { Faq } from "@/components/faq";
import { AppJsonLd, FaqJsonLd } from "@/components/seo/json-ld";
import { Split } from "@/components/split";
import { Icon } from "@/components/icon";
import { Readings } from "@/components/meter";
import { inviteStrings } from "@/lib/invite-strings";
import type { LabelData } from "@/components/label";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params) {
  const { locale } = await params;
  return pageMeta(locale, "home", "/home");
}

// Illustrative values for the sample read (labelled as such on the page).
const CONCERNS = [
  // sample values: each is the median of three reads, and lo/hi are the lowest and highest read;
  // x/y place the region dot on the hero photo (percent of the photo box)
  { key: "texture", value: 51, lo: 49, hi: 54, x: 49, y: 20, img: "/products/glycolic-7-exfoliating-toner.jpg" },
  { key: "photodamage", value: 44, lo: 42, hi: 47, x: 55, y: 9, img: "/products/daily-defence-spf-50-fluid.jpg" },
  { key: "blemishes", value: 38, lo: 36, hi: 41, x: 54, y: 25, img: "/products/azelaic-acid-10-booster.jpg" },
  { key: "darkCircles", value: 33, lo: 31, hi: 34, x: 61, y: 16, img: "/products/caffeine-eye-serum.jpg" },
] as const;

// one read, in the order the app runs it: the layers of the opening scene, top to bottom
const STEPS = [{ key: "selfie" }, { key: "readings" }, { key: "routine" }, { key: "check" }] as const;

const TRUST = [
  { key: "consent", icon: "i-person-check" },
  { key: "keep", icon: "i-clock-counter-clockwise" },
  { key: "where", icon: "i-globe-hemisphere-west" },
  { key: "delete", icon: "i-trash" },
] as const;

// The product check opens on the case that shows why it matters (critique round 2).
const CHECKS = [
  { key: "a", img: "/products/gentle-gel-cleanser.jpg", kind: "caution" },
  { key: "b", img: "/products/azelaic-acid-10-booster.jpg", kind: "fits" },
  { key: "c", img: "/products/barrier-repair-cream.jpg", kind: "neutral" },
] as const;

// the four rules of the ranking, each a line that opens (section 4)
const RULES = [
  { key: "sale", icon: "i-prohibit" },
  { key: "stores", icon: "i-shopping-bag" },
  { key: "cautions", icon: "i-seal-warning" },
  { key: "grades", icon: "i-flask" },
] as const;

export default async function Home({ params }: Params) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("HomePage");
  const h = await getTranslations("HowItWorksPage");
  const d = await getTranslations("DataPage");
  const sample = await getTranslations("SamplePage");
  const invite = await inviteStrings();

  const concerns = CONCERNS.map((c) => ({ key: c.key, name: t(`sheet.concerns.${c.key}`), value: c.value, lo: c.lo, hi: c.hi }));
  // the readings after the four on the phone's cards
  const more = SAMPLE_READ.slice(CONCERNS.length).flatMap((r) => (r.value === null ? [] : [{ name: sample(`readings.${r.key}.name`), value: r.value }]));
  // all sixteen for the card that lets a reader pick one: the sample page's own names and sentences
  const explorer = SAMPLE_READ.map((r, i) => ({ key: r.key, name: sample(`readings.${r.key}.name`), value: r.value, what: sample(`readings.${r.key}.what`), uses: sample(`readings.${r.key}.uses`), free: i < FREE_READINGS }));
  const labels: Record<string, LabelData> = Object.fromEntries(
    CONCERNS.map((c) => {
      const p = (k: string) => t(`label.products.${c.key}.${k}`);
      return [
        c.key,
        {
          head: p("head"),
          when: p("when"),
          brand: t("label.brand"),
          name: p("name"),
          meta: p("meta"),
          img: c.img,
          // the sample azelaic dose sits on the edge of the supported range, so it reads "may be enough"
          // (the methodology's own wording): the check is seen to say so when a dose is borderline
          fields: [{ active: p("active"), holds: p("holds"), needs: p("needs"), tag: p("tag"), tagKind: c.key === "blemishes" ? "neutral" : "ok" }],
          direction: p("direction"),
          foot: t("label.foot"),
        },
      ];
    })
  );
  const checks: CheckItem[] = CHECKS.map((c) => ({
    ...c,
    name: t(`check.items.${c.key}.name`),
    meta: t(`check.items.${c.key}.meta`),
    title: t(`check.items.${c.key}.title`),
    text: t(`check.items.${c.key}.text`),
  }));
  // what people ask before leaving an address, in that order; ranking (independence) and scan time (steps) are
  // answered above
  const faq = ["q1", "q7", "refund", "photo", "tone", "q5", "q6", "q8"].map((k) => ({ q: t(`faq.items.${k}.q`), a: t(`faq.items.${k}.a`) }));

  const person = { src: "/hero-section/young-woman-taking-selfie.webp", alt: h("steps.selfie.imageAlt") };
  const phoneCheck = { img: CHECKS[0].img, name: checks[0].name, meta: checks[0].meta, title: checks[0].title, text: checks[0].text };
  const phoneStrings = { selfie: t("hero.phone.selfie"), product: t("hero.phone.product"), gate: t("hero.phone.gate"), title: t("sheet.title"), meta: t("sheet.meta"), agree: t("sheet.agree"), shown: t("sheet.shown"), quality: t("sheet.quality"), shutter: t("hero.phone.shutter"), tap: t("hero.phone.tap") };

  return (
    <>
      <AppJsonLd locale={locale} />

      {/* 1 + 2. The hero and the read, as one scene (after MotionSites' Emberbun: one object that opens into
          labelled layers as you scroll). The phone stands in daylight between the promise and its proof; the
          scroll tilts it and lifts its screens apart, one per step of a read, then closes it again, and the same
          phone travels on down the page to the closing invite. The timeline is lib/story.ts. Without it (reduced
          motion, no script) the hero stands still and the four steps are a plain list with their visuals. */}
      <div data-follow="">
        <HeroMotion className="story" data-story="">
          <div className="story-bg" data-story-bg="" aria-hidden="true">
            <span className="story-window" />
          </div>
          <div className="story-a" data-story-a="">
            <div className="story-lead" data-story-rise="">
              <p className="eyebrow" data-hero-fade="">
                <span className="eb-ic" aria-hidden="true">
                  <Icon name="i-vistasy" className="ico" />
                </span>
                {t("hero.eyebrow")}
              </p>
              <Split as="h1" intro text={t("hero.title")} className="story-h1 mt-5" />
              <div className="mt-7" data-hero-fade="1">
                <InviteForm strings={invite} stacked icon />
              </div>
            </div>
            <div className="story-side" data-story-rise="">
              <p className="text-display" data-hero-fade="1">
                {t("hero.side.title")}
              </p>
              <p className="mt-5 text-ink-2" data-hero-fade="1">
                {t("hero.side.text")}
              </p>
              <ul className="mt-6 flex flex-wrap items-center gap-2" data-hero-fade="2">
                <li className="fact-chip">
                  <Icon name="i-check" className="ico" />
                  {t("hero.chips.free")}
                </li>
                <li className="fact-chip">
                  <Icon name="i-shield-check" className="ico" />
                  {t("hero.chips.photo")}
                </li>
                <li>
                  <Link href="/your-data" className="link text-small">
                    {t("dataLink")}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="story-slot">
            <div className="story-scene" data-story-scene="">
              <div className="follow-phone" data-follow-phone="">
                <div data-follow-inner="">
                  <div className="story-rig" data-story-rig="">
                    <span className="story-slab" aria-hidden="true" />
                    <Phone person={person} readings={concerns} more={more} label={labels.texture} check={phoneCheck} s={phoneStrings} />
                    <PhoneLayers person={person} readings={concerns} more={more} label={labels.texture} s={phoneStrings} />
                  </div>
                </div>
              </div>
              <div className="story-b" data-story-b="" role="group" aria-labelledby="plan-h">
                <div className="story-head" data-story-head="">
                  <h2 id="plan-h" className="text-display">
                    {t("plan.title")}
                  </h2>
                  <MetallicLink href="/how-it-works" className="story-more mt-6">
                    {t("plan.more")}
                    <Icon name="i-arrow-right" className="ico" />
                  </MetallicLink>
                </div>
                <ol className="story-labels">
                  {STEPS.map((step, i) => (
                    <li key={step.key} className="story-label" data-story-label={step.key}>
                      <i className="lab-line" aria-hidden="true" />
                      <div className="lab-body">
                        <h3 className="lab-title">
                          <span className="lab-n tnum" aria-hidden="true">
                            {i + 1}
                          </span>
                          {t(`plan.steps.${step.key}.title`)}
                        </h3>
                        <p className="lab-text">{t(`plan.steps.${step.key}.text`)}</p>
                        <div className="lab-visual">
                          {step.key === "selfie" && (
                            <ul className="flex flex-wrap gap-2">
                              {[t("plan.gate.light"), t("plan.gate.pose"), t("plan.gate.focus")].map((g) => (
                                <li key={g} className="v-tag ok">
                                  <Icon name="i-check" />
                                  {g}
                                </li>
                              ))}
                            </ul>
                          )}
                          {step.key === "readings" && <Readings items={concerns.map((c) => ({ name: c.name, value: c.value }))} agree={t("sheet.agree")} of100={t("sheet.of100")} />}
                          {step.key === "routine" && (
                            <div className="max-w-[320px]">
                              <DispensingLabel data={labels.texture} className="sheet-lift" />
                            </div>
                          )}
                          {step.key === "check" && <VerdictBand kind="caution" title={checks[0].title} text={checks[0].text} />}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </HeroMotion>
      </div>

      {/* 3. What one read gives you: four things to try, each a title and its demo (Magic UI bento anatomy). The
          sentence that used to sit under a title is one tap away (components/more.tsx), so the section reads at a
          glance and the demo is what the eye meets */}
      <section aria-labelledby="get-h" className="band" data-journey="" data-journey-size="0.86" data-journey-panel="1" data-journey-turn="">
        <div className="wrap lane-r relative py-[var(--space-section)]">
          <span className="lane-mark" data-lane="" aria-hidden="true" />
          {/* the partners, first thing under the opening; inside the lane, so the travelling phone never covers them */}
          <div role="group" aria-label={t("partnersTitle")} className="mb-[var(--space-tight)]">
            <LogoCloud title={t("partnersTitle")} />
          </div>
          <Split id="get-h" text={t("bento.title")} className="text-display max-w-[15ch]" />
          <div className="bento mt-12 grid gap-5 md:mt-16 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-7" data-reveal="lift">
              <article className="s2 lift flex h-full flex-col p-6 sm:p-8">
                <More title={t("check.title")} titleClassName="text-headline max-w-[15ch]">
                  <p>{t("check.text")}</p>
                </More>
                <div className="mt-auto pt-8">
                  <VerdictDemo items={checks} group={t("check.group")} how={t("check.how")} bare />
                </div>
              </article>
            </div>
            <div className="lg:col-span-5" data-reveal="lift">
              <article className="s1 lift flex h-full flex-col p-6 sm:p-8">
                <Icon name="i-chat-teardrop-text" className="ico h-6 w-6 text-ink-2" />
                <More className="mt-5" title={t("bento.sarah.title")} titleClassName="text-title max-w-[22ch]">
                  <p className="text-small">{d("rows.sarah.text")}</p>
                </More>
                <div className="mt-auto pt-6">
                  <AskSarah items={(["score", "why", "future"] as const).map((k) => ({ q: t(`bento.sarah.ask.${k}.q`), a: t(`bento.sarah.ask.${k}.a`) }))} group={t("hero.cards.ask")} note={t("bento.sarah.sample")} />
                </div>
              </article>
            </div>
            <div className="lg:col-span-5" data-reveal="lift">
              <article className="s1 lift flex h-full flex-col p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <Icon name="i-chart-line" className="ico h-6 w-6 text-ink-2" />
                  <span className="v-tag">{h("steps.progress.premium")}</span>
                </div>
                <More className="mt-5" title={h("steps.progress.title")} titleClassName="text-title">
                  <p className="text-small">{h("steps.progress.text")}</p>
                </More>
                <div className="flex flex-1 flex-col pt-6">
                  <ProgressCompare
                    rows={[
                      { name: concerns[0].name, before: 51, after: 41 },
                      { name: concerns[2].name, before: 38, after: 29 },
                    ]}
                    s={{ before: h("steps.progress.before"), after: t("bento.week8"), sample: h("steps.progress.example"), compare: t("hero.cards.compare") }}
                  />
                </div>
              </article>
            </div>
            <div className="lg:col-span-7" data-reveal="lift">
              <article className="all-card s2 lift flex h-full flex-col p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                  <h3 className="text-headline max-w-[18ch]">{t("bento.all.title")}</h3>
                  <span className="v-tag cross">{t("bento.all.top")}</span>
                </div>
                <ReadingExplorer
                  items={explorer}
                  s={{ group: t("bento.all.group"), of100: t("sheet.of100"), unread: sample("unread"), unreadText: sample("unreadText"), uses: sample("uses"), free: sample("free"), premium: sample("premium") }}
                />
                <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-6">
                  <Link href="/sample-read" className="link-arrow">
                    <span>{t("bento.all.link")}</span>
                    <Icon name="i-arrow-right" />
                  </Link>
                  <p className="text-micro text-ink-3">{sample("sample")}</p>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Independence: the promise reads in with the scroll, then the four rules on one sheet. Each is a line
          that opens onto its detail; the commission disclosure stays in view under them, and what happens to the
          photo opens from the sheet below (it used to be a card of four sentences in section 3) */}
      <section aria-labelledby="ind-h" data-journey="" data-journey-size="0.96" data-journey-panel="2" data-journey-turn="">
        <div className="wrap lane-r relative py-[var(--space-section)]">
          <span className="lane-mark" data-lane="" aria-hidden="true" />
          <Split id="ind-h" text={t("independence.title")} className="text-display max-w-[19ch]" scrub />
          <div className="lane-1col mt-12 grid gap-10 md:mt-16 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-16">
            <div className="lg:self-start">
              {/* Smooth UI scroll reveal paragraph (craftwork.design): the intro reads in word by word */}
              <ScrollRevealParagraph paragraph={t("independence.intro")} className="lede" />
              <div className="mt-6 flex flex-col items-start gap-1">
                <a href={`${APP_URL}/independence.html`} className="link-arrow">
                  <span>{t("independence.linkHow")}</span>
                  <Icon name="i-arrow-up-right" />
                </a>
                <a href={`${APP_URL}/methodology.html`} className="link-arrow">
                  <span>{t("independence.linkMethod")}</span>
                  <Icon name="i-arrow-up-right" />
                </a>
              </div>
            </div>
            <div>
              <div className="rules s2" data-reveal="lift">
                {RULES.map((r) => (
                  <More
                    key={r.key}
                    titleClassName="rule-head text-headline"
                    title={
                      <>
                        <Icon name={r.icon} className="ico" />
                        {/* Magic UI highlighter (craftwork.design): the promise is marked as it arrives */}
                        <span>{r.key === "sale" ? <HighlightPhrase text={t("independence.rules.sale.head")} phrase={t("highlight.rule")} isView /> : t(`independence.rules.${r.key}.head`)}</span>
                      </>
                    }
                  >
                    {r.key === "grades" ? (
                      <>
                        <p>{t("bento.evidence.text")}</p>
                        <ul className="mt-4 flex flex-col gap-2.5">
                          {(["a", "b", "c"] as const).map((g) => (
                            <li key={g} className="flex items-center gap-3">
                              <span className="grade" aria-hidden="true">
                                {g.toUpperCase()}
                              </span>
                              <span className="text-small">
                                <span className="sr-only">{g.toUpperCase()}: </span>
                                {t(`bento.evidence.${g}`)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <p>{t(`independence.rules.${r.key}.text`)}</p>
                    )}
                  </More>
                ))}
                <p className="rules-note">{t("independence.disclosure")}</p>
              </div>
              <div className="rules s1 mt-5" data-reveal="lift">
                <More
                  titleClassName="rule-head text-headline"
                  title={
                    <>
                      <Icon name="i-shield-check" className="ico" />
                      <span>
                        <HighlightPhrase text={t("trust.title")} phrase={t("highlight.trust")} isView />
                      </span>
                    </>
                  }
                >
                  <p>{t("trust.note")}</p>
                  <ul className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                    {TRUST.map((it) => (
                      <li key={it.key} className="flex gap-3">
                        <Icon name={it.icon} className="ico mt-0.5 h-5 w-5 text-ink-2" />
                        <p className="text-small text-ink-2">{t(`trust.${it.key}`)}</p>
                      </li>
                    ))}
                  </ul>
                  <Link href="/your-data" className="link-arrow mt-3">
                    <span>{t("dataLink")}</span>
                    <Icon name="i-arrow-right" />
                  </Link>
                </More>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Questions not answered above */}
      <section aria-labelledby="faq-h" className="band" data-journey="" data-journey-size="0.84" data-journey-panel="3" data-journey-turn="">
        <div className="wrap lane-r lane-1col relative grid gap-12 py-[var(--space-section)] lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-20">
          <span className="lane-mark" data-lane="" aria-hidden="true" />
          <div>
            <Split id="faq-h" text={t("faq.title")} className="text-display max-w-[11ch]" />
            <p className="mt-5 text-ink-2">{t("faq.intro")}</p>
            <p className="mt-8 text-small text-ink-3">
              {t("faq.more")}{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="link">
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
          <Faq items={faq} />
          <FaqJsonLd items={faq} />
        </div>
      </section>

      {/* 6. Close: the same action as the hero, on an elevated panel set on the stage */}
      <section aria-labelledby="close-h" data-journey="" data-journey-panel="0" data-journey-turn="">
        <div className="wrap py-[var(--space-section)]">
          <div className="stage" data-reveal="lift">
            {/* the plane steps in on phones so it never pokes past the viewport (same offsets as how it works) */}
            <span className="stage-plane how-close-plane" />
            {/* componentry WebGL Liquid (craftwork.design) as the living ground of the closing invite */}
            <div className="close-grid s3 relative isolate grid gap-10 overflow-hidden p-7 sm:p-10 md:p-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-end lg:gap-16">
              <WebGLLiquid className="!absolute inset-0 -z-10 h-full opacity-70 dark:opacity-10" colorDeep="#d9d2ff" colorMid="#f1eeff" colorHighlight="#ffffff" speed={0.5} grain={0.02} contrast={1} opacity={1} />
              <div className="close-text">
                <Split id="close-h" text={t("close.title")} className="text-display max-w-[12ch]" />
                <p className="lede mt-5 max-w-[30rem]">{t("close.text")}</p>
              </div>
              <div className="close-form">
                <InviteForm strings={invite} stacked />
                <p className="mt-4 text-small text-ink-3">
                  {t("close.note")}{" "}
                  <Link href="/your-data" className="link">
                    {t("dataLink")}
                  </Link>
                </p>
              </div>
              {/* where the travelling phone lands (wide screens with motion only; an empty measure, never content) */}
              <span className="dock-slot" data-dock="" aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>

      {/* 7. Routing: retailers have their own page */}
      <section aria-labelledby="ret-h" className="band">
        <div className="wrap flex flex-col items-start gap-6 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 id="ret-h" className="text-headline max-w-[26ch]">
              {t("retailers.title")}
            </h2>
            <p className="mt-3 max-w-[52ch] text-ink-2">{t("retailers.text")}</p>
          </div>
          <ContactReveal href="/retailers" className="flex-none">
            {t("retailers.cta")}
          </ContactReveal>
        </div>
      </section>
    </>
  );
}
