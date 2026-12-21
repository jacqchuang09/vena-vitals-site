import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { ContactForm } from "@/components/shared/ContactForm";

// All words, images, prices and Stripe links on this page live here:
import robotics from "@content/robotics.json";
// Team photos, names and roles are reused from the About page, so there is one
// copy to keep up to date. content/robotics.json lists which people to show.
import about from "@content/about.json";

// HIDDEN PAGE. /robotics is unlisted: nothing on the site links to it, it is
// not in a sitemap, and the route sets "noindex". It is prerendered through
// `prerender.pages` in vite.config.ts. Don't link to it until launch (see the
// launch checklist in the plan doc).

const { hero, specs, demos, kits, team, about: aboutBlock, contact } = robotics;

const EDIT = "[EDIT NEEDED]";

/**
 * Renders content text. Any string that starts with "[EDIT NEEDED]" shows a
 * blue EDIT NEEDED tag (docs/vibe-code/rules.md) so draft copy can't be
 * mistaken for final copy on the preview. Remove the prefix in the content
 * file once the team confirms the wording.
 */
function Text({ value }: { value: string }) {
  if (!value.startsWith(EDIT)) return <>{value}</>;
  return (
    <>
      <span style={{ color: "#0B63CE", fontWeight: 700 }}>{EDIT}</span>
      {value.slice(EDIT.length)}
    </>
  );
}

const eyebrowClass =
  "mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--accent)]";

function Heading({
  eyebrow,
  title,
  titleAccent,
  intro,
}: {
  eyebrow: string;
  title: string;
  titleAccent: string;
  intro?: string;
}) {
  return (
    <div className="max-w-2xl reveal">
      <div className={eyebrowClass}>{eyebrow}</div>
      <h2 className="section-heading text-[color:var(--paper)]">
        {title}
        <span className="text-[color:var(--accent)]">{titleAccent}</span>
      </h2>
      {intro && (
        <p className="mt-6 leading-relaxed text-[color:var(--paper)]">
          <Text value={intro} />
        </p>
      )}
    </div>
  );
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return reduced;
}

// The hero video bleeds off the right edge and up under the menu bar, so the
// sensor reads as part of the page rather than a framed photo. On phones it
// sits full width under the headline.
function Hero() {
  const reduced = usePrefersReducedMotion();
  return (
    <section className="relative overflow-hidden bg-[color:var(--ink)] hairline-b">
      <div className="container-x relative z-10 flex min-h-[auto] items-center pt-32 pb-12 md:min-h-[86vh] md:py-32">
        <div className="max-w-[520px] reveal md:max-w-[46%]">
          <div className={eyebrowClass}>{hero.eyebrow}</div>
          <h1 className="hero-heading text-[color:var(--paper)]">
            {hero.title}
            <span className="text-[color:var(--accent)]">{hero.titleAccent}</span>
          </h1>
          <p className="mt-8 max-w-[440px] text-lg leading-relaxed text-[color:var(--paper)]">
            <Text value={hero.body} />
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href={hero.primaryCta.href}
              className="bg-[color:var(--accent)] px-6 py-4 text-xs font-semibold text-[color:var(--ink)] transition-colors hover:bg-[color:var(--paper)]"
            >
              {hero.primaryCta.label}
            </a>
            <a
              href={hero.secondaryCta.href}
              className="border border-[color:var(--line)] px-6 py-4 text-xs font-semibold text-[color:var(--paper)] transition-colors hover:border-[color:var(--accent)]"
            >
              {hero.secondaryCta.label}
            </a>
          </div>
        </div>
      </div>
      <video
        className="aspect-[4/5] w-full object-cover md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:h-full md:w-[44%]"
        src={hero.media.src}
        poster={hero.media.poster}
        autoPlay={!reduced}
        muted
        loop
        playsInline
        aria-label={hero.media.alt}
      />
    </section>
  );
}

