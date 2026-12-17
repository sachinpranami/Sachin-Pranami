import {ArrowDownToLine, ArrowUp, ArrowUpRight, FileText, Lock, Mail, MapPin, MessageCircle, Phone, SlidersHorizontal} from 'lucide-react';
import {motion} from 'motion/react';
import {usePortfolioData} from '../context/PortfolioContext';
import type {VideoReelMode} from '../data/themes';
import {AmbientTechVideoReel} from './AmbientTechVideoReel';
import {DanceFloat, MagneticWrap, SpotlightSurface} from './MotionPrimitives';
import {BrandMonogram, TechLogo, type TechKey} from './TechLogo';

const FOOTER_NAV = [
  {label: 'Overview', href: '#overview'},
  {label: '01. Experience', href: '#experience'},
  {label: '02. Architecture', href: '#architecture'},
  {label: '03. Skills Matrix', href: '#skills'},
  {label: '04. Studio Gallery', href: '#gallery'},
  {label: '05. Contact', href: '#contact'},
];

const FOOTER_STACK: Array<{key: TechKey; label: string; query: string}> = [
  {key: 'dotnet', label: '.NET 9 & ASP.NET Core', query: '.NET'},
  {key: 'angular', label: 'Angular 14 & 17', query: 'Angular'},
  {key: 'mediatr', label: 'CQRS & MediatR', query: 'CQRS'},
  {key: 'rulesengine', label: 'Microsoft RulesEngine', query: 'RulesEngine'},
  {key: 'sqlserver', label: 'SQL Server & Dapper', query: 'SQL Server'},
  {key: 'postgresql', label: 'PostgreSQL & EF Core', query: 'PostgreSQL'},
];

interface FooterProps {
  onOpenResumeModal: () => void;
  onSelectTechFilter: (query: string) => void;
  onOpenOwnerAlerts: () => void;
  onOpenAdmin: () => void;
  videoReelMode: VideoReelMode;
  accentColor: string;
  danceAmplitude?: number;
  danceDuration?: number;
}

