// The opening scene of the home page, after MotionSites' Emberbun: one object, held still, that opens into
// labelled layers as you scroll and closes again. Here the object is the phone and the layers are its own
// screens, one per step of a read. Scrolling only sets one number, p (0 to 1 over the scene); the tilt, every
// layer, every label and the light all read that same number, so scrolling back plays it exactly in reverse.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export type ScreenMark = { at: () => number; panel: number };

// the scene in parts of p
const T = {
  leadOut: [0.012, 0.085], // the hero's words leave
  cover: [0, 0.045], // the clean layers fade in over the live screen, still flat
  open: [0.05, 0.25],
  headIn: [0.14, 0.21],
  labelIn: 0.2,
  hold: [0.27, 0.77], // four beats, one per layer
  labelOut: [0.77, 0.81],
  close: [0.78, 0.93],
  headOut: [0.8, 0.88],
  back: 0.9, // the live screen returns to the camera, still covered by the selfie
  uncover: [0.93, 0.985],
} as const;

const ORDER = ["selfie", "readings", "routine", "check"]; // top layer to bottom
const TILT_X = 54;
const TILT_Z = 28;
const GAP = 205; // distance between two layers on a 390px phone
const RISE = Math.sin((TILT_X * Math.PI) / 180);
// the open stack's box on a 390px phone at scale 1: the tilted phone, plus three gaps
const STACK_H = 542 + 3 * GAP * RISE;
const STACK_W = 714;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (v: number, [a, b]: readonly [number, number] | readonly number[]) => clamp((v - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function initStory({ wide, navH }: { wide: boolean; navH: () => number }): { marks: ScreenMark[]; cleanup: () => void } | null {
  const root = document.querySelector<HTMLElement>("[data-story]");
  if (!root) return null;
  const q = <E extends HTMLElement>(s: string) => root.querySelector<E>(s);
  const bg = q("[data-story-bg]");
  const lead = q("[data-story-a]");
  const scene = q("[data-story-scene]");
  const steps = q("[data-story-b]");
  const head = q("[data-story-head]");
  const inner = q("[data-follow-inner]");
  const rig = q("[data-story-rig]");
  if (!bg || !lead || !scene || !steps || !head || !inner || !rig) return null;
  const plates = ORDER.map((k) => rig.querySelector<HTMLElement>(`[data-plate="${k}"]`));
  const points = ORDER.map((k) => rig.querySelector<HTMLElement>(`[data-plate-mark="${k}"]`));
  const labels = ORDER.map((k) => steps.querySelector<HTMLElement>(`[data-story-label="${k}"]`));
  const lines = labels.map((l) => l?.querySelector<HTMLElement>(".lab-line") ?? null);
  const panels = gsap.utils.toArray<HTMLElement>(rig.querySelectorAll("[data-follow-panel]"));

  const html = document.documentElement;
  html.classList.add("story-on");

  let p = 0;
  const render = (v: number) => {
    p = v;
    const vh = window.innerHeight;
    const nav = navH();
    const open = inOut(seg(p, T.open)) * (1 - inOut(seg(p, T.close)));
    const cover = smooth(seg(p, T.cover)) * (1 - smooth(seg(p, T.uncover)));
    const beat = seg(p, T.hold) * ORDER.length;
    const active = Math.min(ORDER.length - 1, Math.floor(beat));
    const closing = 1 - inOut(seg(p, [T.close[0] - 0.02, T.close[0] + 0.07]));

    // the stack: centred in the free part of the screen, as large as that part allows. Everything is measured
    // inside the phone's own box, never against the page: the pins move after this runs, so a page position
    // read here would be one step old.
    const box = inner.getBoundingClientRect();
    const u = inner.offsetWidth / 390;
    let homeX = (window.innerWidth - inner.offsetWidth) / 2;
    let homeY = nav + (vh - nav - inner.offsetHeight) / 2 - 4;
    let top = nav + 36;
    let bottom = vh - 36;
    const labelW = labels[0]?.offsetWidth ?? 0;
    // the stack is centred, so what the labels take on the right is left free on both sides
    let room = Math.min(window.innerWidth * 0.46, window.innerWidth - 2 * (labelW + 64));
    if (!wide) {
      const base = steps.getBoundingClientRect();
      homeX = box.left - base.left;
      homeY = box.top - base.top;
      top = head.offsetTop + head.offsetHeight + 28;
      bottom = base.height - Math.max(...labels.map((l) => l?.offsetHeight ?? 0)) - 40;
      room = window.innerWidth - 36;
    }
    // each layer that has been read lifts off and fades, and the view follows down to the next one
    const peels = ORDER.map((_, i) => (i === ORDER.length - 1 ? 0 : smooth(seg(beat, [i + 0.74, i + 1.08])) * closing));
    const gone = peels.reduce((a, b) => a + b, 0);
    const fit = Math.min(0.8, (0.9 * (bottom - top)) / (STACK_H * u));
    const size = Math.min(fit * (1 + 0.09 * gone), room / (STACK_W * u));
    // (the last term: perspective makes the upper layers larger, which pulls the stack's middle up)
    const dy = (top + bottom) / 2 - (homeY + inner.offsetHeight / 2) + (1.5 - gone / 2) * GAP * RISE * u * size + 0.03 * STACK_H * u * size * (1 - gone / 3);
    rig.style.setProperty("--open", open.toFixed(4));
    if (open > 0.0001) {
      rig.style.transform = `translate3d(0, ${(dy * open).toFixed(2)}px, 0) perspective(${Math.round(2600 * u)}px) rotateX(${(TILT_X * open).toFixed(3)}deg) rotateZ(${(TILT_Z * open).toFixed(3)}deg) scale3d(${`${lerp(1, size, open).toFixed(4)},`.repeat(3).slice(0, -1)})`;
      rig.dataset.open = "";
    } else {
      rig.style.transform = "";
      delete rig.dataset.open;
    }

    ORDER.forEach((_, i) => {
      const z = (ORDER.length - 1 - i) * (GAP * u * open + 0.4);
      const point = points[i];
      if (point) point.style.transform = `translateZ(${z.toFixed(2)}px)`;
      const plate = plates[i];
      if (!plate) return;
      // flat on the phone only the selfie shows, so nothing ghosts through it as it comes and goes
      const shown = i === 0 ? cover : open > 0.0001 ? 1 : 0;
      const o = shown * (1 - peels[i]);
      plate.style.transform = `translateZ(${(z + peels[i] * GAP * u * 0.7).toFixed(2)}px)`;
      plate.style.setProperty("--o", o.toFixed(3));
      plate.style.visibility = o > 0.001 ? "visible" : "hidden";
      plate.toggleAttribute("data-on", open > 0.9 && active === i);
    });

    // the words
    const out = smooth(seg(p, T.leadOut));
    if (wide) {
      lead.style.opacity = String(1 - out);
      lead.style.transform = `translate3d(0, ${(-60 * seg(p, [0, 0.1])).toFixed(1)}px, 0)`;
      lead.style.pointerEvents = out > 0.5 ? "none" : "";
    }
    const headO = smooth(seg(p, T.headIn)) * (1 - smooth(seg(p, T.headOut)));
    head.style.opacity = headO.toFixed(3);
    head.style.transform = `translate3d(0, ${(26 * (1 - smooth(seg(p, T.headIn))) - 40 * smooth(seg(p, T.headOut))).toFixed(1)}px, 0)`;
    head.style.pointerEvents = headO > 0.5 ? "auto" : "none";

    const ends = wide ? points.map((m) => m?.getBoundingClientRect()) : [];
    const endX = (r: DOMRect) => r.left - box.left + homeX;
    const labelX = wide ? Math.max(...ends.map((r) => (r ? endX(r) : 0))) + 48 : 0;
    labels.forEach((label, i) => {
      if (!label) return;
      const t = smooth(seg(p, [T.labelIn + 0.014 * i, T.labelIn + 0.05 + 0.014 * i])) * (1 - smooth(seg(p, T.labelOut)));
      label.style.opacity = (t * (1 - peels[i])).toFixed(3);
      label.dataset.on = String(active === i);
      const r = ends[i];
      if (!r) return;
      // a label the open card would half cover steps aside until its own turn
      const lead = ends[active];
      const card = labels[active]?.querySelector<HTMLElement>(".lab-body")?.offsetHeight ?? 0;
      label.toggleAttribute("data-under", i > active && !!lead && r.top - lead.top < card - 30 + 16);
      label.style.transform = `translate3d(${labelX.toFixed(1)}px, ${(r.top - box.top + homeY).toFixed(1)}px, 0)`;
      const line = lines[i];
      if (line) {
        line.style.width = `${Math.max(0, labelX - endX(r) - 10).toFixed(1)}px`;
        line.style.transform = `scaleX(${lerp(0.2, 1, t).toFixed(3)})`;
      }
    });

    // the window light crosses the wall as the scene plays
    bg.style.setProperty("--p", p.toFixed(4));
    if (!wide) {
      const screen = p > T.cover[1] && p < T.back ? 3 : 0;
      panels.forEach((el, k) => (el.dataset.on = String(k === screen)));
    }
  };

  // wide: the backdrop and the words are pinned one by one and the phone by the journey (it leaves later).
  // Phones: the phone and the steps are pinned together, as one screen.
  const triggers: ScrollTrigger[] = [];
  const state = { p: 0 };
  let run: ScrollTrigger;
  if (wide) {
    [bg, lead, steps].forEach((el) => triggers.push(ScrollTrigger.create({ trigger: root, start: 0, end: "bottom bottom", pin: el, pinSpacing: false })));
    run = ScrollTrigger.create({ trigger: root, start: 0, end: "bottom bottom", onUpdate: (s) => render(s.progress), onRefresh: (s) => render(s.progress) });
  } else {
    const tween = gsap.to(state, { p: 1, ease: "none", paused: true, onUpdate: () => render(state.p) });
    run = ScrollTrigger.create({ trigger: scene, start: () => `top ${navH()}`, end: () => `+=${Math.round(scene.offsetHeight * 2.8)}`, pin: scene, animation: tween, scrub: 0.35, onRefresh: () => render(state.p) });
  }
  triggers.push(run);
  render(run.progress);

  // keyboard: focusing words that have left the screen brings the scene back to where they are shown
  // (a frame later, because the smoother centres whatever takes focus and would have the last word)
  let going = 0;
  const go = (to: number) => {
    cancelAnimationFrame(going);
    going = requestAnimationFrame(() => {
      const y = run.start + (run.end - run.start) * to;
      if (window.__smoother) window.__smoother.scrollTo(y, true);
      else window.scrollTo({ top: y });
    });
  };
  const toLead = () => wide && p > T.leadOut[0] && go(0);
  const toSteps = () => (p < T.headIn[1] || p > T.headOut[0]) && go(0.32);
  lead.addEventListener("focusin", toLead);
  head.addEventListener("focusin", toSteps);

  const at = (k: number) => () => run.start + (run.end - run.start) * k;
  return {
    // under the layers the phone turns to the product check, the bottom layer; closed again, it is the camera
    marks: [
      { at: at(T.cover[1]), panel: 3 },
      { at: at(T.back), panel: 0 },
    ],
    cleanup: () => {
      cancelAnimationFrame(going);
      lead.removeEventListener("focusin", toLead);
      head.removeEventListener("focusin", toSteps);
      triggers.forEach((t) => t.kill());
      html.classList.remove("story-on");
      [rig, lead, head, bg, ...plates, ...points, ...labels, ...lines].forEach((el) => {
        if (!el) return;
        ["transform", "opacity", "visibility", "pointer-events", "--o", "--p", "--open"].forEach((k) => el.style.removeProperty(k));
      });
      lines.forEach((el) => el?.style.removeProperty("width"));
      plates.forEach((el) => el?.removeAttribute("data-on"));
      labels.forEach((el) => {
        if (el) delete el.dataset.on;
        el?.removeAttribute("data-under");
      });
      delete rig.dataset.open;
      panels.forEach((el, k) => (el.dataset.on = String(k === 0)));
    },
  };
}
