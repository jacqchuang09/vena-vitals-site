import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { ContactForm } from "@/components/shared/ContactForm";
import { StretchText } from "@/components/shared/StretchText";
import robotics from "@content/robotics.json";
import about from "@content/about.json";
import site from "@content/site.json";

// The robotics page, built from the robotics intro deck. All the words come
// from content/robotics.json, copied word for word from the deck;
// team names and roles come from the About page (content/about.json).
//
// Layout: dark hero and dark demo stage that each fill the screen (the page
// settles on them as you scroll, see .robotics-snap in styles.css), then the
// development kits (scrolls freely), the team, and a dark contact section.

const deck = robotics;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return reduced;
}
type Demo = (typeof deck.demos)[number];

const dark = "bg-[color:var(--paper)] text-[color:var(--ink)]";
const light = "bg-[color:var(--ink)] text-[color:var(--paper)]";
const eyebrow = "text-xs font-semibold tracking-[0.18em] text-[color:var(--accent)]";

function Header() {
  return (
    <header className={light}>
      <div className="container-x flex h-[72px] items-center justify-between border-b border-[color:var(--line)]">
        <a href={site.nav.logo.href} className="flex min-w-0 items-center gap-3">
          <img
            src={site.nav.logo.image}
            alt={site.nav.logo.alt}
            className="h-[20px] w-auto shrink-0 object-contain md:h-[24px]"
          />
          <span className="hidden truncate text-sm text-[color:var(--paper)]/70 sm:inline">
            | {deck.tagline}
          </span>
        </a>
        <nav className="hidden items-center gap-9 text-sm font-semibold md:flex">
          {deck.nav.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-[color:var(--accent)]">
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

function HeroVideo({ className }: { className: string }) {
  const reduced = usePrefersReducedMotion();
  const h = deck.hero;
  return (
    <video
      className={className}
      src={h.video}
      poster={h.poster}
      autoPlay={!reduced}
      muted
      loop
      playsInline
    />
  );
}

// The two title lines sit either side of the video (stacked above and below
// it on phones). White, so the dark demo stage below stands out.
function HeroBlock() {
  const h = deck.hero;
  return (
    <div className={`${light} flex min-h-[100svh] flex-col`}>
      <Header />
      <section className="container-x flex flex-1 flex-col items-center justify-center py-10 text-center">
        <div className={eyebrow}>{h.eyebrow}</div>
        <div className="mt-8 grid w-full items-center gap-6 md:grid-cols-[1fr_auto_1fr] md:gap-10">
          <h1 className="font-display text-6xl font-semibold leading-none tracking-tight md:text-right md:text-8xl">
            {h.title}
            <span className="sr-only"> {h.titleLine2}</span>
          </h1>
          <HeroVideo className="mx-auto aspect-[930/1250] h-[46svh] rounded-full object-cover md:h-[56svh]" />
          <div
            aria-hidden
            className="font-display text-6xl font-semibold leading-none tracking-tight text-[color:var(--accent)] md:text-left md:text-8xl"
          >
            {h.titleLine2}
          </div>
        </div>
        <p className="mt-10 max-w-md text-lg leading-relaxed md:text-xl">{h.body}</p>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ demos */

function Panel({
  demo,
  playing,
  onToggle,
}: {
  demo: Demo;
  playing: boolean;
  onToggle: () => void;
}) {
  const touch = useRef<HTMLVideoElement>(null);
  const signal = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    for (const v of [touch.current, signal.current]) {
      if (!v) continue;
      if (playing) v.play().catch(() => {});
      else v.pause();
    }
  });
  const sync = () => {
    const a = touch.current;
    const b = signal.current;
    if (a && b && Math.abs(a.currentTime - b.currentTime) > 0.15) b.currentTime = a.currentTime;
  };
  const caps = "captions" in demo ? (demo.captions ?? []) : [];
  const labels = "signalLabels" in demo ? (demo.signalLabels ?? []) : [];
  // Captions from the deck: under the camera clip for the weights, or one per
  // half (sensor array / live pressure map), or one for the whole panel.
  const weights = caps.length === 3;

  return (
    <div>
      <div className="relative grid grid-cols-2 overflow-hidden rounded-2xl">
        <video
          key={demo.touch.src}
          ref={touch}
          className="aspect-square w-full object-cover"
          src={demo.touch.src}
          poster={demo.touch.poster}
          muted
          loop
          playsInline
          preload="metadata"
          onTimeUpdate={sync}
        />
        <div className="relative">
          <video
            key={demo.signal.src}
            ref={signal}
            className="aspect-square w-full object-cover"
            src={demo.signal.src}
            poster={demo.signal.poster}
            muted
            loop
            playsInline
            preload="metadata"
          />
          {labels.length > 0 && (
            <div className="absolute inset-x-[3%] bottom-[22%] grid grid-cols-3 text-center text-[10px] leading-tight md:text-xs">
              {labels.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-label={playing ? "Pause" : "Play"}
          className="absolute bottom-4 left-4 flex h-9 w-9 items-center justify-center rounded-full bg-[color:var(--paper)]/85 text-[color:var(--ink)]"
        >
          {playing ? <Pause size={14} /> : <Play size={14} />}
        </button>
      </div>
      {caps.length > 0 && (
        <div
          className={`mt-3 grid text-xs md:text-sm ${weights ? "w-1/2 grid-cols-3 text-center" : caps.length === 2 ? "grid-cols-2" : ""}`}
        >
          {caps.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>
      )}
    </div>
  );
}

function Demos() {
  const items = deck.demos;
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);
  const demo = items[index];
  const go = (step: number) => setIndex((i) => (i + step + items.length) % items.length);
  const startX = useRef<number | null>(null);

  return (
    <section id="demos" className="container-x flex flex-1 flex-col justify-center py-12 md:py-16">
      <div aria-live="polite">
        <div className={eyebrow}>{demo.label}</div>
        <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight md:text-5xl">
          {demo.title}
        </h2>
        <p className="mt-3 text-base md:text-lg">{demo.body}</p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-12 md:items-center md:gap-10">
        <div
          className="md:col-span-8"
          onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (startX.current === null) return;
            const dx = e.changedTouches[0].clientX - startX.current;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
            startX.current = null;
          }}
        >
          <Panel demo={demo} playing={playing} onToggle={() => setPlaying((p) => !p)} />
        </div>

        <div className="hidden md:col-span-4 md:block">
          <div className="flex flex-col gap-1" role="tablist">
            {items.map((d, i) => {
              const active = i === index;
              return (
                <button
                  key={d.label}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setIndex(i)}
                  className={`flex items-center gap-5 rounded-lg px-4 py-4 text-left transition-colors ${active ? "bg-[color:var(--ink)]/10" : "hover:bg-[color:var(--ink)]/5"}`}
                >
                  <span
                    className={`w-6 font-display text-sm font-semibold ${active ? "text-[color:var(--accent)]" : "text-[color:var(--ink)]/45"}`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`flex-1 font-display text-lg capitalize tracking-tight ${active ? "font-semibold" : ""}`}
                  >
                    {d.label.toLowerCase()}
                  </span>
                  {active && <Play size={14} className="fill-current" />}
                </button>
              );
            })}
          </div>
          {"stat" in demo && demo.stat && (
            <div className="mt-8 px-4 font-display text-3xl font-semibold tracking-tight">
              {demo.stat}
            </div>
          )}
        </div>

        <div className="md:hidden">
          {"stat" in demo && demo.stat && (
            <div className="mb-4 font-display text-2xl font-semibold tracking-tight">
              {demo.stat}
            </div>
          )}
          <div className="flex items-center gap-4 rounded-lg bg-[color:var(--ink)]/10 px-4 py-4">
            <span className="font-display text-sm font-semibold text-[color:var(--accent)]">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="flex-1 font-display text-lg font-semibold capitalize">
              {demo.label.toLowerCase()}
            </span>
            <button type="button" onClick={() => go(-1)} aria-label="Previous">
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- kits */

function Button({ href, label, solid = true }: { href: string; label: string; solid?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-[color:var(--ink)] hover:opacity-90 ${solid ? "bg-[color:var(--accent)]" : "bg-[color:var(--paper)]"}`}
    >
      {label} <ArrowUpRight size={14} />
    </a>
  );
}

function Kits() {
  const k = deck.kits;
  return (
    <section id="kits" className="bg-[color:var(--ink)] py-20 md:py-28">
      <div className="container-x">
        <div className={eyebrow}>{k.eyebrow}</div>
        <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-[color:var(--paper)] md:text-5xl">
          {k.title}
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-[color:var(--paper)]">{k.body}</p>

        <div className="mt-14 md:grid md:grid-cols-12 md:gap-10">
          <nav className="hidden md:col-span-3 md:block">
            <ul className="sticky top-8 space-y-1">
              {k.groups.map((g, i) => (
                <li key={g.name}>
                  <a
                    href={`#kit-group-${i}`}
                    className="block rounded-lg px-3 py-2.5 font-display text-base font-semibold text-[color:var(--paper)] hover:bg-[color:var(--ink-2)]"
                  >
                    {g.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-16 md:col-span-9">
            {k.groups.map((g, gi) => (
              <div key={g.name} id={`kit-group-${gi}`} className="scroll-mt-8">
                <h3 className="font-display text-2xl font-semibold tracking-tight text-[color:var(--paper)] md:text-3xl">
                  {g.name}
                </h3>
                {"options" in g && g.options && (
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    {g.options.map((o) => (
                      <article
                        key={o.name}
                        className="flex flex-col overflow-hidden rounded-2xl bg-[color:var(--ink-2)]"
                      >
                        <div className="relative aspect-[4/3]">
                          <img
                            src={o.image}
                            alt={o.alt}
                            loading="lazy"
                            className="absolute inset-6 h-[calc(100%-3rem)] w-[calc(100%-3rem)] rounded-xl object-cover"
                          />
                        </div>
                        <div className="flex flex-1 flex-col px-6 pt-5 pb-6">
                          <div className="flex items-baseline justify-between gap-4">
                            <h4 className="font-display text-lg font-semibold text-[color:var(--paper)]">
                              {o.name}
                            </h4>
                            <div className="font-display text-lg font-semibold text-[color:var(--paper)]">
                              {o.price}
                            </div>
                          </div>
                          <div className="mt-4 text-sm font-semibold text-[color:var(--paper)]">
                            {k.boxLabel}
                          </div>
                          <ul className="mt-2 flex-1 list-disc space-y-1 pl-5 text-sm text-[color:var(--paper)]">
                            {o.box.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                          <div className="mt-6">
                            <Button href={o.link} label={o.linkLabel} />
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
                {"custom" in g && g.custom && (
                  <article className="mt-6 grid overflow-hidden rounded-2xl bg-[color:var(--ink-2)] sm:grid-cols-2">
                    <div className="relative aspect-[4/3] sm:aspect-auto">
                      <img
                        src={g.custom.image}
                        alt={g.custom.alt}
                        loading="lazy"
                        className="absolute inset-8 h-[calc(100%-4rem)] w-[calc(100%-4rem)] object-contain"
                      />
                    </div>
                    <div className="px-6 py-8 text-[color:var(--paper)]">
                      {g.custom.intro.map((p) => (
                        <p
                          key={p}
                          className="mt-2 first:mt-0 first:font-display first:text-lg first:font-semibold"
                        >
                          {p}
                        </p>
                      ))}
                      <div className="mt-5 text-sm font-semibold">{g.custom.featuresLabel}</div>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                        {g.custom.features.map((f) => (
                          <li key={f}>{f}</li>
                        ))}
                      </ul>
                      <p className="mt-5 text-sm">{g.custom.cta}</p>
                      <div className="mt-2 font-display text-lg font-semibold">
                        {g.custom.price}
                      </div>
                      <div className="mt-6">
                        <Button href={g.custom.link} label={g.custom.linkLabel} solid={false} />
                      </div>
                    </div>
                  </article>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ team, contact */

// Same look as the Core team section on the About page (src/components/about/
// About.tsx): label and heading on the left, round headshots on the right.
function Team() {
  const team = about.team;
  return (
    <section
      id="team"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[color:var(--ink-2)] py-16 md:py-20"
    >
      <div className="container-x grid gap-10 md:grid-cols-[0.52fr_1.48fr] md:items-center">
        <div className="mx-auto max-w-[390px] text-center reveal md:mx-0 md:text-left">
          <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--accent)]">
            {team.eyebrow}
          </div>
          <StretchText
            as="h2"
            className="font-display text-[clamp(24px,2.6vw,36px)] font-bold leading-none tracking-tight text-[color:var(--paper)]"
            segments={[
              { text: team.title },
              { text: team.titleAccent, className: "text-[color:var(--accent)]" },
            ]}
          />
        </div>

        <div className="min-w-0">
          <div className="reveal grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
            {team.members.map((p) => (
              <div key={p.name} className="flex flex-col items-center text-center">
                <span className="relative block aspect-square w-20 overflow-hidden rounded-full bg-[color:var(--ink)] shadow-[0_10px_30px_-12px_rgba(43,43,43,0.3)] ring-1 ring-[color:var(--line)] sm:w-24 md:w-28">
                  <img
                    src={p.image}
                    alt={p.alt}
                    className="h-full w-full object-cover object-top"
                    loading="lazy"
                  />
                </span>
                <div className="mt-4 font-display text-sm font-bold leading-tight tracking-tight text-[color:var(--paper)]">
                  {p.name}
                </div>
                <div className="mt-1 text-[11px] leading-snug text-[color:var(--paper)]/60">
                  {p.role}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// Same layout as the Partner With Us page (src/components/partner/Partner.tsx):
// label, heading and line on the left, the shared contact form on the right.
// Words from slide 8 of the deck.
function Contact() {
  const c = deck.contact;
  return (
    <section
      id="contact"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[color:var(--ink)] py-16 md:py-20"
    >
      <div className="container-x grid gap-10 md:grid-cols-[0.82fr_1.18fr] md:items-center md:gap-12">
        <div className="mx-auto max-w-[400px] text-center reveal md:mx-0 md:text-left">
          <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--accent)]">
            {c.eyebrow}
          </div>
          <StretchText
            as="h2"
            className="font-display text-[clamp(26px,3vw,42px)] font-bold leading-[1.05] tracking-tight text-[color:var(--paper)] text-balance"
            segments={[
              { text: `${c.titleStart} ` },
              { text: c.titleAccent, className: "text-[color:var(--accent)]" },
            ]}
          />
          <p className="mx-auto mt-5 max-w-[400px] text-sm leading-relaxed text-[color:var(--paper)] md:mx-0">
            {c.body}
          </p>
          <a
            href="/"
            className="mt-6 inline-block text-sm font-semibold text-[color:var(--accent)] hover:underline"
          >
            {c.link}
          </a>
        </div>

        <ContactForm />
      </div>
    </section>
  );
}

// Scrolling: the hero and the demo stage each fill the screen. One scroll
// (wheel, trackpad or arrow keys) moves a whole section: hero -> demos -> kits,
// and back up. Below the kits the page scrolls normally. Touch screens scroll
// normally everywhere. The site's CSS snapping is turned off on this page.
function useSectionSteps(ids: string[]) {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.snap = "off";
    if (!window.matchMedia("(pointer: fine)").matches) {
      return () => {
        delete root.dataset.snap;
      };
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let busy = false;
    let lastInput = 0;
    let frame = 0;

    const stops = () =>
      ids.map((id) => {
        const el = document.getElementById(id);
        return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : 0;
      });

    // Where one step in this direction goes, or null to let the page scroll.
    const targetFor = (dir: number) => {
      const y = window.scrollY;
      const s = stops();
      const last = s[s.length - 1];
      if (dir > 0) {
        if (y >= last - 2) return null;
        return s.find((t) => t > y + 2) ?? null;
      }
      if (y <= 0 || y > last + 2) return null;
      return [...s].reverse().find((t) => t < y - 2) ?? 0;
    };

    const go = (to: number) => {
      busy = true;
      cancelAnimationFrame(frame);
      const from = window.scrollY;
      const dur = reduced ? 0 : 750;
      const t0 = performance.now();
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const tick = (now: number) => {
        const t = dur ? Math.min(1, (now - t0) / dur) : 1;
        window.scrollTo(0, from + (to - from) * ease(t));
        if (t < 1) frame = requestAnimationFrame(tick);
        else release();
      };
      frame = requestAnimationFrame(tick);
    };
    // Trackpads keep sending scroll events after the finger lifts. Stay
    // locked until they stop, so one swipe moves one section.
    const release = () => {
      if (performance.now() - lastInput > 220) busy = false;
      else setTimeout(release, 60);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      lastInput = performance.now();
      if (busy) {
        e.preventDefault();
        return;
      }
      const to = targetFor(Math.sign(e.deltaY));
      if (to === null) return;
      // Inside the hero/demo zone the page never scrolls on its own, not even
      // by the tiny leftover events at the end of a trackpad swipe.
      e.preventDefault();
      if (Math.abs(e.deltaY) >= 3) go(to);
    };
    // Anything else that leaves the page between two stops (dragging the
    // scrollbar, find-in-page, a resized window) settles on the nearest one.
    let settle = 0;
    const onScroll = () => {
      if (busy) return;
      clearTimeout(settle);
      settle = window.setTimeout(() => {
        if (busy) return;
        const y = window.scrollY;
        const s = stops();
        if (y >= s[s.length - 1] - 2) return;
        const near = s.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
        if (Math.abs(near - y) > 2) go(near);
      }, 180);
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      const down = ["ArrowDown", "PageDown", " "].includes(e.key) && !e.shiftKey;
      const up = ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
      if (!down && !up) return;
      lastInput = performance.now();
      if (busy) {
        e.preventDefault();
        return;
      }
      const to = targetFor(down ? 1 : -1);
      if (to === null) return;
      e.preventDefault();
      go(to);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(settle);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(frame);
      delete root.dataset.snap;
    };
  }, [ids]);
}

const steps = ["top", "demos-stage", "kits"];

export function Robotics() {
  useSectionSteps(steps);
  return (
    <>
      <div id="top">
        <HeroBlock />
      </div>
      <div id="demos-stage" className={`${dark} flex min-h-[100svh] flex-col`}>
        <Demos />
      </div>
      <Kits />
      <Team />
      <Contact />
    </>
  );
}
