import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Menu, X } from "lucide-react";
import site from "@content/site.json";

type NavItem = {
  label: string;
  href?: string;
  children?: { label: string; description: string; href: string }[];
};

// Clinical Evidence and Solutions were separate nav items, merged into one
// "Clinical Studies" entry. The label itself goes nowhere; only the two
// settings in its dropdown are clickable. STUDIES is a key for that entry, not
// a route. In site.json that entry is the one with `children` and no `href`.
const STUDIES = "studies";

const navItems: NavItem[] = site.nav.items;

const links = navItems.map((item) => ({
  to: item.children ? STUDIES : (item.href ?? "/"),
  label: item.label,
}));

const studyLinks = navItems.flatMap((item) =>
  (item.children ?? []).map((c) => ({ to: c.href, label: c.label, desc: c.description })),
);

// The drawer has no dropdowns, so Clinical Studies and the two settings under
// it are listed flat.
const mobileLinks = site.nav.mobileMenu.items.map((item) => ({ to: item.href, label: item.label }));

// The year is filled in at build time; "{year}" in site.json marks where.
const [copyrightBefore, copyrightAfter] = site.nav.mobileMenu.copyright.split("{year}");

export function Nav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [pastHero, setPastHero] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // Force the Solutions dropdown closed right after picking an item (the cursor
  // often stays over it, and CSS hover alone would keep it open). Reset on
  // mouse-leave so hovering back in reopens it normally.
  const [solutionsClosed, setSolutionsClosed] = useState(false);

  // White over full-bleed dark heroes (the home video), red once the nav
  // passes them. Other pages are light, so the nav is red from the top. About
  // used to be here too, behind its team photo; its hero is white type on
  // white now, so a white nav would be invisible over it.
  const darkHero = pathname === "/";
  const navColor = pastHero ? "text-[color:var(--accent)]" : "text-white";

  // Which nav item is the current page, so it can be marked "you are here".
  // Clinical Studies is both a page and a dropdown, so it stays marked on its
  // own page and on any of the settings beneath it.
  const isActive = (to: string) =>
    to === STUDIES ? pathname.startsWith("/solutions/") : pathname === to;
  // Persistent accent underline under the active item (an active-tab marker).
  const activeUnderline =
    "after:absolute after:-bottom-2 after:left-0 after:h-[2.5px] after:w-full after:rounded-full after:bg-[color:var(--accent)]";

  const goTop = () => {
    setOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  };

  useEffect(() => {
    const onScroll = () => {
      const threshold = darkHero ? window.innerHeight - 90 : -1;
      setPastHero(window.scrollY > threshold);
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [darkHero]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  // The hidden robotics page has its own header (src/components/robotics/
  // Robotics.tsx), so the healthcare menu stays off it.
  if (pathname.startsWith("/robotics")) return null;
  return (
    <>
      {/* White background once the page starts scrolling. Gated on pastHero too:
          over the dark home/About heroes the links are white, so a white bar
          there would hide them — it only appears after the hero, where the links
          have turned accent-red. On light pages pastHero is true from the top,
          so `scrolled` is what holds it back until the user actually scrolls. */}
      <header
        className={`fixed left-0 right-0 top-0 z-50 transition-all duration-500 ${
          scrolled && pastHero
            ? "bg-white/90 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.18)] backdrop-blur-xl"
            : ""
        }`}
      >
        <div className="container-x flex h-20 items-center justify-between md:h-24">
          <Link to={site.nav.logo.href} onClick={goTop} className="shrink-0">
            <img
              src={site.nav.logo.image}
              alt={site.nav.logo.alt}
              className="h-[20px] w-auto object-contain md:h-[24px]"
            />
          </Link>

          <nav className="hidden items-center gap-5 lg:flex xl:gap-7">
            {links.map((l) =>
              l.to === STUDIES ? (
                <div
                  key={l.to}
                  className="group relative"
                  onMouseLeave={() => setSolutionsClosed(false)}
                >
                  {/* Not a link — Clinical Studies is a grouping label, and
                      only the settings inside the panel are navigable. Kept as
                      a button so it stays keyboard reachable, with the panel
                      shown on focus-within too. */}
                  <button
                    type="button"
                    aria-haspopup="true"
                    aria-current={isActive(l.to) ? "page" : undefined}
                    className={`relative inline-flex cursor-default items-center gap-1 text-sm font-semibold ${navColor} ${
                      isActive(l.to) ? activeUnderline : ""
                    }`}
                  >
                    {l.label}
                    <ChevronDown
                      size={14}
                      aria-hidden
                      className="transition-transform group-hover:rotate-180"
                    />
                  </button>
                  {/* Hover bridge + panel */}
                  <div
                    className={`absolute left-1/2 top-full z-50 w-[300px] -translate-x-1/2 pt-4 transition duration-200 ${
                      solutionsClosed
                        ? "invisible opacity-0"
                        : "invisible opacity-0 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
                    }`}
                  >
                    <div className="flex flex-col gap-0.5 rounded-none border border-[color:var(--line)] bg-[color:var(--ink)]/95 p-2 shadow-[0_1px_2px_rgba(43,43,43,0.05),0_8px_20px_-6px_rgba(43,43,43,0.10),0_28px_56px_-20px_rgba(43,43,43,0.18)] backdrop-blur-xl">
                      {studyLinks.map((item) => {
                        const active = pathname === item.to;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={(e) => {
                              setSolutionsClosed(true);
                              e.currentTarget.blur();
                              goTop();
                            }}
                            aria-current={active ? "page" : undefined}
                            className={`group/item rounded-none px-3 py-2.5 transition-colors duration-150 hover:bg-[color:var(--ink-2)] ${
                              active ? "bg-[color:var(--accent-soft)]" : ""
                            }`}
                          >
                            <div
                              className={`text-sm font-semibold transition group-hover/item:text-[color:var(--accent)] ${
                                active ? "text-[color:var(--accent)]" : "text-[color:var(--paper)]"
                              }`}
                            >
                              {item.label}
                            </div>
                            <div className="text-[11px] text-[color:var(--mute)]">{item.desc}</div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={goTop}
                  aria-current={isActive(l.to) ? "page" : undefined}
                  className={`relative text-sm font-semibold transition hover:opacity-70 ${navColor} ${
                    isActive(l.to) ? activeUnderline : ""
                  }`}
                >
                  {l.label}
                </Link>
              ),
            )}
          </nav>

          <button
            aria-label={open ? site.nav.closeMenuLabel : site.nav.openMenuLabel}
            onClick={() => setOpen((o) => !o)}
            className={`group inline-flex h-10 w-10 items-center justify-center transition hover:bg-white/10 lg:hidden ${navColor}`}
          >
            {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </header>

      {/* Full-screen overlay menu */}
      <div
        className={`fixed inset-0 z-40 transition-all duration-500 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="absolute inset-0 bg-[color:var(--ink)]/95 backdrop-blur-2xl" />
        <div className="relative h-full flex flex-col justify-center container-x pt-20">
          <div className="eyebrow mb-10">{site.nav.mobileMenu.eyebrow}</div>
          <nav className="flex flex-col">
            {mobileLinks.map((l, i) => {
              const active = pathname === l.to;
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={goTop}
                  aria-current={active ? "page" : undefined}
                  className="group block py-4 md:py-5 hairline-b"
                  style={{
                    transitionDelay: open ? `${i * 50}ms` : "0ms",
                    opacity: open ? 1 : 0,
                    transform: open ? "translateY(0)" : "translateY(20px)",
                    transition: "opacity 0.6s ease, transform 0.6s ease",
                  }}
                >
                  <div className="flex items-baseline justify-between gap-6">
                    <span
                      className={`flex items-center gap-4 font-display font-bold text-[clamp(32px,6vw,72px)] leading-none tracking-tight transition-colors ${
                        active ? "text-[color:var(--accent)]" : "text-[color:var(--paper)]"
                      }`}
                    >
                      {/* Accent bar on the current page, so "you are here" is
                          obvious in the drawer too. */}
                      {active ? (
                        <span
                          aria-hidden
                          className="h-6 w-1.5 rounded-full bg-[color:var(--accent)] md:h-8"
                        />
                      ) : null}
                      {l.label}
                    </span>
                    <span className="eyebrow opacity-50 group-hover:opacity-100 transition">
                      0{i + 1}
                    </span>
                  </div>
                </Link>
              );
            })}
          </nav>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-6 eyebrow">
            <span>
              {copyrightBefore}
              {new Date().getFullYear()}
              {copyrightAfter || null}
            </span>
            <span>{site.nav.mobileMenu.tagline}</span>
          </div>
        </div>
      </div>
    </>
  );
}
