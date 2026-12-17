import {AnimatePresence, motion} from 'motion/react';
import {Menu, X} from 'lucide-react';
import {useState} from 'react';
import {PORTFOLIO_THEMES, type PortfolioTheme} from '../data/themes';
import {EASE_EDITORIAL, MagneticWrap} from './MotionPrimitives';
import {BrandMonogram} from './TechLogo';

const NAV_LINKS = [
  {label: 'Overview', href: '#overview'},
  {label: 'Experience', href: '#experience'},
  {label: 'Architecture', href: '#architecture'},
  {label: 'Skills', href: '#skills'},
  {label: 'Gallery', href: '#gallery'},
];

interface NavbarProps {
  themeIndex: number;
  onCycleTheme: () => void;
  themes?: PortfolioTheme[];
}

export function Navbar({themeIndex, onCycleTheme, themes = PORTFOLIO_THEMES}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const activeTheme = themes[themeIndex % themes.length] ?? themes[0];

  return (
    <header className="sticky top-3 z-40 px-3 sm:px-6">
      <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)]/80 shadow-[0_14px_38px_-14px_rgba(0,0,0,0.18)] backdrop-blur-xl transition-colors duration-300">
        {/* Subtle top edge accent shimmer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[var(--accent)]/70 to-transparent"
        />

        <div className="flex items-center justify-between gap-8 px-4 py-3 sm:px-6">
          {/* Zone 1: Brand Wordmark with Geometric Monogram */}
          <a
            href="#overview"
            className="group inline-flex items-center gap-3 font-display text-xl font-bold tracking-[-0.02em] text-[var(--card-text)] transition-colors duration-200 hover:text-[var(--accent)] whitespace-nowrap shrink-0 sm:text-[23px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            <span className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:-rotate-6">
              <BrandMonogram className="h-8 w-8" />
            </span>
            <span>Pranami Sachin</span>
          </a>

          {/* Zone 2: 5 concise single-line navigation links with fluid hover pill */}
          <nav
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredHref(null)}
            className="hidden md:flex items-center gap-2 text-[15px] font-semibold tracking-tight text-[var(--card-muted)]"
          >
            {NAV_LINKS.map((link) => {
              const isHovered = hoveredHref === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onMouseEnter={() => setHoveredHref(link.href)}
                  className="relative px-3.5 py-2 text-[var(--card-muted)] transition-colors duration-200 hover:text-[var(--card-text)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                >
                  {isHovered && (
                    <motion.span
                      layoutId="nav-link-glow"
                      transition={{type: 'spring', stiffness: 380, damping: 28}}
                      className="absolute inset-0 rounded-lg bg-[var(--canvas-bg)]"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single minor theme dot beside Contact CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            <motion.button
              type="button"
              onClick={onCycleTheme}
              whileHover={{scale: 1.25}}
              whileTap={{scale: 0.85}}
              title={`${activeTheme.name} (${(themeIndex % themes.length) + 1}/${themes.length})`}
              aria-label={`Switch portfolio theme (${(themeIndex % themes.length) + 1} of ${themes.length})`}
              className="group relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-1.5 rounded-full border border-[var(--card-border)] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              />
              <motion.span
                key={activeTheme.id}
                initial={{scale: 0.4}}
                animate={{scale: 1}}
                transition={{type: 'spring', stiffness: 420, damping: 18}}
                className="h-3 w-3 rounded-full ring-2 ring-[var(--card-bg)] shadow-xs"
                style={{backgroundColor: activeTheme.dotColor}}
              />
            </motion.button>

            <MagneticWrap className="hidden sm:inline-block" strength={0.22}>
              <a
                href="#contact"
                className="inline-flex items-center justify-center rounded-xl bg-[var(--btn-bg)] px-4 py-2 text-xs font-semibold text-[var(--btn-text)] transition-all duration-200 hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                Contact
              </a>
            </MagneticWrap>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] text-[var(--card-text)] transition-colors duration-200 hover:border-[var(--accent)] md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Responsive Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{opacity: 0, y: -8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.2, ease: EASE_EDITORIAL}}
              className="border-t border-[var(--card-border)] px-4 py-3 md:hidden"
            >
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-[var(--card-text)] transition-colors hover:bg-[var(--canvas-bg)]"
                  >
                    {link.label}
                  </a>
                ))}
                <a
                  href="#contact"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--btn-bg)] px-4 text-sm font-semibold text-[var(--btn-text)]"
                >
                  Contact
                </a>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