// A quiet spec line under the hero: the four facts people ask first.
function Specs() {
  return (
    <section className="bg-[color:var(--ink)] hairline-b" aria-label={specs.label}>
      <div className="container-x grid grid-cols-2 md:grid-cols-4">
        {specs.items.map((s, i) => (
          <div
            key={s.title}
            className={`py-8 pr-6 md:py-10 ${i > 0 ? "md:border-l md:border-[color:var(--line)] md:pl-8" : ""} ${i % 2 === 1 ? "border-l border-[color:var(--line)] pl-6 md:pl-8" : ""} ${i > 1 ? "border-t border-[color:var(--line)] md:border-t-0" : ""}`}
          >
            <div className="font-display text-lg font-semibold tracking-tight text-[color:var(--paper)] md:text-xl">
              {s.title}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[color:var(--mute)]">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

// The main attraction. Each demo is split into two synced videos: the touch
// (camera) and what the sensor reads (the live app view), shown side by side.
// The selector bar for the active demo fills over `secondsPerSlide`, then the
// next demo starts. Hover or focus pauses it; reduced motion turns it off.
function Demos() {
  const items = demos.items;
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const touchRef = useRef<HTMLVideoElement>(null);
  const signalRef = useRef<HTMLVideoElement>(null);
  const demo = items[index];
  const running = playing && !reduced;

  // Play or pause both videos together.
  useEffect(() => {
    for (const v of [touchRef.current, signalRef.current]) {
      if (!v) continue;
      if (running) v.play().catch(() => {});
      else v.pause();
    }
  }, [running, index]);

  // Keep the reading in step with the camera.
  const sync = () => {
    const t = touchRef.current;
    const s = signalRef.current;
    if (t && s && Math.abs(t.currentTime - s.currentTime) > 0.15) s.currentTime = t.currentTime;
  };

  return (
    <section id="demos" className="scroll-mt-24 bg-[color:var(--ink-2)] py-20 md:py-28 hairline-b">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Heading
            eyebrow={demos.eyebrow}
            title={demos.title}
            titleAccent={demos.titleAccent}
            intro={demos.intro}
          />
          {!reduced && (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? demos.pauseLabel : demos.playLabel}
              className="flex h-10 w-10 items-center justify-center border border-[color:var(--line)] text-[color:var(--paper)] hover:border-[color:var(--accent)]"
            >
              {playing ? <Pause size={16} /> : <Play size={16} />}
            </button>
          )}
        </div>

        <div
          className="mt-12"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          aria-roledescription="carousel"
        >
          <div className="grid grid-cols-2">
            <figure className="m-0">
              <video
                key={`touch-${index}`}
                ref={touchRef}
                className="aspect-[4/3] w-full object-cover"
                src={demo.touch.src}
                poster={demo.touch.poster}
                muted
                loop
                playsInline
                autoPlay={running}
                onTimeUpdate={sync}
                aria-label={demo.touch.alt}
              />
              <figcaption className="mt-3 text-xs text-[color:var(--mute)]">
                {demos.touchCaption}
              </figcaption>
            </figure>
            <figure className="m-0">
              <video
                key={`signal-${index}`}
                ref={signalRef}
                className="aspect-[4/3] w-full object-cover"
                src={demo.signal.src}
                poster={demo.signal.poster}
                muted
                loop
                playsInline
                autoPlay={running}
                aria-label={demo.signal.alt}
              />
              <figcaption className="mt-3 pl-4 text-xs text-[color:var(--mute)] md:pl-0">
                {demos.signalCaption}
              </figcaption>
            </figure>
          </div>

          <div
            className="mt-10 grid gap-x-6 md:grid-cols-5"
            role="tablist"
            aria-label={demos.title + demos.titleAccent}
          >
            {items.map((d, i) => {
              const active = i === index;
              return (
                <button
                  key={d.label}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setIndex(i)}
                  className="group block w-full pb-4 text-left md:pb-0"
                >
                  <span className="relative block h-[2px] w-full overflow-hidden bg-[color:var(--line)]">
                    {active && (
                      <span
                        key={`bar-${index}`}
                        className="absolute inset-0 origin-left bg-[color:var(--accent)]"
                        style={
                          running
                            ? {
                                animation: `robotics-progress ${demos.secondsPerSlide}s linear forwards`,
                                animationPlayState: hovered ? "paused" : "running",
                              }
                            : undefined
                        }
                        onAnimationEnd={() => setIndex((x) => (x + 1) % items.length)}
                      />
                    )}
                  </span>
                  <span
                    className={`mt-4 block font-display text-sm font-semibold tracking-tight transition-colors ${active ? "text-[color:var(--paper)]" : "text-[color:var(--mute)] group-hover:text-[color:var(--paper)]"}`}
                  >
                    {d.label}
                  </span>
                  {active && (
                    <span className="mt-2 block text-sm leading-relaxed text-[color:var(--paper)] md:hidden">
                      {d.body}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-8 hidden max-w-2xl md:block" aria-live="polite">
            <h3 className="font-display text-2xl tracking-tight text-[color:var(--paper)]">
              {demo.title}
            </h3>
            <p className="mt-3 leading-relaxed text-[color:var(--paper)]">
              <Text value={demo.body} />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function BuyButton({ href, label }: { href: string | null; label: string }) {
  if (!href) {
    return (
      <span
        aria-disabled="true"
        className="inline-flex shrink-0 cursor-not-allowed border border-[color:var(--line)] px-4 py-3 text-xs font-semibold text-[color:var(--mute)]"
      >
        {kits.unavailableLabel}
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex shrink-0 bg-[color:var(--accent)] px-4 py-3 text-xs font-semibold text-[color:var(--ink)] transition-colors hover:bg-[color:var(--paper)]"
    >
      {label}
    </a>
  );
}

// Three kit families, like the development kit PDF. Product photos are
// cut out (transparent PNGs) so they sit straight on the card. Buy buttons
// open each kit's Stripe Payment Link in a new tab; an option with no
// `buyUrl` yet shows a disabled button instead of a dead link.
function Kits() {
  return (
    <section id="kits" className="scroll-mt-24 bg-[color:var(--ink)] py-20 md:py-28 hairline-b">
      <div className="container-x">
        <Heading
          eyebrow={kits.eyebrow}
          title={kits.title}
          titleAccent={kits.titleAccent}
          intro={kits.intro}
        />
        <div className="mt-14 grid gap-px bg-[color:var(--line)] lg:grid-cols-3">
          {kits.groups.map((g) => (
            <article
              key={g.name}
              className="flex flex-col bg-[color:var(--ink)] reveal lg:px-8 lg:first:pl-0 lg:last:pr-0"
            >
              <div className="flex h-56 items-end justify-center gap-8 bg-[color:var(--ink-2)] px-6 pt-8">
                {g.images.map((img) => (
                  <img
                    key={img.src}
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    className="max-h-[85%] w-auto max-w-[45%] object-contain"
                    style={
                      g.images.length === 1 ? { maxWidth: "70%", maxHeight: "95%" } : undefined
                    }
                  />
                ))}
              </div>
              <div className="flex flex-1 flex-col py-8">
                <h3 className="font-display text-xl tracking-tight text-[color:var(--paper)]">
                  {g.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[color:var(--mute)]">
                  <Text value={g.description} />
                </p>
                <div className="mt-6 flex-1 divide-y divide-[color:var(--line)] border-t border-[color:var(--line)]">
                  {g.options.map((o) => (
                    <div key={o.name} className="py-5">
                      <div className="flex items-baseline justify-between gap-4">
                        <div className="font-display text-base font-semibold text-[color:var(--paper)]">
                          {o.name}
                        </div>
                        <div className="font-display text-base font-semibold text-[color:var(--accent)]">
                          {o.price}
                        </div>
                      </div>
                      <div className="mt-3 flex items-end justify-between gap-4">
                        <ul className="space-y-1 text-sm leading-relaxed text-[color:var(--paper)]">
                          {o.includes.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                        <BuyButton
                          href={o.buyUrl}
                          label={("buyLabel" in o && o.buyLabel) || kits.buyLabel}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-8 text-xs text-[color:var(--mute)]">{kits.footnote}</p>
      </div>
    </section>
  );
}

function Team() {
  const people = team.members
    .map((name) => about.team.members.find((m) => m.name === name))
    .filter((m): m is (typeof about.team.members)[number] => Boolean(m));
  return (
    <section className="bg-[color:var(--ink)] py-20 md:py-28 hairline-b">
      <div className="container-x">
        <Heading
          eyebrow={team.eyebrow}
          title={team.title}
          titleAccent={team.titleAccent}
          intro={team.intro}
        />
        <div className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-4">
          {people.map((m) => (
            <div key={m.name} className="reveal">
              <img
                src={m.image}
                alt={m.alt}
                className="aspect-square w-full object-cover"
                loading="lazy"
              />
              <div className="mt-4 font-display text-base text-[color:var(--paper)]">{m.name}</div>
              <div className="mt-1 text-xs text-[color:var(--mute)]">{m.role}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutAndContact() {
  return (
    <section id="contact" className="scroll-mt-24 bg-[color:var(--ink-2)] py-20 md:py-28">
      <div className="container-x grid gap-12 md:grid-cols-2 md:gap-16">
        <div className="reveal">
          <div className={eyebrowClass}>{aboutBlock.eyebrow}</div>
          <p className="leading-relaxed text-[color:var(--paper)]">
            <Text value={aboutBlock.body} />
          </p>
          <a
            href={aboutBlock.href}
            className="mt-4 inline-block text-sm font-semibold text-[color:var(--accent)] hover:underline"
          >
            {aboutBlock.linkLabel}
          </a>

          <div className="mt-14">
            <Heading
              eyebrow={contact.eyebrow}
              title={contact.title}
              titleAccent={contact.titleAccent}
              intro={contact.body}
            />
            <p className="mt-4 text-sm text-[color:var(--paper)]">
              <Text value={contact.email} />
            </p>
          </div>
        </div>
        <ContactForm className="reveal" />
      </div>
    </section>
  );
}

export function Robotics() {
  return (
    <>
      <Hero />
      <Specs />
      <Demos />
      <Kits />
      <Team />
      <AboutAndContact />
    </>
  );
}
