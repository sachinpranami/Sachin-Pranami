import {AnimatePresence, motion} from 'motion/react';
import {ChevronLeft, ChevronRight, Maximize2, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {usePortfolioData} from '../context/PortfolioContext';
import type {VideoReelMode} from '../data/themes';
import {AmbientTechVideoReel} from './AmbientTechVideoReel';
import {
  DanceFloat,
  EASE_EDITORIAL,
  PortraitFrame,
  RevealBlock,
  SpotlightSurface,
} from './MotionPrimitives';

interface PortraitGalleryAndEducationProps {
  defaultGalleryIdx?: number;
  danceAmplitude?: number;
  danceDuration?: number;
  videoReelMode?: VideoReelMode;
  accentColor?: string;
}

export function PortraitGalleryAndEducation({
  defaultGalleryIdx = 0,
  danceAmplitude = 4,
  danceDuration = 4.5,
  videoReelMode = 'orbital',
  accentColor = '#B91C1C',
}: PortraitGalleryAndEducationProps) {
  const {portraits, profile, education} = usePortfolioData();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [expandedIndex, setExpandedIndex] = useState<number>(
    defaultGalleryIdx % portraits.length
  );

  useEffect(() => {
    setExpandedIndex(defaultGalleryIdx % portraits.length);
  }, [defaultGalleryIdx, portraits.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev + 1) % portraits.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + portraits.length) % portraits.length
        );
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, portraits.length]);

  const activePortrait = lightboxIndex !== null ? portraits[lightboxIndex] : null;

  return (
    <section
      id="gallery"
      className="relative overflow-hidden border-t border-[var(--contrast-border)] bg-[var(--contrast-bg)] py-16 text-[var(--contrast-text)] transition-colors duration-400 sm:py-24"
    >
      <AmbientTechVideoReel
        mode={videoReelMode}
        variant="contrast"
        accentColor={accentColor}
        showPhotoReel={false}
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
        <RevealBlock className="border-b border-[var(--contrast-border)] pb-8">
          <p className="text-xs font-mono tracking-wide text-[var(--accent)]">
            04. Studio Gallery &amp; Education
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--contrast-text)] sm:text-4xl [text-wrap:balance]">
            Monochrome studio portraits &amp; academic credentials.
          </h2>
        </RevealBlock>

        {/* Desktop Interactive Expanding Accordion Strip (>= lg) */}
        <div className="mt-10 hidden h-[480px] gap-3 lg:flex">
          {portraits.map((item, idx) => {
            const isExpanded = expandedIndex === idx;
            return (
              <motion.div
                key={`strip-${item.id}`}
                onMouseEnter={() => setExpandedIndex(idx)}
                animate={{
                  flexGrow: isExpanded ? 3.2 : 1,
                  y: !isExpanded ? (idx % 2 === 0 ? -danceAmplitude * 0.7 : danceAmplitude * 0.7) : 0,
                }}
                transition={{duration: 0.5, ease: EASE_EDITORIAL}}
                className="relative min-w-0 flex-1 overflow-hidden rounded-2xl border border-[var(--contrast-border)] bg-[var(--contrast-card-bg)] transition-colors duration-300 hover:border-[var(--accent)]"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open ${item.title} in lightbox`}
                  className="group relative block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <img
                    src={item.src}
                    alt={item.caption}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
                  />

                  <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex items-end justify-end">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-black/65 text-zinc-100 transition-transform duration-200 group-hover:scale-110 group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]">
                      <Maximize2 className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Tablet & Mobile Responsive Grid (< lg) */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3 lg:hidden">
          {portraits.map((item, idx) => (
            <RevealBlock key={`mob-${item.id}`} delay={idx * 0.04}>
              <div className="relative aspect-[3/4] w-full">
                <PortraitFrame
                  src={item.src}
                  alt={item.caption}
                  title={item.title}
                  onClick={() => setLightboxIndex(idx)}
                  className="h-full w-full border-[var(--contrast-border)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 rounded-b-2xl bg-gradient-to-t from-black/70 via-black/25 to-transparent"
                />
                <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex items-end justify-end">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-black/50 text-zinc-200">
                    <Maximize2 className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </RevealBlock>
          ))}
        </div>

        {/* Education & Additional Information */}
        <RevealBlock className="mt-14">
          <DanceFloat active amplitude={danceAmplitude * 0.6} rotateAmp={0.3} duration={danceDuration}>
            <SpotlightSurface variant="contrast" hoverLift={-3} className="p-6 sm:p-8">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <p className="text-xs font-mono text-[var(--accent)]">
                    Education &amp; Academic Degree
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[var(--contrast-text)]">
                    {education.degree}
                  </h3>
                  <p className="mt-1 text-base text-[var(--contrast-muted)]">
                    {education.institution}
                  </p>
                  <p className="mt-2 font-mono text-xs tabular-nums text-[var(--contrast-muted)]">
                    {education.period}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 border-t border-[var(--contrast-border)] pt-6 sm:grid-cols-2 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                  <div>
                    <p className="text-xs font-mono text-[var(--contrast-muted)]">Languages</p>
                    <p className="mt-1 text-sm font-medium text-[var(--contrast-text)]">
                      {education.languages.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-mono text-[var(--contrast-muted)]">Date of Birth</p>
                    <p className="mt-1 text-sm font-medium tabular-nums text-[var(--contrast-text)]">
                      {education.dateOfBirth}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-mono text-[var(--contrast-muted)]">Marital Status</p>
                    <p className="mt-1 text-sm font-medium text-[var(--contrast-text)]">
                      {education.maritalStatus}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-mono text-[var(--contrast-muted)]">Base Location</p>
                    <p className="mt-1 text-sm font-medium text-[var(--contrast-text)]">
                      {profile.location}
                    </p>
                  </div>
                </div>
              </div>
            </SpotlightSurface>
          </DanceFloat>
        </RevealBlock>
      </div>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {activePortrait && lightboxIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${activePortrait.title} portrait viewer`}
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.2}}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md sm:p-8"
            onClick={() => setLightboxIndex(null)}
          >
            <motion.div
              initial={{opacity: 0, scale: 0.96}}
              animate={{opacity: 1, scale: 1}}
              exit={{opacity: 0, scale: 0.96}}
              transition={{duration: 0.25, ease: EASE_EDITORIAL}}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#0E0E11]"
            >
              <div className="flex items-center justify-between gap-4 border-b border-zinc-800 px-5 py-3.5">
                <div>
                  <p className="font-display text-base font-semibold text-white">
                    {profile.name}
                  </p>
                  <p className="text-xs font-mono text-zinc-400">
                    {lightboxIndex + 1} / {portraits.length}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close lightbox"
                  onClick={() => setLightboxIndex(null)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative flex flex-1 items-center justify-center bg-[#060608] p-4 sm:p-6">
                <img
                  src={activePortrait.src}
                  alt={activePortrait.caption}
                  referrerPolicy="no-referrer"
                  className="max-h-[64vh] w-auto rounded-xl object-contain"
                />

                <button
                  type="button"
                  aria-label="Previous portrait"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + portraits.length) % portraits.length
                    )
                  }
                  className="absolute top-1/2 left-3 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-zinc-700 bg-black/75 text-zinc-100 transition-all hover:scale-105 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  aria-label="Next portrait"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % portraits.length)
                  }
                  className="absolute top-1/2 right-3 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-zinc-700 bg-black/75 text-zinc-100 transition-all hover:scale-105 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
