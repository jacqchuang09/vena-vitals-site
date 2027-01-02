import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  Pause,
  Play,
  X,
} from "lucide-react";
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
// Same sizes as the main site: red labels 11px caps, headings use the
// hero-heading / section-heading utilities in src/styles.css, body text-sm.
const eyebrow = "text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--accent)]";

// Colors the end of a title red when the content gives `titleAccent` (the
// last words of `title`, exactly as written there).
function AccentTitle({ title, accent }: { title: string; accent?: string }) {
  if (!accent || !title.endsWith(accent)) return <>{title}</>;
  return (
    <>
      {title.slice(0, title.length - accent.length)}
      <span className="text-[color:var(--accent)]">{accent}</span>
    </>
  );
}

// Copied from the main site's nav (src/components/layout/Nav.tsx): fixed to
// the top, turns into a white frosted bar once the page scrolls, and on phones
// opens a full-screen menu with a red bar beside the section you're in.
const [copyrightBefore, copyrightAfter] = site.nav.mobileMenu.copyright.split("{year}");

function useCurrentSection(ids: string[]) {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    const onScroll = () => {
      let found: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) found = id;
      }
      setCurrent(found);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ids]);
  return current;
}

const navIds = deck.nav.map((l) => l.href.replace("#", ""));

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const current = useCurrentSection(navIds);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const activeUnderline =
    "after:absolute after:-bottom-2 after:left-0 after:h-[2.5px] after:w-full after:rounded-full after:bg-[color:var(--accent)]";

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-50 transition-all duration-500 ${
          scrolled || open
            ? "bg-white/90 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.18)] backdrop-blur-xl"
            : ""
        }`}
      >
        <div className="container-x flex h-[72px] items-center justify-between text-[color:var(--paper)]">
          <a
            href={site.nav.logo.href}
            onClick={() => setOpen(false)}
            className="flex min-w-0 items-center gap-3"
          >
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
            {deck.nav.map((l) => {
              const active = current === l.href.replace("#", "");
              return (
                <a
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "location" : undefined}
                  className={`relative transition hover:text-[color:var(--accent)] ${
                    active ? `text-[color:var(--accent)] ${activeUnderline}` : ""
                  }`}
                >
                  {l.label}
                </a>
              );
            })}
          </nav>
          <button
            aria-label={open ? site.nav.closeMenuLabel : site.nav.openMenuLabel}
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-10 w-10 items-center justify-center text-[color:var(--accent)] md:hidden"
          >
            {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </header>

      {/* Full-screen phone menu, same as the main site's. */}
      <div
        className={`fixed inset-0 z-40 transition-all duration-500 md:hidden ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="absolute inset-0 bg-[color:var(--ink)]/95 backdrop-blur-2xl" />
        <div className="container-x relative flex h-full flex-col justify-center pt-20">
          <div className="eyebrow mb-10">{site.nav.mobileMenu.eyebrow}</div>
          <nav className="flex flex-col">
            {deck.nav.map((l, i) => {
              const active = current === l.href.replace("#", "");
              return (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "location" : undefined}
                  className="group hairline-b block py-4"
                  style={{
                    transitionDelay: open ? `${i * 50}ms` : "0ms",
                    opacity: open ? 1 : 0,
                    transform: open ? "translateY(0)" : "translateY(20px)",
                    transition: "opacity 0.6s ease, transform 0.6s ease",
                  }}
                >
                  <div className="flex items-baseline justify-between gap-6">
                    <span
                      className={`flex items-center gap-4 font-display text-[clamp(32px,6vw,72px)] font-bold leading-none tracking-tight ${
                        active ? "text-[color:var(--accent)]" : "text-[color:var(--paper)]"
                      }`}
                    >
                      {active ? (
                        <span
                          aria-hidden
                          className="h-6 w-1.5 rounded-full bg-[color:var(--accent)]"
                        />
                      ) : null}
                      {l.label}
                    </span>
                    <span className="eyebrow opacity-50 transition group-hover:opacity-100">
                      0{i + 1}
                    </span>
                  </div>
                </a>
              );
            })}
          </nav>
          <div className="eyebrow mt-12 flex flex-wrap items-center justify-between gap-6">
            <span>
              {copyrightBefore}
              {new Date().getFullYear()}
              {copyrightAfter || null}
            </span>
            <span>{deck.hero.eyebrow}</span>
          </div>
        </div>
      </div>
    </>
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
      {/* Room for the fixed header. */}
      <div className="h-[72px] shrink-0" />
      <section className="container-x flex flex-1 flex-col items-center justify-center py-10 text-center">
        <div className={eyebrow}>{h.eyebrow}</div>
        <div className="mt-8 grid w-full items-center gap-6 md:grid-cols-[1fr_auto_1fr] md:gap-10">
          <h1 className="hero-heading md:text-right">
            {h.title}
            <span className="sr-only"> {h.titleLine2}</span>
          </h1>
          <HeroVideo className="mx-auto aspect-[930/1250] h-[42svh] rounded-full object-cover md:h-[48svh]" />
          <div aria-hidden className="hero-heading text-[color:var(--accent)] md:text-left">
            {h.titleLine2}
          </div>
        </div>
        <p className="mt-8 max-w-md text-sm leading-relaxed md:text-base">{h.body}</p>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ demos */

