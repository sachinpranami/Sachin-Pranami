import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import techArchBackdrop from '../assets/images/tech_architecture_backdrop_1797415355036.jpg';
import {ARCHITECTURE_SYSTEMS, type ArchitectureNode} from '../data/resumeData';
import type {VideoReelMode} from '../data/themes';
import {AmbientTechVideoReel} from './AmbientTechVideoReel';
import {DanceFloat, EASE_EDITORIAL, RevealBlock, SpotlightSurface} from './MotionPrimitives';
import {TechLogo} from './TechLogo';

interface ArchitectureVisualizerProps {
  defaultSystem?: 'layja' | 'dds';
  traceIntervalMs?: number;
  danceAmplitude?: number;
  danceDuration?: number;
  videoReelMode?: VideoReelMode;
  accentColor?: string;
}

export function ArchitectureVisualizer({
  defaultSystem = 'layja',
  traceIntervalMs = 2800,
  danceAmplitude = 4,
  danceDuration = 4.4,
  videoReelMode = 'prism',
  accentColor = '#B91C1C',
}: ArchitectureVisualizerProps) {
  const [activeSystemId, setActiveSystemId] = useState<'layja' | 'dds'>(defaultSystem);
  const system = ARCHITECTURE_SYSTEMS[activeSystemId];
  const [selectedNodeId, setSelectedNodeId] = useState<string>(system.nodes[0].id);
  const [isAutoStepping, setIsAutoStepping] = useState(true);

  useEffect(() => {
    setActiveSystemId(defaultSystem);
    setSelectedNodeId(ARCHITECTURE_SYSTEMS[defaultSystem].nodes[0].id);
    setIsAutoStepping(true);
  }, [defaultSystem]);

  const selectedIndex = useMemo(() => {
    const idx = system.nodes.findIndex((n) => n.id === selectedNodeId);
    return idx >= 0 ? idx : 0;
  }, [system, selectedNodeId]);

  const selectedNode: ArchitectureNode = system.nodes[selectedIndex];

  useEffect(() => {
    if (!isAutoStepping) return;
    const timer = setInterval(() => {
      setSelectedNodeId((prev) => {
        const currentIdx = system.nodes.findIndex((n) => n.id === prev);
        const nextIdx = (currentIdx + 1) % system.nodes.length;
        return system.nodes[nextIdx].id;
      });
    }, traceIntervalMs);
    return () => clearInterval(timer);
  }, [isAutoStepping, system, traceIntervalMs]);

  function handleSwitchSystem(id: 'layja' | 'dds') {
    setActiveSystemId(id);
    setSelectedNodeId(ARCHITECTURE_SYSTEMS[id].nodes[0].id);
  }

  function handleSelectNode(id: string) {
    setIsAutoStepping(false);
    setSelectedNodeId(id);
  }

  function stepRelative(delta: number) {
    setIsAutoStepping(false);
    const nextIdx = (selectedIndex + delta + system.nodes.length) % system.nodes.length;
    setSelectedNodeId(system.nodes[nextIdx].id);
  }

  const topRowNodes = system.nodes.slice(0, 3);
  const bottomRowNodes = system.nodes.slice(3, 5);

  function renderFlowCard(node: ArchitectureNode, idx: number) {
    const isSelected = node.id === selectedNode.id;
    const isPassed = idx < selectedIndex;

    return (
      <DanceFloat
        key={`${system.id}-${node.id}`}
        active
        delay={idx * 0.16}
        amplitude={danceAmplitude * 0.45}
        rotateAmp={0.25}
        duration={danceDuration}
        className="h-full"
      >
        <motion.button
          type="button"
          onClick={() => handleSelectNode(node.id)}
          onMouseEnter={() => handleSelectNode(node.id)}
          whileHover={{y: -5, scale: 1.02}}
          whileTap={{scale: 0.985}}
          transition={{type: 'spring', stiffness: 340, damping: 22}}
          aria-pressed={isSelected}
          className={`group relative flex h-full w-full flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-250 focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
            isSelected
              ? 'border-[var(--accent)] bg-[var(--btn-bg)] text-[var(--btn-text)] shadow-[0_18px_36px_-14px_var(--accent-soft)]'
              : isPassed
                ? 'border-[var(--accent)]/45 bg-[var(--card-bg)]/92 text-[var(--card-text)]'
                : 'border-[var(--card-border)] bg-[var(--card-bg)]/90 text-[var(--card-text)] hover:border-[var(--accent)]'
          }`}
        >
          <div>
            {/* Step header & flow label */}
            <div className="flex items-center justify-between gap-2">
              <span
                className={`font-mono text-[11px] font-bold tracking-wide ${
                  isSelected ? 'text-[var(--accent)]' : 'text-[var(--accent)]'
                }`}
              >
                {node.stepNumber}
              </span>
              <span
                className={`truncate font-mono text-[10px] ${
                  isSelected ? 'opacity-80' : 'text-[var(--card-muted)]'
                }`}
              >
                {node.layer}
              </span>
            </div>

            <p className="mt-1.5 font-display text-sm font-bold leading-snug sm:text-[15px]">
              {node.shortAction}
            </p>
            <p
              className={`mt-1 text-xs font-medium ${
                isSelected ? 'opacity-90' : 'text-[var(--card-text)]/80'
              }`}
            >
              {node.label}
            </p>
            <p
              className={`mt-2 text-xs leading-relaxed ${
                isSelected ? 'opacity-80' : 'text-[var(--card-muted)]'
              }`}
            >
              {node.summaryLine}
            </p>
          </div>

          {/* Authentic Official Technology Logos inside each Flow Step */}
          <div
            className={`mt-4 flex flex-wrap items-center gap-1.5 border-t pt-3 ${
              isSelected ? 'border-white/15' : 'border-[var(--card-border)]'
            }`}
          >
            {node.techLogos.map((logoKey) => (
              <span
                key={`${node.id}-logo-${logoKey}`}
                title={logoKey.toUpperCase()}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-transform duration-200 group-hover:scale-105 ${
                  isSelected
                    ? 'border-white/20 bg-white/95 text-zinc-900'
                    : 'border-[var(--card-border)] bg-[var(--canvas-bg)] text-[var(--card-text)]'
                }`}
              >
                <TechLogo tech={logoKey} className="h-4 w-4" />
              </span>
            ))}
          </div>
        </motion.button>
      </DanceFloat>
    );
  }

  return (
    <section
      id="architecture"
      className="relative overflow-x-clip border-t border-[var(--canvas-border)] bg-[var(--canvas-bg)] py-16 text-[var(--canvas-text)] transition-colors duration-400 sm:py-24"
    >
      <AmbientTechVideoReel
        mode={videoReelMode}
        variant="canvas"
        accentColor={accentColor}
        initialPlateIndex={2}
        cycleMs={8000}
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
        <RevealBlock className="flex flex-col justify-between gap-6 border-b border-[var(--canvas-border)] pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-mono font-medium tracking-wide text-[var(--accent)]">
              02. System Architecture
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--canvas-text)] sm:text-4xl [text-wrap:balance]">
              End-to-end request lifecycle &amp; data flow.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--canvas-muted)]">
              Trace how requests move cleanly from client UI and security filters through business
              logic, SQL persistence, reporting, and automated deployment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setIsAutoStepping((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--card-text)] transition-colors hover:border-[var(--accent)] whitespace-nowrap shrink-0"
            >
              {isAutoStepping ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Auto Play
                </>
              )}
            </button>

            <div
              role="tablist"
              aria-label="Architecture system selector"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeSystemId === 'layja'}
                onClick={() => handleSwitchSystem('layja')}
                className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 ${
                  activeSystemId === 'layja'
                    ? 'bg-[var(--btn-bg)] text-[var(--btn-text)]'
                    : 'text-[var(--card-muted)] hover:bg-[var(--canvas-bg)] hover:text-[var(--card-text)]'
                }`}
              >
                LayJa (.NET 9 &amp; Angular)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeSystemId === 'dds'}
                onClick={() => handleSwitchSystem('dds')}
                className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 ${
                  activeSystemId === 'dds'
                    ? 'bg-[var(--btn-bg)] text-[var(--btn-text)]'
                    : 'text-[var(--card-muted)] hover:bg-[var(--canvas-bg)] hover:text-[var(--card-text)]'
                }`}
              >
                Dental DSS (.NET 6 &amp; RulesEngine)
              </button>
            </div>
          </div>
        </RevealBlock>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Interactive Visual Step-by-Step Pipeline */}
          <SpotlightSurface variant="canvas" hoverLift={0} className="p-4 sm:p-6 lg:col-span-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border)] pb-3.5">
              <div>
                <h3 className="font-display text-lg font-bold text-[var(--card-text)]">
                  {system.name}
                </h3>
                <p className="text-xs font-mono text-[var(--card-muted)]">{system.subtitle}</p>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent)]">
                {system.period}
              </span>
            </div>

            {/* Atmospheric 3D Architecture Backdrop Wrapper */}
            <div className="relative overflow-hidden rounded-xl border border-[var(--card-border)] p-4 sm:p-5">
              <motion.img
                src={techArchBackdrop}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                animate={{scale: [1.02, 1.08, 1.02]}}
                transition={{duration: 18, repeat: Infinity, ease: 'easeInOut'}}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[var(--canvas-bg)]/78"
              />

              <div className="relative z-10">
                {/* Mobile Vertical Flow (< md) */}
                <div className="space-y-2 md:hidden">
                  {system.nodes.map((node, i) => (
                    <div key={`mob-flow-${node.id}`}>
                      {renderFlowCard(node, i)}
                      {i < system.nodes.length - 1 && (
                        <div className="flex justify-center py-2" aria-hidden="true">
                          <motion.div
                            animate={{y: [0, 3, 0]}}
                            transition={{duration: 1.4, repeat: Infinity, ease: 'easeInOut'}}
                            className="flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--accent)]"
                          >
                            <ArrowDown className="h-4 w-4" />
                            <span>Next Step</span>
                          </motion.div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Desktop Structured 2-Tier Connected Flow (>= md) */}
                <div className="hidden md:block">
                  {/* Top Row: Step 01 -> Step 02 -> Step 03 */}
                  <div className="grid grid-cols-[1fr_28px_1fr_28px_1fr] items-stretch gap-2">
                    {topRowNodes.map((node, idx) => (
                      <div key={`top-slot-${node.id}`} className="contents">
                        {renderFlowCard(node, idx)}
                        {idx < topRowNodes.length - 1 && (
                          <div
                            aria-hidden="true"
                            className="flex flex-col items-center justify-center"
                          >
                            <motion.div
                              animate={{
                                x: [0, 4, 0],
                                opacity: selectedIndex >= idx ? 1 : 0.45,
                              }}
                              transition={{duration: 1.5, repeat: Infinity, ease: 'easeInOut'}}
                              className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--accent)] shadow-xs"
                            >
                              <ArrowRight className="h-3.5 w-3.5" />
                            </motion.div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Animated Branch Connector from Core Logic (Step 03) to Persistence (04) & Outputs (05) */}
                  <div className="my-3 grid grid-cols-2 gap-6 px-12" aria-hidden="true">
                    <div className="flex flex-col items-center justify-center">
                      <div className="h-4 w-[1.5px] bg-[var(--accent)]/60" />
                      <motion.div
                        animate={{y: [0, 3, 0]}}
                        transition={{duration: 1.5, repeat: Infinity, ease: 'easeInOut'}}
                        className="flex items-center gap-1.5 rounded-full border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)]"
                      >
                        <ArrowDown className="h-3 w-3" />
                        <span>Data Persistence</span>
                      </motion.div>
                    </div>
                    <div className="flex flex-col items-center justify-center">
                      <div className="h-4 w-[1.5px] bg-[var(--accent)]/60" />
                      <motion.div
                        animate={{y: [0, 3, 0]}}
                        transition={{
                          duration: 1.5,
                          delay: 0.35,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className="flex items-center gap-1.5 rounded-full border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)]"
                      >
                        <ArrowDown className="h-3 w-3" />
                        <span>Output &amp; Delivery</span>
                      </motion.div>
                    </div>
                  </div>

                  {/* Bottom Row: Step 04 & Step 05 */}
                  <div className="grid grid-cols-2 gap-6">
                    {bottomRowNodes.map((node, idx) => renderFlowCard(node, idx + 3))}
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Step Progress Rail */}
            <div className="mt-5 grid grid-cols-2 gap-2 border-t border-[var(--card-border)] pt-4 sm:grid-cols-5">
              {system.nodes.map((node, idx) => {
                const isActive = idx === selectedIndex;
                return (
                  <button
                    key={`step-${node.id}`}
                    type="button"
                    onClick={() => handleSelectNode(node.id)}
                    className={`rounded-lg border px-2.5 py-2 text-left transition-all duration-200 ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--btn-bg)] text-[var(--btn-text)]'
                        : 'border-transparent text-[var(--card-muted)] hover:border-[var(--card-border)] hover:bg-[var(--canvas-bg)] hover:text-[var(--card-text)]'
                    }`}
                  >
                    <span
                      className={`block font-mono text-[10px] tabular-nums ${
                        isActive ? 'text-[var(--accent)]' : 'opacity-65'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="block truncate text-[11px] font-semibold">
                      {node.shortAction}
                    </span>
                  </button>
                );
              })}
            </div>
          </SpotlightSurface>

          {/* Right-Side Plain-English Inspector Panel */}
          <DanceFloat
            active
            amplitude={danceAmplitude}
            rotateAmp={0.5}
            duration={danceDuration}
            className="lg:col-span-4"
          >
            <SpotlightSurface variant="canvas" hoverLift={0} className="h-full p-6">
              <div className="flex h-full flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${system.id}-${selectedNode.id}`}
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -10}}
                    transition={{duration: 0.24, ease: EASE_EDITORIAL}}
                  >
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] text-[var(--card-text)]">
                        <TechLogo tech={selectedNode.icon} className="h-6 w-6" />
                      </span>
                      <div>
                        <p className="text-xs font-mono font-semibold text-[var(--accent)]">
                          {selectedNode.stepNumber} · {selectedNode.layer}
                        </p>
                        <h3 className="font-display text-xl font-bold text-[var(--card-text)] sm:text-2xl">
                          {selectedNode.shortAction}
                        </h3>
                      </div>
                    </div>

                    <p className="mt-2 font-mono text-xs font-semibold text-[var(--card-text)]">
                      {selectedNode.label}
                    </p>

                    <div className="mt-4 border-t border-[var(--card-border)] pt-4">
                      <p className="text-xs font-mono font-medium text-[var(--accent)]">
                        What Happens at This Step
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--card-muted)]">
                        {selectedNode.details}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-[var(--card-border)] pt-5">
                      <p className="text-xs font-mono text-[var(--card-muted)]">
                        Technologies Used in {selectedNode.stepNumber}
                      </p>
                      <ul className="mt-3 space-y-2.5">
                        {selectedNode.technologies.map((tech) => (
                          <li
                            key={tech}
                            className="flex items-center gap-2.5 text-sm font-mono font-medium text-[var(--card-text)] transition-transform duration-200 hover:translate-x-1.5"
                          >
                            <span aria-hidden="true" className="h-1.5 w-1.5 bg-[var(--accent)]" />
                            {tech}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-8 border-t border-[var(--card-border)] pt-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => stepRelative(-1)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-xs font-semibold text-[var(--card-text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Prev Step
                    </button>
                    <span className="font-mono text-xs tabular-nums text-[var(--card-muted)]">
                      {selectedIndex + 1} / {system.nodes.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepRelative(1)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-xs font-semibold text-[var(--card-text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      Next Step
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--card-muted)]">
                    {system.description}
                  </p>
                </div>
              </div>
            </SpotlightSurface>
          </DanceFloat>
        </div>
      </div>
    </section>
  );
}
