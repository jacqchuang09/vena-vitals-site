import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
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

const { hero, demos, kits, sensor, team, about: aboutBlock, contact } = robotics;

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

function Heading({
  eyebrow,
  title,
  titleAccent,
  intro,
  center = false,
}: {
  eyebrow: string;
  title: string;
  titleAccent: string;
  intro?: string;
  center?: boolean;
}) {
  return (
    <div className={`reveal ${center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--accent)]">
        {eyebrow}
      </div>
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

function MediaBox({
  media,
  label,
  className = "",
}: {
  media: { type: string; src: string; alt?: string; poster?: string } | null;
  label: string;
  className?: string;
}) {
  if (!media) {
    return (
      <div
        className={`flex items-center justify-center bg-[color:var(--ink-2)] text-center text-sm text-[color:var(--mute)] ${className}`}
      >
        {label}
      </div>
    );
  }
  if (media.type === "video") {
    return (
      <video
        className={`object-cover ${className}`}
        src={media.src}
        poster={media.poster}
        autoPlay
        muted
        loop
        playsInline
        aria-label={media.alt}
      />
    );
  }
  return <img className={`object-cover ${className}`} src={media.src} alt={media.alt ?? ""} />;
}

function Hero() {
  return (
    <section className="relative flex min-h-[80vh] items-center bg-[color:var(--ink)] pt-32 pb-20 hairline-b">
      <div className="container-x">
        <div className="mx-auto max-w-[720px] text-center reveal">
          <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--accent)]">
            {hero.eyebrow}
          </div>
          <h1 className="hero-heading text-[color:var(--paper)]">
            {hero.title}
            <span className="text-[color:var(--accent)]">{hero.titleAccent}</span>
          </h1>
          <p className="mx-auto mt-8 max-w-[600px] leading-relaxed text-[color:var(--paper)]">
            <Text value={hero.body} />
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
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
    </section>
  );
}

// The main attraction. Advances on its own every `secondsPerSlide` seconds,
// pauses on hover/focus and for people who prefer reduced motion, and has
// arrows, dots and a pause button to step through by hand.
function Demos() {
  const items = demos.items;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing || hovered) return;
    const id = window.setTimeout(
      () => setIndex((i) => (i + 1) % items.length),
      demos.secondsPerSlide * 1000,
    );
    return () => window.clearTimeout(id);
  }, [index, playing, hovered, items.length]);

  const go = (step: number) => setIndex((i) => (i + step + items.length) % items.length);
  const demo = items[index];

  return (
    <section id="demos" className="scroll-mt-24 bg-[color:var(--ink-2)] py-20 md:py-28 hairline-b">
      <div className="container-x">
        <Heading
          eyebrow={demos.eyebrow}
          title={demos.title}
          titleAccent={demos.titleAccent}
          intro={demos.intro}
        />

        <div
          className="mt-12 reveal"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          aria-roledescription="carousel"
        >
          <div className="grid overflow-hidden bg-[color:var(--ink)] md:grid-cols-12">
            <MediaBox
              key={index}
              media={demo.media}
              label={`${demo.title}: ${demos.placeholderLabel}`}
              className="aspect-[16/10] w-full md:col-span-8 md:aspect-auto md:min-h-[420px]"
            />
            <div
              className="flex flex-col justify-center p-8 md:col-span-4 md:p-10"
              aria-live="polite"
            >
              <div className="eyebrow">
                {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
              </div>
              <h3 className="mt-4 font-display text-2xl tracking-tight text-[color:var(--paper)] md:text-3xl">
                {demo.title}
              </h3>
              <p className="mt-4 leading-relaxed text-[color:var(--paper)]">
                <Text value={demo.body} />
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-4">
            <div className="flex gap-2">
              {items.map((d, i) => (
                <button
                  key={d.title + i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={d.title}
                  aria-current={i === index}
                  className={`h-1.5 w-8 transition-colors ${i === index ? "bg-[color:var(--accent)]" : "bg-[color:var(--line)] hover:bg-[color:var(--mute)]"}`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? demos.pauseLabel : demos.playLabel}
                className="flex h-10 w-10 items-center justify-center border border-[color:var(--line)] text-[color:var(--paper)] hover:border-[color:var(--accent)]"
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={demos.previousLabel}
                className="flex h-10 w-10 items-center justify-center border border-[color:var(--line)] text-[color:var(--paper)] hover:border-[color:var(--accent)]"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={demos.nextLabel}
                className="flex h-10 w-10 items-center justify-center border border-[color:var(--line)] text-[color:var(--paper)] hover:border-[color:var(--accent)]"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Buy buttons open the kit's Stripe Payment Link in a new tab. A kit with no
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
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {kits.items.map((kit, i) => (
            <article key={kit.name + i} className="flex flex-col bg-[color:var(--ink-2)] reveal">
              <MediaBox
                media={kit.image ? { type: "image", src: kit.image, alt: kit.alt } : null}
                label={kits.placeholderLabel}
                className="aspect-[4/3] w-full"
              />
              <div className="flex flex-1 flex-col p-6 md:p-8">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-xl tracking-tight text-[color:var(--paper)]">
                    {kit.name}
                  </h3>
                  <div className="font-display text-xl font-bold text-[color:var(--paper)]">
                    {kit.price}
                  </div>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[color:var(--paper)]">
                  <Text value={kit.description} />
                </p>
                {kit.buyUrl ? (
                  <a
                    href={kit.buyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex w-fit items-center gap-3 bg-[color:var(--accent)] px-6 py-4 text-xs font-semibold text-[color:var(--ink)] transition-colors hover:bg-[color:var(--paper)]"
                  >
                    {kits.buyLabel} <span aria-hidden>→</span>
                  </a>
                ) : (
                  <span
                    aria-disabled="true"
                    className="mt-6 inline-flex w-fit cursor-not-allowed border border-[color:var(--line)] px-6 py-4 text-xs font-semibold text-[color:var(--mute)]"
                  >
                    {kits.unavailableLabel}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
        <p className="mt-8 text-xs text-[color:var(--mute)]">{kits.footnote}</p>
      </div>
    </section>
  );
}

function Sensor() {
  return (
    <section className="bg-[color:var(--ink-2)] py-20 md:py-28 hairline-b">
      <div className="container-x">
        <Heading
          eyebrow={sensor.eyebrow}
          title={sensor.title}
          titleAccent={sensor.titleAccent}
          intro={sensor.body}
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {sensor.points.map((p, i) => (
            <div key={p.title} className="bg-[color:var(--ink)] p-6 md:p-8 reveal">
              <div className="eyebrow">{String(i + 1).padStart(2, "0")}</div>
              <h3 className="mt-4 font-display text-lg tracking-tight text-[color:var(--paper)]">
                {p.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[color:var(--paper)]">
                <Text value={p.body} />
              </p>
            </div>
          ))}
        </div>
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
          <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--accent)]">
            {aboutBlock.eyebrow}
          </div>
          <p className="leading-relaxed text-[color:var(--paper)]">
            <Text value={aboutBlock.body} />
          </p>
          <a
            href={aboutBlock.href}
            className="mt-4 inline-block text-sm font-semibold text-[color:var(--accent)] hover:underline"
          >
            {aboutBlock.linkLabel} →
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
      <Demos />
      <Kits />
      <Sensor />
      <Team />
      <AboutAndContact />
    </>
  );
}