// Pressure color scale: the deck's gradient bar with its two labels, set in
// the page's own type so it lines up with the captions.
function Legend({ demo }: { demo: Demo }) {
  if (!("legend" in demo) || !demo.legend) return null;
  const l = demo.legend;
  return (
    <div className="flex items-center gap-3 px-[6%] text-[11px] md:text-xs">
      <span className="shrink-0">{l.low}</span>
      <img src={l.image} alt="" className="h-2 min-w-0 flex-1 object-fill" />
      <span className="shrink-0">{l.high}</span>
    </div>
  );
}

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
      <div className="relative grid grid-cols-2 overflow-hidden">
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
      {/* Under the videos: captions on the left half (weights) or across both
          halves, and the pressure legend from the deck under the sensor half. */}
      {weights ? (
        <div className="mt-3 grid grid-cols-2 items-center text-xs md:text-sm">
          <div className="grid grid-cols-3 text-center">
            {caps.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
          <Legend demo={demo} />
        </div>
      ) : (
        <>
          {caps.length > 0 && (
            <div
              className={`mt-3 grid text-xs md:text-sm ${caps.length === 2 ? "grid-cols-2" : ""}`}
            >
              {caps.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
          )}
          {"legend" in demo && demo.legend ? (
            <div className="mt-3 grid grid-cols-2">
              <span />
              <Legend demo={demo} />
            </div>
          ) : null}
        </>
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
        <h2 className="section-heading mt-4">
          <AccentTitle
            title={demo.title}
            accent={"titleAccent" in demo ? demo.titleAccent : undefined}
          />
        </h2>
        <p className="mt-3 text-sm leading-relaxed md:text-base">{demo.body}</p>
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
                  className={`flex items-center gap-5 rounded-none px-4 py-4 text-left transition-colors ${active ? "bg-[color:var(--ink)]/10" : "hover:bg-[color:var(--ink)]/5"}`}
                >
                  <span
                    className={`w-6 font-display text-sm font-semibold ${active ? "text-[color:var(--accent)]" : "text-[color:var(--ink)]/45"}`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`flex-1 font-display text-base capitalize tracking-tight ${active ? "font-bold" : ""}`}
                  >
                    {d.label.toLowerCase()}
                  </span>
                  {active && <Play size={14} className="fill-current" />}
                </button>
              );
            })}
          </div>
          {"stat" in demo && demo.stat && <div className="stat-num mt-8 px-4">{demo.stat}</div>}
        </div>

        <div className="md:hidden">
          {"stat" in demo && demo.stat && <div className="stat-num mb-4">{demo.stat}</div>}
          <div className="flex items-center gap-4 bg-[color:var(--ink)]/10 px-4 py-4">
            <span className="font-display text-sm font-semibold text-[color:var(--accent)]">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="flex-1 font-display text-base font-bold capitalize">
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

const kitGroupIds = deck.kits.groups.map((_, i) => `kit-group-${i}`);

