import {AnimatePresence, motion, useMotionValue, useSpring, useTransform} from 'motion/react';
import {Pause, Play} from 'lucide-react';
import {useRef, useState} from 'react';
import techHeroBackdrop from '../assets/images/tech_hero_backdrop_1797415354896.jpg';
import {EASE_EDITORIAL, RevealBlock} from './MotionPrimitives';
import {CORE_TECH_SHOWCASE, TechLogo, type TechKey} from './TechLogo';

interface ReelChapter {
  id: 'layja' | 'dds' | 'stack';
  label: string;
  headline: string;
  caption: string;
  techs: Array<{
    key: TechKey;
    name: string;
    role: string;
    xPct: number;
    yPct: number;
  }>;
}

const REEL_CHAPTERS: ReelChapter[] = [
  {
    id: 'layja',
    label: '.NET 9 & Angular',
    headline: 'LayJa Mobility Platform Stack',
    caption:
      'Angular 17 & TypeScript frontend paired with .NET 9 Web APIs, CQRS MediatR handlers, EF Core, PostgreSQL, JWT, and xUnit.',
    techs: [
      {key: 'angular', name: 'Angular 14 & 17', role: 'Component SPA UI', xPct: 5, yPct: 12},
      {key: 'typescript', name: 'TypeScript', role: 'Typed Client Models', xPct: 37, yPct: 8},
      {key: 'dotnet', name: 'ASP.NET Core .NET 9', role: 'REST Web APIs', xPct: 71, yPct: 12},
      {key: 'csharp', name: 'C# 13', role: 'Backend Domain Core', xPct: 5, yPct: 38},
      {key: 'mediatr', name: 'CQRS & MediatR', role: 'Command / Query Flow', xPct: 71, yPct: 38},
      {key: 'efcore', name: 'EF Core', role: 'Fluent API ORM', xPct: 5, yPct: 62},
      {key: 'postgresql', name: 'PostgreSQL', role: 'Relational Database', xPct: 37, yPct: 60},
      {key: 'xunit', name: 'xUnit & Swagger', role: 'Automated Testing', xPct: 71, yPct: 62},
    ],
  },
  {
    id: 'dds',
    label: 'Healthcare Rules & SQL',
    headline: 'Dental Decision Support System Stack',
    caption:
      'Enterprise healthcare claims engine running on C# .NET 6, Microsoft RulesEngine, Dapper, SQL Server tuning, iText 7, EPPlus, and IIS.',
    techs: [
      {key: 'dotnet', name: 'ASP.NET Core .NET 6', role: 'Claims Web APIs', xPct: 5, yPct: 12},
      {key: 'csharp', name: 'C#', role: 'Business Services', xPct: 37, yPct: 8},
      {key: 'rulesengine', name: 'Microsoft RulesEngine', role: 'JSON Adjudication', xPct: 70, yPct: 12},
      {key: 'dapper', name: 'Dapper Micro-ORM', role: 'Fast SQL Reads', xPct: 5, yPct: 38},
      {key: 'sqlserver', name: 'SQL Server & T-SQL', role: 'Stored Procs & Indexes', xPct: 70, yPct: 38},
      {key: 'efcore', name: 'EF Core Bulk', role: 'High-Volume Imports', xPct: 5, yPct: 62},
      {key: 'pdf', name: 'iText 7, Rotativa & EPPlus', role: 'EOB PDF & Excel', xPct: 36, yPct: 60},
      {key: 'jwt', name: 'JWT & RBAC Auth', role: 'Role Security Filters', xPct: 71, yPct: 62},
    ],
  },
  {
    id: 'stack',
    label: 'Cloud, Security & DevOps',
    headline: 'Full-Stack Delivery, Security & Tooling',
    caption:
      'Production hosting on IIS, GitLab CI/CD & GitHub PR workflows, Serilog & New Relic observability, MongoDB, and AI-assisted engineering.',
    techs: [
      {key: 'jwt', name: 'JWT & Cookie Auth', role: 'RBAC & OTP Flows', xPct: 5, yPct: 12},
      {key: 'swagger', name: 'Swagger & Postman', role: 'OpenAPI Contracts', xPct: 37, yPct: 8},
      {key: 'gitlab', name: 'GitLab CI/CD', role: 'Automated Pipelines', xPct: 71, yPct: 12},
      {key: 'github', name: 'GitHub & Git', role: 'PR Code Reviews', xPct: 5, yPct: 38},
      {key: 'iis', name: 'Microsoft IIS', role: 'Production Hosting', xPct: 71, yPct: 38},
      {key: 'serilog', name: 'Serilog & New Relic', role: 'Structured Telemetry', xPct: 5, yPct: 62},
      {key: 'mongodb', name: 'MongoDB & SQL', role: 'Polyglot Persistence', xPct: 37, yPct: 60},
      {key: 'ai', name: 'Claude Code & Codex', role: 'AI Dev Workflows', xPct: 71, yPct: 62},
    ],
  },
];

interface TechVideoShowcaseProps {
  onSelectTechFilter: (query: string) => void;
}