export function Footer({
  onOpenResumeModal,
  onSelectTechFilter,
  onOpenOwnerAlerts,
  onOpenAdmin,
  videoReelMode,
  accentColor,
  danceAmplitude = 4,
  danceDuration = 4.2,
}: FooterProps) {
  const {profile} = usePortfolioData();

  function scrollToTop() {
    window.scrollTo({top: 0, behavior: 'smooth'});
  }

  return (
    <footer className="relative overflow-hidden border-t border-[var(--contrast-border)] bg-[var(--contrast-bg)] pt-14 pb-10 text-[var(--contrast-text)] transition-colors duration-400">
      <AmbientTechVideoReel
        mode={videoReelMode}
        variant="contrast"
        accentColor={accentColor}
        showPhotoReel={false}
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
        {/* Top Architectural Signature Banner */}
        <div className="flex flex-col justify-between gap-8 border-b border-[var(--contrast-border)] pb-10 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <a
              href="#overview"
              className="group inline-flex items-center gap-3 font-display text-2xl font-bold tracking-tight text-[var(--contrast-text)] transition-colors hover:text-[var(--accent)]"
            >
              <span className="transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                <BrandMonogram className="h-8 w-8" />
              </span>
              <span>{profile.name}</span>
            </a>
            <p className="mt-3 text-sm leading-relaxed text-[var(--contrast-muted)]">
              {profile.title} building scalable .NET 9 &amp; .NET 6 APIs, Angular applications,
              and high-performance SQL Server &amp; PostgreSQL backends.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <MagneticWrap strength={0.2}>
              <a
                href={profile.resumePdfUrl}
                download="Pranami_Sachin_Resume.pdf"
                className="group inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent)] px-4.5 py-2.5 text-xs font-semibold text-[var(--accent-fg)] transition-all duration-200 hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
              >
                <ArrowDownToLine className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                Download Resume PDF
              </a>
            </MagneticWrap>

            <MagneticWrap strength={0.18}>
              <button
                type="button"
                onClick={onOpenResumeModal}
                className="group inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--contrast-border)] bg-[var(--contrast-card-bg)]/85 px-4.5 py-2.5 text-xs font-semibold text-[var(--contrast-text)] transition-all duration-200 hover:border-[var(--accent)] whitespace-nowrap shrink-0"
              >
                <FileText className="h-4 w-4 text-[var(--accent)] transition-transform duration-200 group-hover:scale-110" />
                Interactive CV
              </button>
            </MagneticWrap>

            <MagneticWrap strength={0.2}>
              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Scroll back to top"
                className="group inline-flex h-[44px] w-[44px] items-center justify-center rounded-lg border border-[var(--contrast-border)] bg-[var(--contrast-card-bg)]/85 text-[var(--contrast-text)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <ArrowUp className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-1" />
              </button>
            </MagneticWrap>
          </div>
        </div>

        {/* Interactive 3-Column Footer Grid */}
        <div className="grid grid-cols-1 gap-8 py-10 md:grid-cols-12">
          {/* Column 1: Section Navigation */}
          <div className="md:col-span-3">
            <p className="text-xs font-mono font-medium text-[var(--accent)]">Explore Portfolio</p>
            <nav aria-label="Footer navigation" className="mt-4 flex flex-col gap-2.5">
              {FOOTER_NAV.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="group inline-flex items-center justify-between text-sm text-[var(--contrast-muted)] transition-all duration-200 hover:translate-x-1.5 hover:text-[var(--contrast-text)]"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:text-[var(--accent)]" />
                </a>
              ))}
            </nav>
          </div>

          {/* Column 2: Interactive Tech Stack Filter Shortcuts */}
          <div className="md:col-span-5">
            <p className="text-xs font-mono font-medium text-[var(--accent)]">
              Core Technology Shortcuts
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {FOOTER_STACK.map((item, idx) => (
                <DanceFloat
                  key={item.key}
                  active
                  delay={idx * 0.14}
                  amplitude={danceAmplitude * 0.35}
                  rotateAmp={0.3}
                  duration={danceDuration}
                >
                  <motion.button
                    type="button"
                    onClick={() => onSelectTechFilter(item.query)}
                    whileHover={{y: -3, scale: 1.02}}
                    whileTap={{scale: 0.97}}
                    className="group flex w-full items-center gap-2.5 rounded-xl border border-[var(--contrast-border)] bg-[var(--contrast-card-bg)]/80 px-3 py-2.5 text-left transition-colors duration-200 hover:border-[var(--accent)]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--contrast-border)] bg-[var(--contrast-bg)] text-[var(--contrast-text)] transition-transform duration-200 group-hover:scale-110 group-hover:text-[var(--accent)]">
                      <TechLogo tech={item.key} className="h-4 w-4" />
                    </span>
                    <span className="truncate text-xs font-semibold text-[var(--contrast-text)]">
                      {item.label}
                    </span>
                  </motion.button>
                </DanceFloat>
              ))}
            </div>
          </div>

          {/* Column 3: Direct Contact Card */}
          <div className="md:col-span-4">
            <p className="text-xs font-mono font-medium text-[var(--accent)]">Direct Channels</p>
            <SpotlightSurface variant="contrast" hoverLift={-3} className="mt-4 p-5">
              <div className="space-y-3.5 text-xs">
                <a
                  href={`mailto:${profile.email}`}
                  className="group flex items-center gap-3 text-[var(--contrast-text)] transition-colors hover:text-[var(--accent)]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[var(--accent)] transition-transform duration-200 group-hover:scale-110" />
                  <span className="truncate font-medium">{profile.email}</span>
                </a>
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                  className="group flex items-center gap-3 tabular-nums text-[var(--contrast-text)] transition-colors hover:text-[var(--accent)]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[var(--accent)] transition-transform duration-200 group-hover:scale-110" />
                  <span className="font-medium">{profile.phone}</span>
                </a>
                <div className="flex items-center gap-3 text-[var(--contrast-muted)]">
                  <MapPin className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>{profile.location}</span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[var(--contrast-border)] pt-4 text-xs font-semibold">
                <a
                  href={`https://wa.me/${profile.phone.replace(/\D/g, '')}?text=${encodeURIComponent('Hello Sachin! I visited your .NET & Angular developer portfolio and would like to connect.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 text-emerald-400 transition-colors hover:text-emerald-300"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-[var(--contrast-text)] transition-colors hover:text-[var(--accent)]"
                >
                  LinkedIn
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
                <a
                  href={profile.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-[var(--contrast-text)] transition-colors hover:text-[var(--accent)]"
                >
                  Live Vercel
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </SpotlightSurface>
          </div>
        </div>

        {/* Quiet Bottom Copyright Strip */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-[var(--contrast-border)] pt-6 text-xs text-[var(--contrast-muted)] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {profile.name}. Full-Stack Software Engineer.
          </p>
          <div className="flex items-center gap-2">
            <p className="font-mono text-[11px]">
              Modasa, Gujarat, India · Full-Stack .NET &amp; Angular Engineer
            </p>
            <button
              type="button"
              onClick={onOpenOwnerAlerts}
              title="Owner Inbox & Alerts (Ctrl+Shift+O)"
              aria-label="Open owner inbox"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--contrast-muted)]/60 transition-colors hover:bg-[var(--contrast-card-bg)] hover:text-[var(--accent)]"
            >
              <Lock className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              title="Portfolio Admin Login (Ctrl+Shift+A)"
              aria-label="Open portfolio admin panel"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--contrast-muted)]/60 transition-colors hover:bg-[var(--contrast-card-bg)] hover:text-[var(--accent)]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