// Side menu for the kit groups: arrows and a red bar on the group you're in,
// so it reads as something to click.
function KitNav({ current }: { current: string | null }) {
  const groups = deck.kits.groups;
  const isActive = (i: number) => current === `kit-group-${i}` || (current === null && i === 0);

  return (
    <nav className="hidden md:col-span-3 md:block">
      <ul className="sticky top-28 space-y-1 border-l-2 border-[color:var(--line)]">
        {groups.map((g, i) => (
          <li key={g.name}>
            <a
              href={`#kit-group-${i}`}
              className={`-ml-[2px] flex items-center justify-between gap-2 border-l-2 py-3 pr-3 pl-4 font-display text-base font-semibold transition hover:bg-[color:var(--ink-2)] hover:text-[color:var(--accent)] ${
                isActive(i)
                  ? "border-[color:var(--accent)] bg-[color:var(--ink-2)] text-[color:var(--accent)]"
                  : "border-transparent text-[color:var(--paper)]"
              }`}
            >
              {g.name}
              <ChevronRight size={16} aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const kitList = deck.kits.groups.flatMap((g) =>
  "options" in g && g.options ? g.options.map((o) => ({ ...o, group: g.name })) : [],
);
const customGroup = deck.kits.groups.find((g) => "custom" in g && g.custom);
const custom = customGroup && "custom" in customGroup ? customGroup.custom : null;

function CustomBanner({ dark: isDark = false }: { dark?: boolean }) {
  if (!custom || !customGroup) return null;
  return (
    <article
      className={`mt-6 grid items-center gap-6 border border-transparent p-6 transition hover:border-[color:var(--accent)] md:grid-cols-[160px_1fr_auto] md:gap-10 md:p-8 ${
        isDark ? dark : "bg-[color:var(--ink-2)] text-[color:var(--paper)]"
      }`}
    >
      <div className="flex h-36 items-center justify-center bg-[color:var(--ink-2)]">
        <img
          src={custom.image}
          alt={custom.alt}
          loading="lazy"
          className="h-[85%] object-contain"
        />
      </div>
      <div>
        <div className={eyebrow}>{customGroup.name}</div>
        <p className="mt-2 font-display text-lg font-bold">{custom.intro[0]}</p>
        <p className="mt-1 text-sm leading-relaxed opacity-80">{custom.intro[1]}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {custom.features.map((f) => (
            <span
              key={f}
              className="rounded-full border border-current/20 px-3 py-1 text-xs font-semibold"
            >
              {f}
            </span>
          ))}
        </div>
      </div>
      <div className="md:text-right">
        <div className="font-display text-lg font-bold">{custom.price}</div>
        <p className="mt-1 text-xs opacity-70">{custom.cta}</p>
        <div className="mt-3">
          <Button href={custom.link} label={custom.linkLabel} />
        </div>
      </div>
    </article>
  );
}

// TEMP: "Alternative layout 2" under the real kits section, for the team to
// compare: one card per kit with the price on the button, custom kit as a
// dark banner. Delete with `kitsPreview2` in content once one is picked.
function KitsPreview2() {
  return (
    <section id="kits-preview-2" className="bg-[color:var(--ink)] py-16 md:py-24">
      <div className="container-x md:max-w-[1280px]">
        <div className="mb-10 inline-block rounded-full border border-dashed border-[color:var(--accent)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--accent)]">
          {robotics.kitsPreview2.label}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kitList.map((o, i) => (
            <article
              key={o.name}
              className="flex flex-col border border-[color:var(--line)] p-6 text-[color:var(--paper)] transition hover:border-[color:var(--accent)] hover:shadow-[0_0_0_1px_var(--accent)]"
            >
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--accent)]">
                {o.group}
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <h4 className="font-display text-base font-bold">{o.name}</h4>
              </div>
              <div className="-mx-6 mt-5 aspect-[4/3] overflow-hidden bg-[color:var(--ink-2)]">
                <img
                  src={o.image}
                  alt={o.alt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-5 text-xs font-semibold opacity-70">{deck.kits.boxLabel}</div>
              <ul className="mt-2 flex-1 space-y-2 text-sm">
                {o.box.map((b) => (
                  <li key={b} className="flex gap-2">
                    <Check
                      size={16}
                      className="mt-0.5 shrink-0 text-[color:var(--accent)]"
                      aria-hidden
                    />
                    {b}
                  </li>
                ))}
              </ul>
              <a
                href={o.link}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[color:var(--accent)] px-5 py-3 text-sm font-semibold text-[color:var(--ink)] hover:opacity-90"
              >
                {o.linkLabel}
                <span className="opacity-60">·</span>
                <span className="font-bold">{o.price}</span>
                <ArrowUpRight size={15} aria-hidden />
              </a>
            </article>
          ))}
        </div>
        <CustomBanner dark />
      </div>
    </section>
  );
}

type KitGroup = (typeof deck.kits.groups)[number];

function OrigOptions({ v, g }: { v: string; g: KitGroup }) {
  if (!("options" in g) || !g.options) return null;
  const opts = g.options;
  const boxLabel = deck.kits.boxLabel;

  // Wide: one kit per row, photo on the left, details on the right.
  if (v === "wide")
    return (
      <div className="mt-6 space-y-5">
        {opts.map((o) => (
          <article
            key={o.name}
            className="grid bg-[color:var(--ink-2)] sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
          >
            <div className="flex aspect-[4/3] items-center justify-center sm:aspect-auto sm:min-h-[260px]">
              <img
                src={o.image}
                alt={o.alt}
                loading="lazy"
                className="max-h-[70%] max-w-[70%] object-contain shadow-[0_10px_30px_-14px_rgba(43,43,43,0.35)]"
              />
            </div>
            <div className="flex flex-col justify-center p-6 md:p-8">
              <div className="flex items-baseline justify-between gap-4">
                <h4 className="font-display text-xl font-bold text-[color:var(--paper)]">
                  {o.name}
                </h4>
                <span className="font-display text-xl font-bold text-[color:var(--paper)]">
                  {o.price}
                </span>
              </div>
              <div className="mt-4 text-sm font-semibold text-[color:var(--paper)]">{boxLabel}</div>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[color:var(--paper)]">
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
    );

  // Photo: the photo fills the card and the details sit over its bottom edge.
  return (
    <div className="mt-6 grid gap-5 sm:grid-cols-2">
      {opts.map((o) => (
        <article
          key={o.name}
          className="group flex flex-col border border-[color:var(--line)] transition hover:border-[color:var(--accent)]"
        >
          <div className="relative aspect-square overflow-hidden bg-[color:var(--ink-2)]">
            <img
              src={o.image}
              alt={o.alt}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-baseline justify-between gap-4 bg-gradient-to-t from-[color:var(--paper)]/85 to-transparent px-5 pb-4 pt-12 text-[color:var(--ink)]">
              <h4 className="font-display text-lg font-bold">{o.name}</h4>
              <span className="font-display text-lg font-bold">{o.price}</span>
            </div>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <div className="text-sm font-semibold text-[color:var(--paper)]">{boxLabel}</div>
            <ul className="mt-2 flex-1 list-disc space-y-1 pl-5 text-sm text-[color:var(--paper)]">
              {o.box.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <div className="mt-5">
              <Button href={o.link} label={o.linkLabel} />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

// The kit groups (name, kit cards, custom kit card). `layout` picks the card
// style: "photo" (photo fills the card, used on the page), "orig" (photo on a
// gray tile) or "wide" (photo left, details right). The last two are only
// shown in the temporary review sections below.
function KitGroups({ layout, withIds = false }: { layout: string; withIds?: boolean }) {
  const k = deck.kits;
  return (
    <>
      {k.groups.map((g, gi) => (
        <div key={g.name} id={withIds ? `kit-group-${gi}` : undefined} className="scroll-mt-28">
          <h3 className="font-display text-[clamp(22px,2.35vw,32px)] font-bold leading-none tracking-tight text-[color:var(--paper)]">
            {g.name}
          </h3>
          {layout !== "orig" && "options" in g && g.options ? (
            <OrigOptions v={layout} g={g} />
          ) : null}
          {layout === "orig" && "options" in g && g.options && (
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {g.options.map((o) => (
                <article
                  key={o.name}
                  className="flex flex-col overflow-hidden bg-[color:var(--ink-2)]"
                >
                  <div className="flex aspect-[4/3] items-center justify-center">
                    <img
                      src={o.image}
                      alt={o.alt}
                      loading="lazy"
                      className="max-h-[58%] max-w-[58%] object-contain shadow-[0_10px_30px_-14px_rgba(43,43,43,0.35)]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col px-6 pt-5 pb-6">
                    <div className="flex items-baseline justify-between gap-4">
                      <h4 className="font-display text-base font-bold text-[color:var(--paper)]">
                        {o.name}
                      </h4>
                      <div className="font-display text-base font-bold text-[color:var(--paper)]">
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
            <article className="mt-6 grid overflow-hidden bg-[color:var(--ink-2)] sm:grid-cols-2">
              <div className="relative aspect-[4/3] sm:aspect-auto">
                <img
                  src={g.custom.image}
                  alt={g.custom.alt}
                  loading="lazy"
                  className="absolute inset-[22%] h-[56%] w-[56%] object-contain"
                />
              </div>
              <div className="px-6 py-8 text-[color:var(--paper)]">
                {g.custom.intro.map((p) => (
                  <p
                    key={p}
                    className="mt-2 first:mt-0 first:font-display first:text-base first:font-bold"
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
                <div className="mt-2 font-display text-base font-bold">{g.custom.price}</div>
                <div className="mt-6">
                  <Button href={g.custom.link} label={g.custom.linkLabel} solid={false} />
                </div>
              </div>
            </article>
          )}
        </div>
      ))}
    </>
  );
}

// TEMP: ?cards=lux|tabs|cols to try kit cards modeled on the reference sites.
function useRefCards() {
  const [v, setV] = useState<string | null>(null);
  useEffect(() => {
    setV(new URLSearchParams(window.location.search).get("cards"));
  }, []);
  return v;
}
const cutout = (src: string) => src.replace(/\.jpg$/, "-cutout.png");

function RefCards({ v }: { v: string }) {
  const [tab, setTab] = useState(0);
  const groups = deck.kits.groups;

  // Like Luxonis: every kit in one row of store tiles, custom kit as a big banner.
  if (v === "lux")
    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kitList.map((o) => (
            <a
              key={o.name}
              href={o.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col"
            >
              <div className="relative aspect-square bg-[color:var(--ink-2)] transition group-hover:bg-[#eeeeee]">
                <span className="absolute left-3 top-3 rounded-full bg-[color:var(--paper)] px-2.5 py-1 text-[10px] font-semibold text-[color:var(--ink)]">
                  {o.group}
                </span>
                <img
                  src={cutout(o.image)}
                  alt={o.alt}
                  loading="lazy"
                  className="absolute inset-[14%] h-[72%] w-[72%] object-contain transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="mt-3 font-display text-base font-bold text-[color:var(--paper)]">
                {o.name}
              </div>
              <div className="text-sm text-[color:var(--paper)]/70">{o.price}</div>
              <ul className="mt-2 space-y-0.5 text-xs text-[color:var(--paper)]">
                {o.box.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--accent)] group-hover:underline">
                {o.linkLabel} <ArrowUpRight size={14} />
              </span>
            </a>
          ))}
        </div>
        {custom && customGroup ? (
          <a
            href={custom.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-8 flex items-center justify-between gap-6 bg-[color:var(--paper)] px-8 py-8 text-[color:var(--ink)]"
          >
            <div>
              <div className="font-display text-[clamp(24px,3vw,40px)] font-bold uppercase leading-none tracking-tight">
                {customGroup.name}
              </div>
              <p className="mt-3 max-w-xl text-sm opacity-80">{custom.intro.join(" ")}</p>
            </div>
            <div className="shrink-0 text-right">
              <div className="font-display text-base font-bold">{custom.price}</div>
              <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-[color:var(--accent)] px-5 py-2.5 text-sm font-semibold">
                {custom.linkLabel} <ArrowUpRight size={14} />
              </span>
            </div>
          </a>
        ) : null}
      </>
    );

  // Like Contactile: tabs for the three groups, one white panel per group.
  if (v === "tabs") {
    const g = groups[tab];
    return (
      <div className={`${dark} p-6 md:p-10`}>
        <div className="flex flex-wrap gap-3">
          {groups.map((gr, i) => (
            <button
              key={gr.name}
              type="button"
              onClick={() => setTab(i)}
              className={`border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                i === tab
                  ? "border-[color:var(--accent)] bg-[color:var(--accent)] text-[color:var(--ink)]"
                  : "border-[color:var(--accent)] text-[color:var(--accent)] hover:bg-[color:var(--accent)]/10"
              }`}
            >
              {gr.name}
            </button>
          ))}
        </div>
        <div className="mt-6 grid gap-6 bg-[color:var(--ink)] p-6 text-[color:var(--paper)] md:grid-cols-2 md:p-8">
          {"options" in g && g.options
            ? g.options.map((o) => (
                <div key={o.name} className="flex flex-col">
                  <div className="flex aspect-[16/10] items-center justify-center bg-[color:var(--ink-2)]">
                    <img src={cutout(o.image)} alt={o.alt} className="h-[75%] object-contain" />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-3">
                    <h4 className="font-display text-lg font-bold">{o.name}</h4>
                    <span className="font-display text-lg font-bold">{o.price}</span>
                  </div>
                  <div className="mt-3 text-sm font-semibold">{deck.kits.boxLabel}</div>
                  <ul className="mt-2 flex-1 list-disc space-y-1 pl-5 text-sm">
                    {o.box.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                  <a
                    href={o.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--accent)] hover:underline"
                  >
                    {o.linkLabel} <ArrowUpRight size={14} />
                  </a>
                </div>
              ))
            : null}
          {"custom" in g && g.custom ? (
            <>
              <div>
                <p className="font-display text-lg font-bold">{g.custom.intro[0]}</p>
                <p className="mt-2 text-sm">{g.custom.intro[1]}</p>
                <div className="mt-4 text-sm font-semibold">{g.custom.featuresLabel}</div>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                  {g.custom.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-[color:var(--ink-2)] p-6">
                <img
                  src={g.custom.image}
                  alt={g.custom.alt}
                  className="mx-auto h-40 object-contain"
                />
                <p className="mt-4 text-sm">{g.custom.cta}</p>
                <div className="mt-1 font-display text-base font-bold">{g.custom.price}</div>
                <a
                  href={g.custom.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--accent)] hover:underline"
                >
                  {g.custom.linkLabel} <ArrowUpRight size={14} />
                </a>
              </div>
            </>
          ) : null}
        </div>
      </div>
    );
  }

  // Like Haptica: columns split by thin lines, product on white, a text link.
  return (
    <div className="grid border-y border-[color:var(--line)] sm:grid-cols-2 lg:grid-cols-5 lg:divide-x lg:divide-[color:var(--line)]">
      {kitList.map((o) => (
        <div key={o.name} className="flex flex-col px-5 py-8">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--accent)]">
            {o.group}
          </div>
          <div className="mt-6 flex h-36 items-center justify-center">
            <img
              src={cutout(o.image)}
              alt={o.alt}
              loading="lazy"
              className="h-full object-contain"
            />
          </div>
          <h4 className="mt-6 font-display text-base font-bold text-[color:var(--paper)]">
            {o.name}
          </h4>
          <ul className="mt-2 flex-1 space-y-1 text-xs text-[color:var(--paper)]">
            {o.box.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <div className="mt-5 flex items-center justify-between">
            <span className="font-display text-base font-bold text-[color:var(--paper)]">
              {o.price}
            </span>
            <a
              href={o.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[color:var(--accent)] hover:underline"
            >
              {o.linkLabel} <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      ))}
      {custom && customGroup ? (
        <div className="flex flex-col px-5 py-8">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--accent)]">
            {customGroup.name}
          </div>
          <div className="mt-6 flex h-36 items-center justify-center">
            <img
              src={custom.image}
              alt={custom.alt}
              loading="lazy"
              className="h-full object-contain"
            />
          </div>
          <h4 className="mt-6 font-display text-base font-bold text-[color:var(--paper)]">
            {custom.intro[0]}
          </h4>
          <ul className="mt-2 flex-1 space-y-1 text-xs text-[color:var(--paper)]">
            {custom.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <div className="mt-5 flex items-center justify-between gap-2">
            <span className="font-display text-sm font-bold text-[color:var(--paper)]">
              {custom.price}
            </span>
            <a
              href={custom.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[color:var(--accent)] hover:underline"
            >
              {custom.linkLabel} <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Kits() {
  const k = deck.kits;
  const currentGroup = useCurrentSection(kitGroupIds);
  const refCards = useRefCards();
  return (
    <section id="kits" className="bg-[color:var(--ink)] py-20 md:py-28">
      <div className={`container-x ${refCards ? "md:max-w-[1280px]" : ""}`}>
        <div className={eyebrow}>{k.eyebrow}</div>
        <h2 className="section-heading mt-4 text-[color:var(--paper)]">
          <AccentTitle title={k.title} accent={k.titleAccent} />
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[color:var(--paper)] md:text-base">
          {k.body}
        </p>

        {refCards ? (
          <div className="mt-10">
            <RefCards v={refCards} />
          </div>
        ) : (
          <div className="mt-14 md:grid md:grid-cols-12 md:gap-10">
            <KitNav current={currentGroup} />

            <div className="space-y-16 md:col-span-9">
              <KitGroups layout="photo" withIds />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// TEMP: review copies of the main kits section in other card styles.
function KitsReview({ id, label, layout }: { id: string; label: string; layout: string }) {
  return (
    <section id={id} className="bg-[color:var(--ink)] py-16 md:py-24">
      <div className="container-x">
        <div className="mb-10 inline-block rounded-full border border-dashed border-[color:var(--accent)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--accent)]">
          {label}
        </div>
        <div className="space-y-16 md:ml-[25%]">
          <KitGroups layout={layout} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ team, contact */

// Same look as the Core team section on the About page (src/components/about/
// About.tsx): label and heading on the left, round headshots on the right.
// TEMP: a second kits layout under the real one, so the team can compare the
// two on the preview. Three columns (one per kit group) with cut-out photos on
// gray, then each kit as a row: name and price, what's in the box, button.
// Delete this and `kitsPreview` in content/robotics.json once one is picked.
function KitsPreview() {
  const k = deck.kits;
  const p = robotics.kitsPreview;
  const Row = ({
    name,
    price,
    items,
    href,
    label,
  }: {
    name: string;
    price: string;
    items: string[];
    href: string;
    label: string;
  }) => (
    <div className="border-t border-[color:var(--line)] py-6">
      <div className="flex items-baseline justify-between gap-4">
        <h4 className="font-display text-base font-bold text-[color:var(--paper)] md:text-lg">
          {name}
        </h4>
        <div className="font-display text-base font-bold text-[color:var(--accent)] md:text-lg">
          {price}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-4">
        <ul className="min-w-0 flex-1 space-y-1.5 text-sm text-[color:var(--paper)]">
          {items.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        <div className="shrink-0">
          <Button href={href} label={label} />
        </div>
      </div>
    </div>
  );

  return (
    <section id="kits-preview" className="bg-[color:var(--ink)] py-16 md:py-24">
      <div className="container-x md:max-w-[1280px]">
        <div className="mb-10 inline-block rounded-full border border-dashed md:ml-6 border-[color:var(--accent)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[color:var(--accent)]">
          {p.label}
        </div>
        <div className="grid gap-12 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[color:var(--line)]">
          {k.groups.map((g, gi) => (
            <div key={g.name} className="min-w-0 md:px-6">
              <div className="flex aspect-[3/2] items-center justify-center gap-4 bg-[color:var(--ink-2)] px-6">
                {(p.images[gi] ?? []).map((im) => (
                  <img
                    key={im.src}
                    src={im.src}
                    alt={im.alt}
                    loading="lazy"
                    className="max-h-[85%] min-w-0 flex-1 object-contain"
                  />
                ))}
              </div>
              <h3 className="mt-8 font-display text-2xl font-bold leading-tight tracking-tight text-[color:var(--paper)]">
                {g.name}
              </h3>
              {"options" in g && g.options ? (
                <div className="mt-6">
                  {g.options.map((o) => (
                    <Row
                      key={o.name}
                      name={o.name}
                      price={o.price}
                      items={o.box}
                      href={o.link}
                      label={o.linkLabel}
                    />
                  ))}
                </div>
              ) : null}
              {"custom" in g && g.custom ? (
                <div className="mt-6">
                  <p className="pb-6 text-sm leading-relaxed text-[color:var(--paper)]/60">
                    {g.custom.intro.join(" ")} {g.custom.cta}
                  </p>
                  <Row
                    name={g.custom.featuresLabel}
                    price={g.custom.price}
                    items={g.custom.features}
                    href={g.custom.link}
                    label={g.custom.linkLabel}
                  />
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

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

        <ContactForm copy={robotics.contactForm} />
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
      <Header />
      <div id="top">
        <HeroBlock />
      </div>
      <div id="demos-stage" className={`${dark} flex min-h-[100svh] flex-col`}>
        <Demos />
      </div>
      <Kits />
      <KitsPreview />
      <KitsPreview2 />
      <KitsReview id="kits-preview-3" label={robotics.kitsPreview3.label} layout="orig" />
      <KitsReview id="kits-preview-4" label={robotics.kitsPreview4.label} layout="wide" />
      <Team />
      <Contact />
    </>
  );
}
