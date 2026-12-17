import {AnimatePresence, motion} from 'motion/react';
import {Search, X} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {usePortfolioData} from '../context/PortfolioContext';
import {DanceFloat, EASE_EDITORIAL, RevealBlock, SpotlightSurface} from './MotionPrimitives';
import {TechLogo} from './TechLogo';

import type {SkillFilterMode} from '../data/themes';

interface SkillsMatrixProps {
  externalQuery?: string;
  onClearExternalQuery?: () => void;
  defaultFilter?: SkillFilterMode;
  danceAmplitude?: number;
  danceDuration?: number;
}

export function SkillsMatrix({
  externalQuery = '',
  onClearExternalQuery,
  defaultFilter = 'all',
  danceAmplitude = 3.5,
  danceDuration = 4.2,
}: SkillsMatrixProps) {
  const {skillDomains} = usePortfolioData();
  const [activeFilter, setActiveFilter] = useState<SkillFilterMode>(defaultFilter);
  const [query, setQuery] = useState('');

  const filterTabs: Array<{id: SkillFilterMode; label: string}> = useMemo(
    () => [
      {id: 'all', label: `All ${skillDomains.length} Domains`},
      {id: 'backend', label: 'Backend & Data'},
      {id: 'frontend', label: 'Frontend & Patterns'},
      {id: 'security', label: 'Security & Healthcare'},
      {id: 'devops', label: 'Testing, DevOps & AI'},
    ],
    [skillDomains.length]
  );

  useEffect(() => {
    setActiveFilter(defaultFilter);
  }, [defaultFilter]);

  useEffect(() => {
    if (externalQuery) {
      setActiveFilter('all');
      setQuery(externalQuery);
    }
  }, [externalQuery]);

  const filteredDomains = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skillDomains.filter((domain) => {
      const groupMatch = activeFilter === 'all' || domain.group === activeFilter;
      if (!groupMatch) return false;
      if (!q) return true;
      return (
        domain.category.toLowerCase().includes(q) ||
        domain.items.some((item) => item.toLowerCase().includes(q))
      );
    });
  }, [activeFilter, query, skillDomains]);

  return (
    <section
      id="skills"
      className="border-t border-[var(--canvas-border)] bg-[var(--card-bg)] py-16 text-[var(--card-text)] transition-colors duration-400 sm:py-24"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <RevealBlock className="flex flex-col justify-between gap-6 border-b border-[var(--card-border)] pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-mono font-medium tracking-wide text-[var(--accent)]">
              03. Technical Skills
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--card-text)] sm:text-4xl [text-wrap:balance]">
              Full-stack frameworks, databases, security &amp; DevOps.
            </h2>
          </div>

          <div className="relative w-full max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--card-muted)]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (!e.target.value && onClearExternalQuery) {
                  onClearExternalQuery();
                }
              }}
              placeholder="Search skills (e.g. .NET 9, Angular, Dapper)"
              aria-label="Filter technical skills"
              className="min-h-[42px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] py-2 pr-9 pl-10 text-sm text-[var(--card-text)] placeholder:text-[var(--card-muted)] transition-colors focus:border-[var(--accent)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear skill search"
                onClick={() => {
                  setQuery('');
                  onClearExternalQuery?.();
                }}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[var(--card-muted)] hover:text-[var(--card-text)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </RevealBlock>

        {/* Functional Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter technical skill categories"
          className="mt-6 flex flex-wrap items-center gap-1.5 rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] p-1.5"
        >
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(tab.id)}
                className={`relative min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[var(--btn-text)]'
                    : 'text-[var(--card-muted)] hover:bg-[var(--card-bg)] hover:text-[var(--card-text)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="skills-tab-indicator"
                    transition={{type: 'spring', stiffness: 360, damping: 30}}
                    className="absolute inset-0 rounded-md bg-[var(--btn-bg)]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Skills Grid */}
        {filteredDomains.length > 0 ? (
          <motion.div layout className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filteredDomains.map((domain, index) => (
                <motion.div
                  key={domain.id}
                  layout
                  initial={{opacity: 0, y: 14}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, scale: 0.98}}
                  transition={{duration: 0.28, delay: index * 0.02, ease: EASE_EDITORIAL}}
                >
                  <DanceFloat
                    active
                    delay={index * 0.18}
                    amplitude={danceAmplitude * 0.55}
                    rotateAmp={0.35}
                    duration={danceDuration}
                    className="h-full"
                  >
                    <SpotlightSurface variant="canvas" hoverLift={-5} className="h-full p-6">
                      <div className="flex items-center justify-between gap-4 border-b border-[var(--card-border)] pb-3.5">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] text-[var(--card-text)] transition-transform duration-300 group-hover:scale-110 group-hover:border-[var(--accent)]">
                            <TechLogo tech={domain.icon} className="h-4.5 w-4.5" />
                          </span>
                          <h3 className="font-display text-lg font-bold text-[var(--card-text)]">
                            {domain.category}
                          </h3>
                        </div>
                        <span className="font-mono text-xs tabular-nums text-[var(--card-muted)]">
                          {domain.items.length} items
                        </span>
                      </div>

                      <p className="mt-4 text-sm leading-7 text-[var(--card-muted)]">
                        {domain.items.map((item, itemIdx) => {
                          const isMatch =
                            query.trim() &&
                            item.toLowerCase().includes(query.trim().toLowerCase());
                          return (
                            <span key={item}>
                              <span
                                className={
                                  isMatch
                                    ? 'font-bold text-[var(--accent)]'
                                    : 'transition-colors duration-150 group-hover:text-[var(--card-text)]'
                                }
                              >
                                {item}
                              </span>
                              {itemIdx < domain.items.length - 1 && (
                                <span aria-hidden="true" className="mx-2 opacity-40">
                                  ·
                                </span>
                              )}
                            </span>
                          );
                        })}
                      </p>
                    </SpotlightSurface>
                  </DanceFloat>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="mt-10 rounded-2xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-10 text-center">
            <p className="font-display text-lg font-bold text-[var(--card-text)]">
              No skill domains matched &ldquo;{query}&rdquo;
            </p>
            <p className="mt-1 text-sm text-[var(--card-muted)]">
              Try clearing the search query or switching back to All {skillDomains.length} Domains.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveFilter('all');
                onClearExternalQuery?.();
              }}
              className="mt-5 rounded-lg bg-[var(--btn-bg)] px-4 py-2 text-xs font-semibold text-[var(--btn-text)] hover:bg-[var(--accent)]"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
