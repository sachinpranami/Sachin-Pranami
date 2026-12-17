import {ArrowDownToLine, ArrowUpRight, ChevronLeft, ChevronRight, FileText} from 'lucide-react';
import {motion} from 'motion/react';
import {useEffect, useState} from 'react';
import {usePortfolioData} from '../context/PortfolioContext';
import type {DeckSpreadStyle, ThemeBehavior} from '../data/themes';
import {AmbientTechVideoReel} from './AmbientTechVideoReel';
import {
  DanceFloat,
  EASE_EDITORIAL,
  KineticLine,
  KineticWord,
  MagneticWrap,
  SpotlightSurface,
} from './MotionPrimitives';
import {CORE_TECH_SHOWCASE, TechLogo} from './TechLogo';

interface HeroSectionProps {
  onOpenResumeModal: () => void;
  onSelectTechFilter: (query: string) => void;
  behavior: ThemeBehavior;
  accentColor: string;
}

function getDeckCardTransform(
  offset: number,
  hovered: boolean,
  styleMode: DeckSpreadStyle
): {x: number; y: number; rotate: number; scale: number} {
  switch (styleMode) {
    case 'carousel':
      return {
        x: hovered ? offset * 30 : offset * 14,
        y: hovered ? Math.abs(offset - 1) * 4 : offset * 2,
        rotate: hovered ? offset * 1.8 : 0,
        scale: 1 - offset * 0.06,
      };
    case 'staggered':
      return {
        x: hovered ? (offset % 2 === 0 ? offset * 18 : -offset * 12) : offset * 8,
        y: hovered ? offset * 14 : offset * 8,
        rotate: hovered ? (offset % 2 === 0 ? offset * 3.5 : -offset * 2.5) : offset * -1.8,
        scale: 1 - offset * 0.04,
      };
    case 'stacked':
      return {
        x: hovered ? offset * 16 : offset * 4,
        y: hovered ? -offset * 12 : -offset * 5,
        rotate: hovered ? offset * -3.5 : offset * -1,
        scale: 1 - offset * 0.035,
      };
    case 'cascade':
      return {
        x: hovered ? offset * 22 : offset * 9,
        y: hovered ? offset * 16 : offset * 10,
        rotate: hovered ? offset * 5 : offset * 2.4,
        scale: 1 - offset * 0.05,
      };
    case 'fanned':
    default:
      return {
        x: hovered ? offset * 24 : offset * 10,
        y: hovered ? offset * 8 : offset * 6,
        rotate: hovered ? offset * 4.5 : offset * 2,
        scale: 1 - offset * 0.045,
      };
  }
}