export function TechVideoShowcase({onSelectTechFilter}: TechVideoShowcaseProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const parallaxX = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), {
    stiffness: 180,
    damping: 22,
  });
  const parallaxY = useSpring(useTransform(mouseY, [-0.5, 0.5], [-8, 8]), {
    stiffness: 180,
    damping: 22,
  });

  const activeChapter = REEL_CHAPTERS[chapterIdx];

  function togglePlayback() {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  return (
    <section
      aria-label="Interactive technology motion showcase"
      className="border-t border-[var(--canvas-border)] bg-[var(--canvas-bg)] py-14 text-[var(--canvas-text)] transition-colors duration-400 sm:py-20"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <RevealBlock className="flex flex-col justify-between gap-5 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-mono font-medium tracking-wide text-[var(--accent)]">
              Engineering Motion Reel
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--canvas-text)] sm:text-4xl [text-wrap:balance]">
              Technology stack in live motion.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Select technology reel chapter"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] p-1.5"
          >
            {REEL_CHAPTERS.map((chapter, idx) => {
              const active = idx === chapterIdx;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setChapterIdx(idx)}
                  className={`relative rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[var(--btn-text)]'
                      : 'text-[var(--card-muted)] hover:text-[var(--card-text)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="video-chapter-tab"
                      transition={{type: 'spring', stiffness: 360, damping: 28}}
                      className="absolute inset-0 rounded-lg bg-[var(--btn-bg)]"
                    />
                  )}
                  <span className="relative z-10">{chapter.label}</span>
                </button>
              );
            })}
          </div>
        </RevealBlock>

        {/* Widescreen On-Screen Video Stage with Hover-Emerging Major Technologies */}
        <div
          ref={stageRef}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => {
            setIsHovered(false);
            mouseX.set(0);
            mouseY.set(0);
          }}
          onPointerMove={handlePointerMove}
          className="group relative aspect-[16/9] min-h-[300px] max-h-[540px] w-full overflow-hidden rounded-2xl border border-[var(--card-border)] bg-[#090B10] shadow-[0_28px_60px_-24px_rgba(0,0,0,0.45)] transition-colors duration-300 hover:border-[var(--accent)]"
        >
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            poster={techHeroBackdrop}
            className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          >
            <source src="/videos/tech-showcase-screen.mp4" type="video/mp4" />
          </video>

          {/* Subtle Architectural Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/38 to-black/25 transition-opacity duration-300 group-hover:via-black/52"
          />

          {/* Desktop Hover-Emerging Major Technology Constellation */}
          <motion.div
            style={{x: parallaxX, y: parallaxY}}
            className="pointer-events-none absolute inset-0 hidden md:block"
          >
            <AnimatePresence mode="sync">
              {isHovered &&
                activeChapter.techs.map((tech, idx) => (
                  <motion.button
                    key={`${activeChapter.id}-${tech.key}-${tech.name}`}
                    type="button"
                    onClick={() => onSelectTechFilter(tech.name.split(' ')[0])}
                    initial={{
                      opacity: 0,
                      scale: 0.65,
                      y: idx % 2 === 0 ? 22 : -22,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0,
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.72,
                      y: idx % 2 === 0 ? 14 : -14,
                    }}
                    whileHover={{scale: 1.09, y: -4}}
                    transition={{
                      type: 'spring',
                      stiffness: 320,
                      damping: 22,
                      delay: idx * 0.04,
                    }}
                    style={{
                      left: `${tech.xPct}%`,
                      top: `${tech.yPct}%`,
                    }}
                    className="pointer-events-auto absolute flex items-center gap-3 rounded-xl border border-white/20 bg-black/80 px-3.5 py-2 text-left text-white shadow-xl backdrop-blur-md transition-colors hover:border-[var(--accent)]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10">
                      <TechLogo tech={tech.key} className="h-4.5 w-4.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-xs font-bold whitespace-nowrap">
                        {tech.name}
                      </p>
                      <p className="font-mono text-[10px] text-zinc-300 whitespace-nowrap">
                        {tech.role}
                      </p>
                    </div>
                  </motion.button>
                ))}
            </AnimatePresence>
          </motion.div>

          {/* Top-Right Video Play/Pause Control */}
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={isPlaying ? 'Pause technology reel' : 'Play technology reel'}
            className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/65 text-white backdrop-blur-md transition-all hover:scale-105 hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>

          {/* Bottom Caption & Active Chapter Logo Strip */}
          <div className="absolute right-0 bottom-0 left-0 z-10 flex flex-col justify-between gap-4 p-5 sm:p-7 md:flex-row md:items-end">
            <motion.div
              key={activeChapter.id}
              initial={{opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.35, ease: EASE_EDITORIAL}}
              className="max-w-xl"
            >
              <p className="font-mono text-xs font-medium text-[var(--accent)]">
                {activeChapter.label}
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                {activeChapter.headline}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                {activeChapter.caption}
              </p>
            </motion.div>

            <div className="flex flex-wrap items-center gap-2">
              {activeChapter.techs.map((tech, idx) => (
                <motion.button
                  key={`strip-${activeChapter.id}-${tech.key}-${tech.name}`}
                  type="button"
                  onClick={() => onSelectTechFilter(tech.name.split(' ')[0])}
                  whileHover={{y: -4, scale: 1.15}}
                  transition={{duration: 0.18, delay: idx * 0.01}}
                  title={tech.name}
                  aria-label={`Filter skills by ${tech.name}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-black/70 text-white backdrop-blur-md transition-colors hover:border-[var(--accent)]"
                >
                  <TechLogo tech={tech.key} className="h-4.5 w-4.5" />
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* Complete Major Technologies Showcase Bar directly under Video Screen */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          {CORE_TECH_SHOWCASE.map((tech, idx) => (
            <motion.button
              key={`major-${tech.key}`}
              type="button"
              onClick={() => onSelectTechFilter(tech.filterQuery)}
              whileHover={{y: -4, scale: 1.04}}
              transition={{type: 'spring', stiffness: 340, damping: 20, delay: idx * 0.005}}
              className="group flex items-center gap-2.5 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)] px-3 py-2.5 text-left transition-colors hover:border-[var(--accent)]"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] transition-transform duration-200 group-hover:scale-110">
                <TechLogo tech={tech.key} className="h-4 w-4" />
              </span>
              <span className="truncate font-display text-xs font-semibold text-[var(--card-text)]">
                {tech.name.split(' (')[0]}
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
