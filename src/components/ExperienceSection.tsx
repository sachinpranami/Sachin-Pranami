import {AnimatePresence, motion} from 'motion/react';
import {useEffect, useState} from 'react';
import {usePortfolioData} from '../context/PortfolioContext';
import type {VideoReelMode} from '../data/themes';
import {calculateDuration, getResumeExperienceSummary} from '../utils/experienceDuration';
import {AmbientTechVideoReel} from './AmbientTechVideoReel';
import {
  DanceFloat,
  EASE_EDITORIAL,
  PortraitFrame,
  RevealBlock,
  SpotlightSurface,
} from './MotionPrimitives';
import {TechLogo} from './TechLogo';

interface ExperienceSectionProps {
  defaultExpIndex?: number;
  danceAmplitude?: number;
  danceDuration?: number;
  videoReelMode?: VideoReelMode;
  accentColor?: string;
}

export function ExperienceSection({
  defaultExpIndex = 0,
  danceAmplitude = 5,
  danceDuration = 4.4,
  videoReelMode = 'circuit',
  accentColor = '#B91C1C',
}: ExperienceSectionProps) {
  const {experiences} = usePortfolioData();
  const [activeIndex, setActiveIndex] = useState(defaultExpIndex);

  useEffect(() => {
    setActiveIndex(Math.min(defaultExpIndex, Math.max(0, experiences.length - 1)));
  }, [defaultExpIndex, experiences.length]);

  const [hoveredExpId, setHoveredExpId] = useState<string | null>(null);
  const liveSummary = getResumeExperienceSummary();
  const activeExp = experiences[activeIndex] ?? experiences[0];
  const activeExpDuration = calculateDuration(
    activeExp.startYear,
    activeExp.startMonth,
    activeExp.endYear,
    activeExp.endMonth
  );
  const primaryCompanies = Array.from(new Set(experiences.map((e) => e.company))).join(' · ');

  return (
    <section
      id="experience"
      className="relative overflow-x-clip border-t border-[var(--contrast-border)] bg-[var(--contrast-bg)] py-16 text-[var(--contrast-text)] transition-colors duration-400 sm:py-24"
    >
      <AmbientTechVideoReel
        mode={videoReelMode}
        variant="contrast"
        accentColor={accentColor}
        initialPlateIndex={1}
        cycleMs={7200}
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
        <RevealBlock className="flex flex-col justify-between gap-4 border-b border-[var(--contrast-border)] pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-mono tracking-wide text-[var(--accent)]">
              01. Experience · {liveSummary.fullTimeDds.yearsMonthsShort} Years Work + 1 Year Intern
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--contrast-text)] sm:text-4xl [text-wrap:balance]">
              Production engineering across enterprise platforms.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--contrast-muted)]">
            {liveSummary.fullTimeDds.yearsMonthsShort} years of full-time engineering (Apr 2023 –
            Present) plus 1 year of IT internship (Apr 2022 – Apr 2023) · {primaryCompanies}.
          </p>
        </RevealBlock>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Sticky Left Portrait & Active Stack Stage (Desktop) */}
          <div className="hidden lg:sticky lg:top-24 lg:block lg:col-span-5">
            <DanceFloat active amplitude={danceAmplitude} rotateAmp={0.7} duration={danceDuration}>
              <SpotlightSurface variant="contrast" hoverLift={0} className="p-5">
                <div className="relative h-[410px] w-full overflow-hidden rounded-xl">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeExp.id}
                      initial={{opacity: 0, scale: 0.96}}
                      animate={{opacity: 1, scale: 1}}
                      exit={{opacity: 0, scale: 1.03}}
                      transition={{duration: 0.35, ease: EASE_EDITORIAL}}
                      className="h-full w-full"
                    >
                      <PortraitFrame
                        src={activeExp.portrait}
                        alt={activeExp.portraitAlt}
                        title={activeExp.projectTitle}
                        priority
                        className="h-full w-full border-[var(--contrast-border)]"
                        imgClassName="h-full object-cover object-top"
                      />
                    </motion.div>
                  </AnimatePresence>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-32 rounded-b-2xl bg-gradient-to-t from-black/95 via-black/55 to-transparent"
                  />
                  <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="font-mono text-[11px] text-[var(--accent)]">
                        {activeExp.index} · {activeExp.period} ({activeExpDuration.label})
                      </p>
                      <p className="font-display text-lg font-bold text-white">
                        {activeExp.projectTitle}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Chapter Portrait Switcher Thumbnails */}
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  {experiences.map((exp, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={`thumb-${exp.id}`}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`group flex items-center gap-2 rounded-lg border p-1.5 text-left transition-all duration-200 ${
                          isSelected
                            ? 'border-[var(--accent)] bg-[var(--contrast-bg)]'
                            : 'border-[var(--contrast-border)] bg-[var(--contrast-bg)]/50 opacity-75 hover:border-[var(--accent)] hover:opacity-100'
                        }`}
                      >
                        <img
                          src={exp.portrait}
                          alt={exp.portraitAlt}
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 shrink-0 rounded-md object-cover object-top"
                        />
                        <div className="min-w-0">
                          <span className="block font-mono text-[10px] font-semibold text-[var(--accent)]">
                            {exp.index}
                          </span>
                          <span className="block truncate text-[11px] font-semibold text-[var(--contrast-text)]">
                            {exp.projectTitle}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 border-t border-[var(--contrast-border)] pt-4">
                  <p className="text-xs font-mono text-[var(--contrast-muted)]">
                    Chapter Technologies
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[var(--contrast-text)]">
                    {activeExp.techLogos.map((logoKey, i) => (
                      <motion.span
                        key={`${activeExp.id}-${logoKey}`}
                        title={logoKey.toUpperCase()}
                        animate={{y: [0, -3, 0]}}
                        transition={{
                          duration: danceDuration * 0.6,
                          delay: i * 0.12,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        whileHover={{scale: 1.18, y: -4}}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--contrast-border)] bg-[var(--contrast-bg)] transition-colors hover:border-[var(--accent)]"
                      >
                        <TechLogo tech={logoKey} className="h-4.5 w-4.5" />
                      </motion.span>
                    ))}
                  </div>
                </div>
              </SpotlightSurface>
            </DanceFloat>
          </div>

          {/* Right Column: Interactive Career Chapters */}
          <div className="space-y-8 lg:col-span-7">
            {experiences.map((exp, idx) => {
              const isActive = idx === activeIndex;
              const isHoveredCard = hoveredExpId === exp.id;
              const roleDuration = calculateDuration(
                exp.startYear,
                exp.startMonth,
                exp.endYear,
                exp.endMonth
              );
              return (
                <RevealBlock key={exp.id} delay={idx * 0.05}>
                  <motion.div
                    onViewportEnter={() => setActiveIndex(idx)}
                    viewport={{amount: 0.45}}
                    onMouseEnter={() => {
                      setActiveIndex(idx);
                      setHoveredExpId(exp.id);
                    }}
                    onMouseLeave={() => setHoveredExpId(null)}
                    onClick={() => setActiveIndex(idx)}
                    className="cursor-pointer"
                  >
                    <SpotlightSurface
                      variant="contrast"
                      hoverLift={-5}
                      className={`p-6 sm:p-7 ${
                        isActive ? 'border-[var(--accent)]' : ''
                      }`}
                    >
                      {/* Mobile Inline Portrait */}
                      <div className="mb-5 lg:hidden">
                        <PortraitFrame
                          src={exp.portrait}
                          alt={exp.portraitAlt}
                          title={exp.projectTitle}
                          priority
                          className="h-[290px] w-full border-[var(--contrast-border)]"
                          imgClassName="h-full object-cover object-top"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--contrast-border)] pb-4">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-[var(--contrast-muted)]">
                          <span className="font-semibold text-[var(--accent)]">{exp.index}</span>
                          <span aria-hidden="true">·</span>
                          <span>{exp.company}</span>
                          <span aria-hidden="true">·</span>
                          <span>{exp.projectContext}</span>
                        </div>
                        <span className="font-mono text-xs tabular-nums text-[var(--contrast-text)]">
                          {exp.period} · {roleDuration.label}
                        </span>
                      </div>

                      <div className="mt-5">
                        <h3 className="font-display text-2xl font-bold tracking-tight text-[var(--contrast-text)] sm:text-[26px]">
                          {exp.role}
                        </h3>
                        <p className="mt-1 font-display text-base font-medium text-[var(--accent)]">
                          {exp.projectTitle}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-[var(--contrast-muted)] sm:text-[15px]">
                          {exp.summary}
                        </p>
                      </div>

                      <ul className="mt-6 space-y-3">
                        {exp.highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-3 text-sm leading-relaxed text-[var(--contrast-text)]/90 transition-transform duration-200 hover:translate-x-2"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--accent)]"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-6 border-t border-[var(--contrast-border)] pt-4">
                        <div className="mb-3 flex flex-wrap items-center gap-2 text-[var(--contrast-text)]">
                          {exp.techLogos.map((logoKey, logoIdx) => (
                            <motion.span
                              key={`card-${exp.id}-${logoKey}`}
                              animate={{
                                y: isHoveredCard ? -3 : 0,
                                scale: isHoveredCard ? 1.08 : 0.96,
                                opacity: isHoveredCard || isActive ? 1 : 0.65,
                              }}
                              transition={{
                                type: 'spring',
                                stiffness: 360,
                                damping: 22,
                                delay: isHoveredCard ? logoIdx * 0.028 : 0,
                              }}
                              title={logoKey.toUpperCase()}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--contrast-border)] bg-[var(--contrast-bg)] transition-colors hover:border-[var(--accent)]"
                            >
                              <TechLogo tech={logoKey} className="h-4 w-4" />
                            </motion.span>
                          ))}
                        </div>
                        <p className="text-xs leading-relaxed font-mono text-[var(--contrast-muted)]">
                          Core Stack: {exp.stack.join(' · ')}
                        </p>
                      </div>
                    </SpotlightSurface>
                  </motion.div>
                </RevealBlock>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