export function HeroSection({
  onOpenResumeModal,
  onSelectTechFilter,
  behavior,
  accentColor,
}: HeroSectionProps) {
  const {profile, heroMetrics, portraits, skillDomains} = usePortfolioData();
  const [frontIndex, setFrontIndex] = useState(
    behavior.heroPortraitIndex % portraits.length
  );
  const [deckHovered, setDeckHovered] = useState(false);
  const [hoveredDockIdx, setHoveredDockIdx] = useState<number | null>(null);

  useEffect(() => {
    setFrontIndex(behavior.heroPortraitIndex % portraits.length);
  }, [behavior.heroPortraitIndex, portraits.length]);

  useEffect(() => {
    if (!behavior.autoCycleDeckMs || deckHovered) return;
    const timer = setInterval(() => {
      setFrontIndex((prev) => (prev + 1) % portraits.length);
    }, behavior.autoCycleDeckMs);
    return () => clearInterval(timer);
  }, [behavior.autoCycleDeckMs, deckHovered, portraits.length]);

  function cycleNext() {
    setFrontIndex((prev) => (prev + 1) % portraits.length);
  }

  function cyclePrev() {
    setFrontIndex((prev) => (prev - 1 + portraits.length) % portraits.length);
  }

  return (
    <section
      id="overview"
      className="relative overflow-hidden bg-[var(--canvas-bg)] pt-10 pb-16 transition-colors duration-400 sm:pt-14 sm:pb-20"
    >
      {/* Looping Short-Clip Tech Image Reel & Live 60fps Canvas Motion Backdrop */}
      <AmbientTechVideoReel
        mode={behavior.videoReelMode}
        variant="canvas"
        accentColor={accentColor}
        initialPlateIndex={behavior.heroPortraitIndex}
        cycleMs={6200}
      />

      {/* Dynamic Hairline Blueprint Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Dancing Orbital SVG Vectors behind Hero */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.svg
          viewBox="0 0 1200 700"
          fill="none"
          className="h-full w-full opacity-25"
          preserveAspectRatio="xMidYMid slice"
        >
          <motion.circle
            cx="940"
            cy="260"
            r="230"
            stroke="var(--accent)"
            strokeWidth="1"
            strokeDasharray="8 10"
            animate={{rotate: 360, scale: [1, 1.04, 1]}}
            transition={{
              rotate: {duration: behavior.danceDuration * 9, repeat: Infinity, ease: 'linear'},
              scale: {duration: behavior.danceDuration * 1.3, repeat: Infinity, ease: 'easeInOut'},
            }}
          />
          <motion.path
            d="M 0 540 Q 420 440 820 560 T 1200 470"
            stroke="var(--accent)"
            strokeWidth="1.2"
            animate={{y: [0, -behavior.danceAmplitude * 2, 0]}}
            transition={{duration: behavior.danceDuration * 1.5, repeat: Infinity, ease: 'easeInOut'}}
          />
        </motion.svg>
      </div>

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
        {/* Asymmetric Split Hero */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Typographic Column */}
          <div className="lg:col-span-7">
            <motion.p
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.45, ease: EASE_EDITORIAL}}
              className="text-xs font-mono font-medium tracking-wide text-[var(--accent)]"
            >
              Full-Stack .NET &amp; Angular Software Engineer · ASP.NET Core · SQL &amp; Microservices
            </motion.p>

            <h1 className="mt-4 font-display text-[clamp(2.25rem,4.3vw,3.85rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--canvas-text)] [text-wrap:balance]">
              <KineticLine delay={0.05}>
                <KineticWord dance index={0}>I&rsquo;m</KineticWord>{' '}
                <KineticWord dance index={1}>a</KineticWord>{' '}
                <KineticWord dance index={2}>Full-Stack</KineticWord>{' '}
                <KineticWord dance index={3}>Developer</KineticWord>
              </KineticLine>
              <KineticLine delay={0.14}>
                <KineticWord dance index={4}>crafting</KineticWord>{' '}
                <KineticWord dance index={5}>robust</KineticWord>{' '}
                <KineticWord dance index={6}>enterprise</KineticWord>{' '}
                <KineticWord dance index={7}>solutions</KineticWord>
              </KineticLine>
              <KineticLine delay={0.23}>
                <KineticWord dance index={8}>with</KineticWord>{' '}
                <KineticWord accent dance index={9}>.NET</KineticWord>{' '}
                <KineticWord accent dance index={10}>&amp;</KineticWord>{' '}
                <KineticWord accent dance index={11}>Angular.</KineticWord>
              </KineticLine>
            </h1>

            <motion.p
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.55, delay: 0.32, ease: EASE_EDITORIAL}}
              className="mt-6 max-w-2xl text-[15px] leading-relaxed text-[var(--canvas-muted)] sm:text-base"
            >
              {profile.summary}
            </motion.p>

            {/* Clean Unboxed Metadata */}
            <motion.div
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.48, delay: 0.4, ease: EASE_EDITORIAL}}
              className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-mono text-[var(--canvas-muted)]"
            >
              <span>{profile.location}</span>
              <span aria-hidden="true" className="opacity-50">
                ·
              </span>
              <a
                href={`mailto:${profile.email}`}
                className="transition-colors hover:text-[var(--accent)]"
              >
                {profile.email}
              </a>
              <span aria-hidden="true" className="opacity-50">
                ·
              </span>
              <a
                href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                className="tabular-nums transition-colors hover:text-[var(--accent)]"
              >
                {profile.phone}
              </a>
            </motion.div>

            {/* Magnetic Action Row */}
            <motion.div
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.52, delay: 0.48, ease: EASE_EDITORIAL}}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <MagneticWrap>
                <a
                  href={profile.resumePdfUrl}
                  download="Pranami_Sachin_Resume.pdf"
                  className="group inline-flex min-h-[46px] items-center gap-2.5 rounded-lg bg-[var(--btn-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--btn-text)] transition-all duration-200 hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <ArrowDownToLine className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                  Download Resume PDF
                </a>
              </MagneticWrap>

              <MagneticWrap strength={0.18}>
                <button
                  type="button"
                  onClick={onOpenResumeModal}
                  className="group inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--card-text)] transition-all duration-200 hover:border-[var(--accent)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <FileText className="h-4 w-4 text-[var(--accent)] transition-transform duration-200 group-hover:scale-110" />
                  Interactive Resume
                </button>
              </MagneticWrap>

              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[44px] items-center gap-1.5 px-2 py-2 text-sm font-semibold text-[var(--canvas-text)] transition-colors duration-200 hover:text-[var(--accent)] whitespace-nowrap shrink-0"
              >
                LinkedIn
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </motion.div>
          </div>

          {/* Right Column: Interactive Dancing 3D Fanned Portrait Card Stack */}
          <div className="lg:col-span-5">
            <DanceFloat
              active
              amplitude={behavior.danceAmplitude}
              rotateAmp={1.1}
              duration={behavior.danceDuration}
            >
              <div
                onMouseEnter={() => setDeckHovered(true)}
                onMouseLeave={() => setDeckHovered(false)}
                className="relative mx-auto h-[420px] w-full max-w-[390px] sm:h-[490px] sm:max-w-[430px]"
              >
                {portraits.map((portrait, idx) => {
                  const offset = (idx - frontIndex + portraits.length) % portraits.length;
                  const isFront = offset === 0;
                  const {x, y, rotate, scale} = getDeckCardTransform(
                    offset,
                    deckHovered,
                    behavior.deckSpreadStyle
                  );
                  const zIndex = portraits.length - offset;

                  return (
                    <motion.div
                      key={portrait.id}
                      onClick={() => (isFront ? cycleNext() : setFrontIndex(idx))}
                      animate={{
                        x,
                        y,
                        rotate,
                        scale,
                        opacity: offset > 3 ? 0.45 : 1,
                      }}
                      whileHover={isFront ? {y: -14, scale: 1.035} : {y: -6, scale: scale + 0.02}}
                      transition={{
                        type: 'spring',
                        stiffness: 260,
                        damping: 20,
                      }}
                      style={{zIndex}}
                      role="button"
                      tabIndex={0}
                      aria-label={`View portrait: ${portrait.title}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (isFront) cycleNext();
                          else setFrontIndex(idx);
                        }
                      }}
                      className="absolute inset-0 cursor-pointer overflow-hidden rounded-2xl border-2 border-[var(--card-border)] bg-zinc-900 shadow-[0_24px_48px_rgba(0,0,0,0.22)] transition-colors hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                    >
                      <img
                        src={portrait.src}
                        alt={portrait.caption}
                        referrerPolicy="no-referrer"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        className="h-full w-full object-cover object-top"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
                      />
                      <div className="pointer-events-none absolute right-5 bottom-4 left-5 flex items-center justify-end">
                        <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
                          0{idx + 1} / 0{portraits.length}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}

                {/* Hover-Emerging Signature Tech Badges around Portrait Deck */}
                {[
                  {key: 'dotnet' as const, label: '.NET 9', top: '10%', left: '-6%'},
                  {key: 'angular' as const, label: 'Angular 17', top: '24%', right: '-6%'},
                  {key: 'csharp' as const, label: 'C# APIs', bottom: '28%', left: '-7%'},
                  {key: 'sqlserver' as const, label: 'SQL & Dapper', bottom: '14%', right: '-6%'},
                ].map((badge, bIdx) => (
                  <motion.div
                    key={badge.key}
                    initial={false}
                    animate={{
                      opacity: deckHovered ? 1 : 0,
                      scale: deckHovered ? 1 : 0.7,
                      x: deckHovered ? 0 : bIdx % 2 === 0 ? 18 : -18,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 340,
                      damping: 22,
                      delay: deckHovered ? bIdx * 0.045 : 0,
                    }}
                    style={{
                      top: badge.top,
                      bottom: badge.bottom,
                      left: badge.left,
                      right: badge.right,
                      zIndex: 20,
                    }}
                    className="pointer-events-none absolute hidden items-center gap-2 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)]/95 px-3 py-1.5 shadow-lg backdrop-blur-md sm:flex"
                  >
                    <TechLogo tech={badge.key} className="h-4 w-4 shrink-0" />
                    <span className="font-mono text-[11px] font-semibold text-[var(--card-text)] whitespace-nowrap">
                      {badge.label}
                    </span>
                  </motion.div>
                ))}
              </div>
            </DanceFloat>

            {/* Minimal Portrait Stepper */}
            <div className="mx-auto mt-6 flex max-w-[430px] items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {portraits.map((portrait, idx) => (
                  <button
                    key={portrait.id}
                    type="button"
                    aria-label={`Select portrait ${idx + 1}`}
                    onClick={() => setFrontIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === frontIndex
                        ? 'w-6 bg-[var(--accent)]'
                        : 'w-2 bg-[var(--card-border)] hover:bg-[var(--accent)]/60'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={cyclePrev}
                  aria-label="Previous hero portrait"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--card-text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={cycleNext}
                  aria-label="Next hero portrait"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--card-text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Architectural KPI Strip with staggered dance float */}
        <motion.div
          initial={{opacity: 0, y: 20}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.55, delay: 0.54, ease: EASE_EDITORIAL}}
          className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {heroMetrics.map((metric, idx) => (
            <DanceFloat
              key={`${metric.label}-${idx}`}
              active
              delay={idx * 0.25}
              amplitude={behavior.danceAmplitude * 0.65}
              rotateAmp={0.5}
              duration={behavior.danceDuration}
            >
              <SpotlightSurface variant="canvas" hoverLift={-6} className="h-full p-6">
                <span className="font-display text-2xl font-bold tracking-tight tabular-nums text-[var(--card-text)] sm:text-[30px]">
                  {metric.value}
                </span>
                <div className="mt-2">
                  <p className="text-sm font-semibold text-[var(--card-text)]">{metric.label}</p>
                  <p className="mt-0.5 text-xs text-[var(--card-muted)]">{metric.context}</p>
                </div>
              </SpotlightSurface>
            </DanceFloat>
          ))}
        </motion.div>

        {/* Interactive Dancing & Magnifying Technology Dock */}
        <motion.div
          initial={{opacity: 0, y: 18}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.55, delay: 0.62, ease: EASE_EDITORIAL}}
          className="mt-10 rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)]/86 p-5 shadow-xs backdrop-blur-md transition-colors duration-300 sm:p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-mono font-medium text-[var(--card-muted)]">
              Core Technology Stack
            </p>
            <a
              href="#skills"
              className="text-xs font-mono font-semibold text-[var(--accent)] transition-colors hover:opacity-80"
            >
              View all {skillDomains.length} skill domains →
            </a>
          </div>

          <div
            onMouseLeave={() => setHoveredDockIdx(null)}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          >
            {CORE_TECH_SHOWCASE.map((item, idx) => {
              const dist = hoveredDockIdx === null ? 99 : Math.abs(hoveredDockIdx - idx);
              const scale = dist === 0 ? 1.08 : dist === 1 ? 1.03 : 1;
              const lift = dist === 0 ? -7 : dist === 1 ? -3 : 0;

              return (
                <DanceFloat
                  key={item.key}
                  active={hoveredDockIdx === null}
                  delay={idx * 0.14}
                  amplitude={behavior.danceAmplitude * 0.55}
                  rotateAmp={0.7}
                  duration={behavior.danceDuration * 0.85}
                >
                  <motion.button
                    type="button"
                    onMouseEnter={() => setHoveredDockIdx(idx)}
                    onClick={() => onSelectTechFilter(item.filterQuery)}
                    animate={{scale, y: lift}}
                    transition={{type: 'spring', stiffness: 360, damping: 22}}
                    className={`group flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
                      dist === 0
                        ? 'border-[var(--accent)] bg-[var(--canvas-bg)] shadow-[0_12px_28px_-10px_var(--accent-soft)]'
                        : 'border-[var(--card-border)] bg-[var(--canvas-bg)]/65 hover:border-[var(--accent)]'
                    }`}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--card-text)] transition-all duration-250 group-hover:scale-110 group-hover:-rotate-6 group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]">
                      <TechLogo tech={item.key} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-xs font-bold text-[var(--card-text)]">
                        {item.name}
                      </p>
                      <p className="truncate text-[11px] text-[var(--card-muted)]">{item.role}</p>
                    </div>
                  </motion.button>
                </DanceFloat>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
