import {AnimatePresence, motion, MotionConfig} from 'motion/react';
import {BellRing, X} from 'lucide-react';
import {useCallback, useEffect, useRef, useState} from 'react';
import {AdminPortalModal} from './components/AdminPortalModal';
import {ArchitectureVisualizer} from './components/ArchitectureVisualizer';
import {ContactSection} from './components/ContactSection';
import {ExperienceSection} from './components/ExperienceSection';
import {Footer} from './components/Footer';
import {HeroSection} from './components/HeroSection';
import {
  CustomPointerFollower,
  EASE_EDITORIAL,
  ScrollProgressBar,
  VelocityTicker,
} from './components/MotionPrimitives';
import {Navbar} from './components/Navbar';
import {
  OwnerAlertsModal,
  type DirectMessageItem,
  type OwnerSmtpConfig,
  type VisitItem,
} from './components/OwnerAlertsModal';
import {PortraitGalleryAndEducation} from './components/PortraitGalleryAndEducation';
import {ResumeModal} from './components/ResumeModal';
import {SkillsMatrix} from './components/SkillsMatrix';
import {TechVideoShowcase} from './components/TechVideoShowcase';
import {PortfolioProvider, usePortfolioData} from './context/PortfolioContext';

const VELOCITY_ITEMS_PRIMARY = [
  'ASP.NET Core .NET 9 & .NET 6',
  'Angular 14 & 17',
  'CQRS & MediatR',
  'Microsoft RulesEngine',
  'SQL Server & PostgreSQL Tuning',
  'Dental Claims Adjudication',
  'ZELIS ACH & Check Workflows',
  'JWT & RBAC Security',
];

const VELOCITY_ITEMS_SECONDARY = [
  'Entity Framework Core 7 & Dapper',
  'FluentValidation & xUnit',
  'iText 7 · Rotativa · EPPlus',
  'GitLab CI/CD & IIS',
  'Layered Monolith & Microservices',
  'Claude Code & Codex Workflows',
];

function detectDeviceLabel(): string {
  const ua = navigator.userAgent;
  let os = 'Desktop';
  if (/Android/i.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac OS X/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  let browser = 'Browser';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/Chrome\//i.test(ua)) browser = 'Chrome';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  else if (/Safari\//i.test(ua)) browser = 'Safari';

  return `${os} · ${browser}`;
}

let visitBeaconSent = false;

function PortfolioShell() {
  const {activeThemes, defaultThemeId} = usePortfolioData();
  const [resumeOpen, setResumeOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [skillFilterQuery, setSkillFilterQuery] = useState('');
  const [themeIndex, setThemeIndex] = useState(0);
  const [rippleKey, setRippleKey] = useState(0);

  // Owner session token stored strictly in React memory
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [visits, setVisits] = useState<VisitItem[]>([]);
  const [messages, setMessages] = useState<DirectMessageItem[]>([]);
  const [unreadVisits, setUnreadVisits] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [lastEmailStatus, setLastEmailStatus] = useState('');
  const [smtpConfig, setSmtpConfig] = useState<OwnerSmtpConfig | null>(null);
  const [liveToast, setLiveToast] = useState<string | null>(null);
  const prevCountsRef = useRef<{visits: number; messages: number} | null>(null);

  // Sync theme index whenever Admin configures a new default theme
  useEffect(() => {
    const idx = activeThemes.findIndex((t) => t.id === defaultThemeId);
    if (idx >= 0) {
      setThemeIndex(idx);
    }
  }, [defaultThemeId, activeThemes]);

  const activeTheme = activeThemes[themeIndex % activeThemes.length] ?? activeThemes[0];
  const {behavior} = activeTheme;

  useEffect(() => {
    const root = document.documentElement;
    for (const [key, value] of Object.entries(activeTheme.vars)) {
      root.style.setProperty(key, value);
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', activeTheme.vars['--canvas-bg'] || '#09090B');
    }
  }, [activeTheme]);

  // Notify Pranami automatically via email whenever someone opens or refreshes the page
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('owner') === '1') {
      setAlertsOpen(true);
      return;
    }
    if (params.get('admin') === '1') {
      setAdminOpen(true);
      return;
    }

    if (visitBeaconSent) return;
    visitBeaconSent = true;

    const referrerHost = document.referrer
      ? (() => {
          try {
            return new URL(document.referrer).hostname;
          } catch {
            return 'External Link';
          }
        })()
      : 'Direct Link';

    const screenInfo = `${window.innerWidth}x${window.innerHeight}`;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';
    const lang = navigator.language || 'Unknown';

    void fetch('/api/visits', {
      method: 'POST',
      keepalive: true,
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        page: `${window.location.pathname || '/'}${window.location.search || ''}`,
        referrer: referrerHost,
        device: detectDeviceLabel(),
        screen: screenInfo,
        timezone: tz,
        language: lang,
      }),
    }).catch(() => {});
  }, []);

  // Private keyboard shortcuts: Ctrl+Shift+O (Alerts Inbox), Ctrl+Shift+A (Admin Studio)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey) {
        const key = e.key.toLowerCase();
        if (key === 'o') {
          e.preventDefault();
          setAlertsOpen((prev) => !prev);
        } else if (key === 'a') {
          e.preventDefault();
          setAdminOpen((prev) => !prev);
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const refreshOwnerDashboard = useCallback(async (token: string) => {
    try {
      const resp = await fetch('/api/owner/dashboard', {
        headers: {Authorization: `Bearer ${token}`},
      });
      if (resp.status === 401) {
        setOwnerToken(null);
        return;
      }
      if (!resp.ok) return;
      const data = (await resp.json()) as {
        visits: VisitItem[];
        messages: DirectMessageItem[];
        unreadVisits: number;
        unreadMessages: number;
        lastEmailStatus?: string;
        smtpConfig?: OwnerSmtpConfig;
      };

      const prev = prevCountsRef.current;
      if (prev) {
        if (data.messages.length > prev.messages) {
          const latest = data.messages[0];
          const text = `New direct message from ${latest?.name || 'a visitor'}`;
          setLiveToast(text);
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            new Notification('Portfolio Direct Message', {body: text});
          }
        } else if (data.visits.length > prev.visits) {
          const latestVisit = data.visits[0];
          const text = `Someone is viewing your portfolio (${latestVisit?.device || 'Browser'})`;
          setLiveToast(text);
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            new Notification('Portfolio View Alert', {body: text});
          }
        }
      }

      prevCountsRef.current = {
        visits: data.visits.length,
        messages: data.messages.length,
      };
      setVisits(data.visits);
      setMessages(data.messages);
      setUnreadVisits(data.unreadVisits);
      setUnreadMessages(data.unreadMessages);
      setLastEmailStatus(data.lastEmailStatus || '');
      setSmtpConfig(data.smtpConfig || null);
    } catch {
      // Non-fatal
    }
  }, []);

  // Poll for live visitor & message alerts when owner inbox is unlocked
  useEffect(() => {
    if (!ownerToken) {
      prevCountsRef.current = null;
      return;
    }
    void refreshOwnerDashboard(ownerToken);
    const timer = setInterval(() => {
      void refreshOwnerDashboard(ownerToken);
    }, 10000);
    return () => clearInterval(timer);
  }, [ownerToken, refreshOwnerDashboard]);

  function handleCycleTheme() {
    setThemeIndex((prev) => (prev + 1) % activeThemes.length);
    setRippleKey((prev) => prev + 1);
  }

  function handleApplyDefaultTheme(themeId: string) {
    const idx = activeThemes.findIndex((t) => t.id === themeId);
    if (idx >= 0) {
      setThemeIndex(idx);
      setRippleKey((prev) => prev + 1);
    }
  }

  function handleSelectTechFilter(query: string) {
    setSkillFilterQuery(query);
    const el = document.getElementById('skills');
    if (el) {
      el.scrollIntoView({behavior: 'smooth'});
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[var(--canvas-bg)] text-[var(--canvas-text)] transition-colors duration-400">
        <ScrollProgressBar />
        <CustomPointerFollower />
        <Navbar
          themeIndex={themeIndex}
          onCycleTheme={handleCycleTheme}
          themes={activeThemes}
        />

        {/* Live Owner Notification Toast when logged in */}
        <AnimatePresence>
          {liveToast && (
            <motion.div
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: 16}}
              className="fixed right-5 bottom-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border border-[var(--accent)] bg-[var(--card-bg)] px-4 py-3 text-xs text-[var(--card-text)] shadow-2xl"
            >
              <BellRing className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <button
                type="button"
                onClick={() => {
                  setAlertsOpen(true);
                  setLiveToast(null);
                }}
                className="text-left font-semibold hover:text-[var(--accent)]"
              >
                {liveToast}
              </button>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setLiveToast(null)}
                className="ml-1 text-[var(--card-muted)] hover:text-[var(--card-text)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Kinetic Theme-Switch Ripple Flash radiating from the single dot near Contact */}
        <AnimatePresence>
          {rippleKey > 0 && (
            <motion.div
              key={rippleKey}
              aria-hidden="true"
              initial={{opacity: 0.28, scale: 0.85}}
              animate={{opacity: 0, scale: 1.45}}
              exit={{opacity: 0}}
              transition={{duration: 0.65, ease: EASE_EDITORIAL}}
              className="pointer-events-none fixed inset-0 z-30 origin-top-right bg-[radial-gradient(circle_at_90%_4%,var(--accent-soft),transparent_65%)]"
            />
          )}
        </AnimatePresence>

        <main>
          <HeroSection
            onOpenResumeModal={() => setResumeOpen(true)}
            onSelectTechFilter={handleSelectTechFilter}
            behavior={behavior}
            accentColor={activeTheme.dotColor}
          />

          <VelocityTicker
            items={VELOCITY_ITEMS_PRIMARY}
            baseVelocity={behavior.tickerVelocity}
          />

          <TechVideoShowcase onSelectTechFilter={handleSelectTechFilter} />

          <ExperienceSection
            defaultExpIndex={behavior.defaultExpIndex}
            danceAmplitude={behavior.danceAmplitude * 0.75}
            danceDuration={behavior.danceDuration * 1.15}
            videoReelMode={behavior.videoReelMode}
            accentColor={activeTheme.dotColor}
          />

          <ArchitectureVisualizer
            defaultSystem={behavior.defaultArchSystem}
            traceIntervalMs={behavior.archTraceMs}
            danceAmplitude={behavior.danceAmplitude * 0.65}
            danceDuration={behavior.danceDuration}
            videoReelMode={behavior.videoReelMode}
            accentColor={activeTheme.dotColor}
          />

          <VelocityTicker
            items={VELOCITY_ITEMS_SECONDARY}
            baseVelocity={-behavior.tickerVelocity * 0.9}
          />

          <SkillsMatrix
            externalQuery={skillFilterQuery}
            onClearExternalQuery={() => setSkillFilterQuery('')}
            defaultFilter={behavior.defaultSkillFilter}
            danceAmplitude={behavior.danceAmplitude * 0.6}
            danceDuration={behavior.danceDuration * 1.1}
          />

          <PortraitGalleryAndEducation
            defaultGalleryIdx={behavior.defaultGalleryIdx}
            danceAmplitude={behavior.danceAmplitude * 0.7}
            danceDuration={behavior.danceDuration * 1.15}
            videoReelMode={behavior.videoReelMode}
            accentColor={activeTheme.dotColor}
          />

          <ContactSection
            danceAmplitude={behavior.danceAmplitude}
            danceDuration={behavior.danceDuration}
            videoReelMode={behavior.videoReelMode}
            accentColor={activeTheme.dotColor}
          />
        </main>

        <Footer
          onOpenResumeModal={() => setResumeOpen(true)}
          onSelectTechFilter={handleSelectTechFilter}
          onOpenOwnerAlerts={() => setAlertsOpen(true)}
          onOpenAdmin={() => setAdminOpen(true)}
          videoReelMode={behavior.videoReelMode}
          accentColor={activeTheme.dotColor}
          danceAmplitude={behavior.danceAmplitude}
          danceDuration={behavior.danceDuration}
        />

        <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
        <OwnerAlertsModal
          open={alertsOpen}
          onClose={() => setAlertsOpen(false)}
          ownerToken={ownerToken}
          onSetOwnerToken={setOwnerToken}
          visits={visits}
          messages={messages}
          unreadVisits={unreadVisits}
          unreadMessages={unreadMessages}
          lastEmailStatus={lastEmailStatus}
          smtpConfig={smtpConfig}
          onRefreshDashboard={refreshOwnerDashboard}
        />
        <AdminPortalModal
          open={adminOpen}
          onClose={() => setAdminOpen(false)}
          ownerToken={ownerToken}
          onSetOwnerToken={setOwnerToken}
          onApplyDefaultTheme={handleApplyDefaultTheme}
          lastEmailStatus={lastEmailStatus}
          smtpConfig={smtpConfig}
          onRefreshDashboard={refreshOwnerDashboard}
        />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <PortfolioShell />
    </PortfolioProvider>
  );
}
