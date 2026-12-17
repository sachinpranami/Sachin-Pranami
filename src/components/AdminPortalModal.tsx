import {AnimatePresence, motion} from 'motion/react';
import {
  Briefcase,
  Check,
  Copy,
  Image as ImageIcon,
  Layers,
  Lock,
  LogOut,
  Mail,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {usePortfolioData} from '../context/PortfolioContext';
import type {ExperienceItem, PortraitItem, SkillDomain} from '../data/resumeData';
import {EASE_EDITORIAL} from './MotionPrimitives';
import type {OwnerSmtpConfig} from './OwnerAlertsModal';

type AdminTab = 'profile' | 'experience' | 'skills' | 'images' | 'themes' | 'mail';

interface AdminStatus {
  configuredViaEnv: boolean;
  claimed: boolean;
  smtpSource?: 'env' | 'saved' | 'none';
  persistentCloud?: boolean;
  isServerless?: boolean;
  emailChannels?: {
    smtp: boolean;
    webhook: boolean;
    telegram: boolean;
  };
}

interface AdminPortalModalProps {
  open: boolean;
  onClose: () => void;
  ownerToken: string | null;
  onSetOwnerToken: (token: string | null) => void;
  onApplyDefaultTheme: (themeId: string) => void;
  lastEmailStatus?: string;
  smtpConfig?: OwnerSmtpConfig | null;
  onRefreshDashboard?: (token: string) => Promise<void>;
}

async function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxDim = 1080;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function AdminPortalModal({
  open,
  onClose,
  ownerToken,
  onSetOwnerToken,
  onApplyDefaultTheme,
  lastEmailStatus,
  smtpConfig,
  onRefreshDashboard,
}: AdminPortalModalProps) {
  const {
    profile,
    experiences,
    skillDomains,
    portraits,
    allThemes,
    defaultThemeId,
    enabledThemeIds,
    saveAdminContent,
    resetAdminContent,
  } = usePortfolioData();

  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [loginEmail, setLoginEmail] = useState('sachinpranami92@gmail.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('profile');
  const [draftProfile, setDraftProfile] = useState(profile);
  const [draftExperiences, setDraftExperiences] = useState<ExperienceItem[]>(experiences);
  const [draftSkills, setDraftSkills] = useState<SkillDomain[]>(skillDomains);
  const [draftPortraits, setDraftPortraits] = useState<PortraitItem[]>(portraits);
  const [draftDefaultThemeId, setDraftDefaultThemeId] = useState(defaultThemeId);
  const [draftEnabledThemes, setDraftEnabledThemes] = useState<string[]>(enabledThemeIds);

  const [bulkCompany, setBulkCompany] = useState(experiences[0]?.company || 'Pranam IT Solution');
  const [newSkillInputs, setNewSkillInputs] = useState<Record<string, string>>({});
  const [newHighlightInputs, setNewHighlightInputs] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [saveError, setSaveError] = useState('');

  // Mail & Alerts state
  const [smtpUserInput, setSmtpUserInput] = useState('sachinpranami92@gmail.com');
  const [smtpPassInput, setSmtpPassInput] = useState('');
  const [notifyToInput, setNotifyToInput] = useState('sachinpranami92@gmail.com');
  const [savingSmtp, setSavingSmtp] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [mailNotice, setMailNotice] = useState('');
  const [copiedEnvTemplate, setCopiedEnvTemplate] = useState(false);

  const loadStatus = useCallback(async () => {
    try {
      const resp = await fetch('/api/owner/status');
      if (resp.ok) {
        const data = (await resp.json()) as AdminStatus;
        setStatus(data);
      }
    } catch {
      // Ignore network error
    }
  }, []);

  useEffect(() => {
    if (smtpConfig?.smtpUser) setSmtpUserInput(smtpConfig.smtpUser);
    if (smtpConfig?.notifyTo) setNotifyToInput(smtpConfig.notifyTo);
  }, [smtpConfig]);

  useEffect(() => {
    if (!open) return;
    void loadStatus();
    setDraftProfile(profile);
    setDraftExperiences(experiences);
    setDraftSkills(skillDomains);
    setDraftPortraits(portraits);
    setDraftDefaultThemeId(defaultThemeId);
    setDraftEnabledThemes(enabledThemeIds);
    setBulkCompany(experiences[0]?.company || 'Pranam IT Solution');
    setSaveNotice('');
    setSaveError('');
    setMailNotice('');
  }, [open, profile, experiences, skillDomains, portraits, defaultThemeId, enabledThemeIds, loadStatus]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const needsFirstRunSetup = Boolean(status && !status.configuredViaEnv && !status.claimed);

  async function handleClaim(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    if (!loginEmail.trim().includes('@')) {
      setAuthError('Please enter a valid admin email address.');
      return;
    }
    if (loginPassword.trim().length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (loginPassword !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthLoading(true);
    try {
      const resp = await fetch('/api/owner/claim', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword.trim(),
        }),
      });
      const data = (await resp.json()) as {token?: string; error?: string};
      if (!resp.ok || !data.token) {
        setAuthError(data.error || 'Could not save admin credentials.');
        await loadStatus();
      } else {
        setLoginPassword('');
        setConfirmPassword('');
        onSetOwnerToken(data.token);
      }
    } catch {
      setAuthError('Unable to reach server API.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setAuthError('Please enter both your email and password.');
      return;
    }

    setAuthLoading(true);
    try {
      const resp = await fetch('/api/owner/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword.trim(),
        }),
      });
      const data = (await resp.json()) as {token?: string; error?: string};
      if (!resp.ok || !data.token) {
        setAuthError(data.error || 'Invalid email or password.');
      } else {
        setLoginPassword('');
        onSetOwnerToken(data.token);
      }
    } catch {
      setAuthError('Unable to reach server API.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSaveAll() {
    if (!ownerToken) return;
    setSaving(true);
    setSaveNotice('');
    setSaveError('');

    const normalizedExps = draftExperiences.map((exp, idx) => ({
      ...exp,
      index: String(idx + 1).padStart(2, '0'),
    }));

    const result = await saveAdminContent(ownerToken, {
      profile: draftProfile,
      experiences: normalizedExps,
      skillDomains: draftSkills,
      portraits: draftPortraits,
      defaultThemeId: draftDefaultThemeId,
      enabledThemeIds:
        draftEnabledThemes.length > 0 ? draftEnabledThemes : allThemes.map((t) => t.id),
    });

    if (result.ok) {
      onApplyDefaultTheme(draftDefaultThemeId);
      setSaveNotice('All portfolio changes saved and live across the entire website.');
    } else {
      setSaveError(result.error || 'Could not save changes.');
    }
    setSaving(false);
  }

  async function handleResetAll() {
    if (!ownerToken) return;
    setSaving(true);
    setSaveNotice('');
    setSaveError('');
    const res = await resetAdminContent(ownerToken);
    if (res.ok) {
      setSaveNotice('Portfolio reset back to original defaults.');
    } else {
      setSaveError(res.error || 'Failed to reset.');
    }
    setSaving(false);
  }

  function handleApplyCompanyToAll() {
    const trimmed = bulkCompany.trim();
    if (!trimmed) return;
    setDraftExperiences((prev) => prev.map((exp) => ({...exp, company: trimmed})));
    setSaveNotice(`Updated company to "${trimmed}" across all experience cards. Click Save All Changes to publish.`);
  }

  function handleAddExperience() {
    const nextIdx = String(draftExperiences.length + 1).padStart(2, '0');
    const nowYear = new Date().getFullYear();
    const nowMonth = new Date().getMonth() + 1;
    setDraftExperiences((prev) => [
      {
        id: `exp-${Date.now()}`,
        index: nextIdx,
        role: 'Senior Full-Stack Engineer (.NET & Angular)',
        company: bulkCompany.trim() || 'New Company',
        period: 'Present',
        startYear: nowYear,
        startMonth: nowMonth,
        projectTitle: 'Enterprise Platform',
        projectContext: '.NET Core · Angular · Cloud APIs',
        summary: 'Architecting scalable backend services and modern Angular web interfaces.',
        highlights: ['Design REST APIs and tune database performance.'],
        stack: ['C#', '.NET 9', 'Angular', 'SQL Server'],
        techLogos: ['dotnet', 'angular', 'csharp', 'sqlserver'],
        portrait: draftPortraits[0]?.src || '/assets/aistudio/image_67e03632.png',
        portraitAlt: 'Pranami Sachin portrait',
      },
      ...prev,
    ]);
  }

  async function handlePortraitFileUpload(idx: number, file: File | undefined) {
    if (!file) return;
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setDraftPortraits((prev) =>
        prev.map((item, i) => (i === idx ? {...item, src: compressed} : item))
      );
      setSaveNotice('Image loaded! Click Save All Changes to apply it across the website.');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to load image.');
    }
  }

  async function handleAddNewPortraitFile(file: File | undefined) {
    if (!file) return;
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setDraftPortraits((prev) => [
        ...prev,
        {
          id: `portrait-${Date.now()}`,
          src: compressed,
          title: 'Studio Portrait',
          caption: 'Pranami Sachin portfolio portrait',
          framing: 'Studio · Monochrome',
          aspectClass: 'aspect-[3/4]',
        },
      ]);
      setSaveNotice('New image added! Click Save All Changes to publish.');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to load image.');
    }
  }

  async function handleSaveSmtp(e: React.FormEvent) {
    e.preventDefault();
    if (!ownerToken) return;
    setSavingSmtp(true);
    setMailNotice('');
    setSaveError('');
    try {
      const resp = await fetch('/api/owner/smtp-config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({
          smtpUser: smtpUserInput.trim(),
          smtpPass: smtpPassInput.trim(),
          notifyTo: notifyToInput.trim(),
        }),
      });
      const data = (await resp.json()) as {ok?: boolean; notifyTo?: string; error?: string};
      if (resp.ok && data.ok) {
        setSmtpPassInput('');
        setMailNotice(`Gmail connected & test email delivered to ${data.notifyTo}.`);
        await Promise.all([
          loadStatus(),
          onRefreshDashboard ? onRefreshDashboard(ownerToken) : Promise.resolve(),
        ]);
      } else {
        setSaveError(data.error || 'Could not verify Gmail credentials.');
      }
    } catch {
      setSaveError('Unable to reach server API.');
    } finally {
      setSavingSmtp(false);
    }
  }

  async function handleSendTestEmail() {
    if (!ownerToken) return;
    setTestingEmail(true);
    setMailNotice('');
    setSaveError('');
    try {
      const resp = await fetch('/api/owner/test-email', {
        method: 'POST',
        headers: {Authorization: `Bearer ${ownerToken}`},
      });
      const data = (await resp.json()) as {ok?: boolean; to?: string; error?: string};
      if (resp.ok && data.ok) {
        setMailNotice(`Test email sent cleanly to ${data.to}.`);
        if (onRefreshDashboard) await onRefreshDashboard(ownerToken);
      } else {
        setSaveError(data.error || 'Could not send test email.');
      }
    } catch {
      setSaveError('Unable to reach server API.');
    } finally {
      setTestingEmail(false);
    }
  }

  async function handleDisconnectSmtp() {
    if (!ownerToken) return;
    setSavingSmtp(true);
    setMailNotice('');
    setSaveError('');
    try {
      const resp = await fetch('/api/owner/smtp-config', {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${ownerToken}`},
      });
      if (resp.ok) {
        setMailNotice('Saved Gmail SMTP credentials removed.');
        await Promise.all([
          loadStatus(),
          onRefreshDashboard ? onRefreshDashboard(ownerToken) : Promise.resolve(),
        ]);
      }
    } catch {
      setSaveError('Unable to reach server API.');
    } finally {
      setSavingSmtp(false);
    }
  }

  async function handleCopyVercelEnvTemplate() {
    const template = [
      'SMTP_USER=sachinpranami92@gmail.com',
      'SMTP_PASS=<your-16-char-google-app-password>',
      'NOTIFY_EMAIL=sachinpranami92@gmail.com',
      'ADMIN_EMAIL=sachinpranami92@gmail.com',
      'ADMIN_PASSCODE=<your-admin-password>',
    ].join('\n');
    try {
      await navigator.clipboard.writeText(template);
      setCopiedEnvTemplate(true);
      setTimeout(() => setCopiedEnvTemplate(false), 2000);
    } catch {
      // Ignore clipboard restriction
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio Admin Panel"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.2}}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{opacity: 0, y: 18, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 18, scale: 0.98}}
            transition={{duration: 0.24, ease: EASE_EDITORIAL}}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--card-text)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--card-border)] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] text-[var(--accent)]">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--card-text)]">
                    Portfolio Admin Studio
                  </h2>
                  <p className="text-xs font-mono text-[var(--card-muted)]">
                    Manage skills, experience, company, profile summary, photos &amp; color themes
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {ownerToken && (
                  <>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleSaveAll()}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-60"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {saving ? 'Saving...' : 'Save All Changes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetOwnerToken(null)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-xs font-semibold text-[var(--card-text)] hover:border-[var(--accent)]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </>
                )}
                <button
                  type="button"
                  aria-label="Close admin panel"
                  onClick={onClose}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] text-[var(--card-text)] hover:border-[var(--accent)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="overflow-y-auto p-5 sm:p-6">
              {!ownerToken ? (
                <div className="mx-auto max-w-md py-6">
                  <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-6">
                    <div className="flex items-center gap-2.5 text-[var(--accent)]">
                      <Lock className="h-5 w-5" />
                      <h3 className="font-display text-lg font-bold text-[var(--card-text)]">
                        {needsFirstRunSetup
                          ? 'Create Admin Credentials'
                          : 'Admin Credential Sign In'}
                      </h3>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[var(--card-muted)]">
                      {needsFirstRunSetup
                        ? 'Set your admin email and password to manage skills, experience, company details, portraits, and themes.'
                        : 'Enter your admin email and password to open the portfolio editor.'}
                    </p>

                    <form
                      onSubmit={needsFirstRunSetup ? handleClaim : handleLogin}
                      className="mt-5 space-y-4"
                    >
                      <div>
                        <label
                          htmlFor="admin-email"
                          className="block text-xs font-mono text-[var(--card-muted)]"
                        >
                          Admin Email
                        </label>
                        <input
                          id="admin-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="sachinpranami92@gmail.com"
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3.5 text-sm text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="admin-password"
                          className="block text-xs font-mono text-[var(--card-muted)]"
                        >
                          Password
                        </label>
                        <input
                          id="admin-password"
                          type="password"
                          required
                          autoComplete={needsFirstRunSetup ? 'new-password' : 'current-password'}
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="Enter admin password"
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3.5 text-sm text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>

                      {needsFirstRunSetup && (
                        <div>
                          <label
                            htmlFor="admin-password-confirm"
                            className="block text-xs font-mono text-[var(--card-muted)]"
                          >
                            Confirm Password
                          </label>
                          <input
                            id="admin-password-confirm"
                            type="password"
                            required
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter password"
                            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3.5 text-sm text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                          />
                        </div>
                      )}

                      {authError && (
                        <p className="text-xs font-semibold text-red-500">{authError}</p>
                      )}

                      <button
                        type="submit"
                        disabled={authLoading}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--btn-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--btn-text)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] disabled:opacity-60"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        {authLoading
                          ? 'Verifying...'
                          : needsFirstRunSetup
                            ? 'Save Credentials & Enter Admin'
                            : 'Sign In to Admin'}
                      </button>
                    </form>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Status Notice */}
                  {(saveNotice || saveError) && (
                    <div
                      className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
                        saveError
                          ? 'border-red-500/40 bg-red-500/10 text-red-400'
                          : 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--card-text)]'
                      }`}
                    >
                      {saveError || saveNotice}
                    </div>
                  )}

                  {/* Admin Navigation Tabs */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--card-border)] pb-4">
                    <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-1">
                      {(
                        [
                          {id: 'profile', label: 'Profile & Summary', Icon: User},
                          {id: 'experience', label: 'Experience & Company', Icon: Briefcase},
                          {id: 'skills', label: 'Skills', Icon: Layers},
                          {id: 'images', label: 'Images', Icon: ImageIcon},
                          {id: 'themes', label: `Themes (${allThemes.length})`, Icon: Palette},
                          {id: 'mail', label: 'Mail & Alerts', Icon: Mail},
                        ] as const
                      ).map(({id, label, Icon}) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setActiveTab(id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                            activeTab === id
                              ? 'bg-[var(--btn-bg)] text-[var(--btn-text)]'
                              : 'text-[var(--card-muted)] hover:text-[var(--card-text)]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleResetAll()}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-xs font-semibold text-[var(--card-muted)] hover:border-red-500 hover:text-red-400"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Defaults
                    </button>
                  </div>

                  {/* TAB 1: PROFILE & SUMMARY */}
                  {activeTab === 'profile' && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-mono text-[var(--card-muted)]">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={draftProfile.name}
                          onChange={(e) =>
                            setDraftProfile({...draftProfile, name: e.target.value})
                          }
                          className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-sm text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-[var(--card-muted)]">
                          Professional Title
                        </label>
                        <input
                          type="text"
                          value={draftProfile.title}
                          onChange={(e) =>
                            setDraftProfile({...draftProfile, title: e.target.value})
                          }
                          className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-sm text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-[var(--card-muted)]">
                          Email
                        </label>
                        <input
                          type="email"
                          value={draftProfile.email}
                          onChange={(e) =>
                            setDraftProfile({...draftProfile, email: e.target.value})
                          }
                          className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-sm text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-[var(--card-muted)]">
                          Phone / WhatsApp Number
                        </label>
                        <input
                          type="text"
                          value={draftProfile.phone}
                          onChange={(e) =>
                            setDraftProfile({...draftProfile, phone: e.target.value})
                          }
                          className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-sm text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-[var(--card-muted)]">
                          Location
                        </label>
                        <input
                          type="text"
                          value={draftProfile.location}
                          onChange={(e) =>
                            setDraftProfile({...draftProfile, location: e.target.value})
                          }
                          className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-sm text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-[var(--card-muted)]">
                          LinkedIn URL
                        </label>
                        <input
                          type="url"
                          value={draftProfile.linkedinUrl}
                          onChange={(e) =>
                            setDraftProfile({...draftProfile, linkedinUrl: e.target.value})
                          }
                          className="mt-1 min-h-[40px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-sm text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-mono text-[var(--card-muted)]">
                          Hero Profile Summary
                        </label>
                        <textarea
                          rows={4}
                          value={draftProfile.summary}
                          onChange={(e) =>
                            setDraftProfile({...draftProfile, summary: e.target.value})
                          }
                          className="mt-1 w-full rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] p-3 text-sm leading-relaxed text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* TAB 2: EXPERIENCE & COMPANY */}
                  {activeTab === 'experience' && (
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-4">
                        <div className="min-w-[220px] flex-1">
                          <label className="block text-xs font-mono text-[var(--card-muted)]">
                            Quick Change Company Name Across All Experience Cards
                          </label>
                          <input
                            type="text"
                            value={bulkCompany}
                            onChange={(e) => setBulkCompany(e.target.value)}
                            placeholder="Company name"
                            className="mt-1.5 min-h-[38px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3 text-sm text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleApplyCompanyToAll}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-3.5 text-xs font-semibold text-[var(--card-text)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
                        >
                          Apply Company Everywhere
                        </button>
                        <button
                          type="button"
                          onClick={handleAddExperience}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--btn-bg)] px-3.5 text-xs font-semibold text-[var(--btn-text)] hover:bg-[var(--accent)]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add Experience
                        </button>
                      </div>

                      {draftExperiences.map((exp, idx) => (
                        <div
                          key={exp.id}
                          className="space-y-3 rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border)] pb-3">
                            <span className="font-mono text-xs font-bold text-[var(--accent)]">
                              Chapter #{idx + 1} — {exp.role}
                            </span>
                            {draftExperiences.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setDraftExperiences((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-[var(--card-border)] px-2.5 py-1 text-xs font-semibold text-red-400 hover:border-red-500"
                              >
                                <Trash2 className="h-3 w-3" />
                                Remove
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                              <label className="block text-[11px] font-mono text-[var(--card-muted)]">
                                Role Title
                              </label>
                              <input
                                type="text"
                                value={exp.role}
                                onChange={(e) =>
                                  setDraftExperiences((prev) =>
                                    prev.map((item, i) =>
                                      i === idx ? {...item, role: e.target.value} : item
                                    )
                                  )
                                }
                                className="mt-1 min-h-[36px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 text-xs text-[var(--card-text)]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-mono text-[var(--card-muted)]">
                                Company Name
                              </label>
                              <input
                                type="text"
                                value={exp.company}
                                onChange={(e) =>
                                  setDraftExperiences((prev) =>
                                    prev.map((item, i) =>
                                      i === idx ? {...item, company: e.target.value} : item
                                    )
                                  )
                                }
                                className="mt-1 min-h-[36px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 text-xs text-[var(--card-text)]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-mono text-[var(--card-muted)]">
                                Period Label
                              </label>
                              <input
                                type="text"
                                value={exp.period}
                                onChange={(e) =>
                                  setDraftExperiences((prev) =>
                                    prev.map((item, i) =>
                                      i === idx ? {...item, period: e.target.value} : item
                                    )
                                  )
                                }
                                className="mt-1 min-h-[36px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 text-xs text-[var(--card-text)]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-mono text-[var(--card-muted)]">
                                Project Title
                              </label>
                              <input
                                type="text"
                                value={exp.projectTitle}
                                onChange={(e) =>
                                  setDraftExperiences((prev) =>
                                    prev.map((item, i) =>
                                      i === idx ? {...item, projectTitle: e.target.value} : item
                                    )
                                  )
                                }
                                className="mt-1 min-h-[36px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 text-xs text-[var(--card-text)]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-mono text-[var(--card-muted)]">
                                Start Year / Month
                              </label>
                              <div className="mt-1 flex gap-2">
                                <input
                                  type="number"
                                  min={2015}
                                  max={2035}
                                  value={exp.startYear}
                                  onChange={(e) =>
                                    setDraftExperiences((prev) =>
                                      prev.map((item, i) =>
                                        i === idx
                                          ? {...item, startYear: Number(e.target.value) || 2023}
                                          : item
                                      )
                                    )
                                  }
                                  className="min-h-[36px] w-1/2 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2 text-xs text-[var(--card-text)]"
                                />
                                <input
                                  type="number"
                                  min={1}
                                  max={12}
                                  value={exp.startMonth}
                                  onChange={(e) =>
                                    setDraftExperiences((prev) =>
                                      prev.map((item, i) =>
                                        i === idx
                                          ? {...item, startMonth: Number(e.target.value) || 1}
                                          : item
                                      )
                                    )
                                  }
                                  className="min-h-[36px] w-1/2 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2 text-xs text-[var(--card-text)]"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-[11px] font-mono text-[var(--card-muted)]">
                                Portrait Image
                              </label>
                              <select
                                value={exp.portrait}
                                onChange={(e) =>
                                  setDraftExperiences((prev) =>
                                    prev.map((item, i) =>
                                      i === idx ? {...item, portrait: e.target.value} : item
                                    )
                                  )
                                }
                                className="mt-1 min-h-[36px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2 text-xs text-[var(--card-text)]"
                              >
                                {draftPortraits.map((p, pIdx) => (
                                  <option key={p.id} value={p.src}>
                                    Portrait #{pIdx + 1}: {p.title}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-mono text-[var(--card-muted)]">
                              Summary
                            </label>
                            <textarea
                              rows={2}
                              value={exp.summary}
                              onChange={(e) =>
                                setDraftExperiences((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? {...item, summary: e.target.value} : item
                                  )
                                )
                              }
                              className="mt-1 w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] p-2.5 text-xs text-[var(--card-text)]"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-mono text-[var(--card-muted)]">
                              Stack Tags (comma separated)
                            </label>
                            <input
                              type="text"
                              value={exp.stack.join(', ')}
                              onChange={(e) =>
                                setDraftExperiences((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          stack: e.target.value
                                            .split(',')
                                            .map((s) => s.trim())
                                            .filter(Boolean),
                                        }
                                      : item
                                  )
                                )
                              }
                              className="mt-1 min-h-[36px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 text-xs text-[var(--card-text)]"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-mono text-[var(--card-muted)]">
                              Key Highlights
                            </label>
                            <div className="mt-1.5 space-y-1.5">
                              {exp.highlights.map((bullet, bIdx) => (
                                <div key={`${exp.id}-b-${bIdx}`} className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={bullet}
                                    onChange={(e) =>
                                      setDraftExperiences((prev) =>
                                        prev.map((item, i) =>
                                          i === idx
                                            ? {
                                                ...item,
                                                highlights: item.highlights.map((h, hi) =>
                                                  hi === bIdx ? e.target.value : h
                                                ),
                                              }
                                            : item
                                        )
                                      )
                                    }
                                    className="min-h-[34px] flex-1 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 text-xs text-[var(--card-text)]"
                                  />
                                  <button
                                    type="button"
                                    aria-label="Remove highlight"
                                    onClick={() =>
                                      setDraftExperiences((prev) =>
                                        prev.map((item, i) =>
                                          i === idx
                                            ? {
                                                ...item,
                                                highlights: item.highlights.filter(
                                                  (_, hi) => hi !== bIdx
                                                ),
                                              }
                                            : item
                                        )
                                      )
                                    }
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--card-border)] text-red-400 hover:border-red-500"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ))}
                              <div className="flex items-center gap-2 pt-1">
                                <input
                                  type="text"
                                  value={newHighlightInputs[exp.id] || ''}
                                  onChange={(e) =>
                                    setNewHighlightInputs((prev) => ({
                                      ...prev,
                                      [exp.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Add new bullet highlight..."
                                  className="min-h-[34px] flex-1 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 text-xs text-[var(--card-text)]"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const txt = (newHighlightInputs[exp.id] || '').trim();
                                    if (!txt) return;
                                    setDraftExperiences((prev) =>
                                      prev.map((item, i) =>
                                        i === idx
                                          ? {...item, highlights: [...item.highlights, txt]}
                                          : item
                                      )
                                    );
                                    setNewHighlightInputs((prev) => ({...prev, [exp.id]: ''}));
                                  }}
                                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[var(--btn-bg)] px-3 text-xs font-semibold text-[var(--btn-text)]"
                                >
                                  <Plus className="h-3 w-3" />
                                  Add
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB 3: SKILLS */}
                  {activeTab === 'skills' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-[var(--card-muted)]">
                          Add new skills or click any skill chip to remove it. Changes update the
                          Skills section and CV modal across your site.
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftSkills((prev) => [
                              ...prev,
                              {
                                id: `skill-cat-${Date.now()}`,
                                group: 'backend',
                                icon: 'dotnet',
                                category: 'New Skill Domain',
                                items: ['C#', '.NET'],
                              },
                            ])
                          }
                          className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-[var(--btn-bg)] px-3 text-xs font-semibold text-[var(--btn-text)] hover:bg-[var(--accent)]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add Skill Domain
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {draftSkills.map((domain, idx) => (
                          <div
                            key={domain.id}
                            className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-4"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <input
                                  type="text"
                                  value={domain.category}
                                  onChange={(e) =>
                                    setDraftSkills((prev) =>
                                      prev.map((d, i) =>
                                        i === idx ? {...d, category: e.target.value} : d
                                      )
                                    )
                                  }
                                  className="min-h-[34px] flex-1 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 text-xs font-bold text-[var(--card-text)]"
                                />
                                <select
                                  value={domain.group}
                                  onChange={(e) =>
                                    setDraftSkills((prev) =>
                                      prev.map((d, i) =>
                                        i === idx
                                          ? {
                                              ...d,
                                              group: e.target.value as SkillDomain['group'],
                                            }
                                          : d
                                      )
                                    )
                                  }
                                  className="min-h-[34px] rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2 text-xs text-[var(--card-text)]"
                                >
                                  <option value="backend">Backend</option>
                                  <option value="frontend">Frontend</option>
                                  <option value="security">Security</option>
                                  <option value="devops">DevOps</option>
                                </select>
                                {draftSkills.length > 1 && (
                                  <button
                                    type="button"
                                    aria-label={`Delete ${domain.category}`}
                                    onClick={() =>
                                      setDraftSkills((prev) => prev.filter((_, i) => i !== idx))
                                    }
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--card-border)] text-red-400 hover:border-red-500"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>

                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {domain.items.map((skill, sIdx) => (
                                  <button
                                    key={`${domain.id}-${sIdx}-${skill}`}
                                    type="button"
                                    onClick={() =>
                                      setDraftSkills((prev) =>
                                        prev.map((d, i) =>
                                          i === idx
                                            ? {
                                                ...d,
                                                items: d.items.filter((_, si) => si !== sIdx),
                                              }
                                            : d
                                        )
                                      )
                                    }
                                    title="Click to remove skill"
                                    className="inline-flex items-center gap-1 rounded-md border border-[var(--card-border)] bg-[var(--card-bg)] px-2 py-1 text-xs text-[var(--card-text)] transition-colors hover:border-red-500 hover:text-red-400"
                                  >
                                    <span>{skill}</span>
                                    <X className="h-3 w-3 opacity-60" />
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 border-t border-[var(--card-border)] pt-3">
                              <input
                                type="text"
                                value={newSkillInputs[domain.id] || ''}
                                onChange={(e) =>
                                  setNewSkillInputs((prev) => ({
                                    ...prev,
                                    [domain.id]: e.target.value,
                                  }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const val = (newSkillInputs[domain.id] || '').trim();
                                    if (!val) return;
                                    setDraftSkills((prev) =>
                                      prev.map((d, i) =>
                                        i === idx ? {...d, items: [...d.items, val]} : d
                                      )
                                    );
                                    setNewSkillInputs((prev) => ({...prev, [domain.id]: ''}));
                                  }
                                }}
                                placeholder="Add skill (e.g. Docker, Azure)..."
                                className="min-h-[34px] flex-1 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 text-xs text-[var(--card-text)]"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const val = (newSkillInputs[domain.id] || '').trim();
                                  if (!val) return;
                                  setDraftSkills((prev) =>
                                    prev.map((d, i) =>
                                      i === idx ? {...d, items: [...d.items, val]} : d
                                    )
                                  );
                                  setNewSkillInputs((prev) => ({...prev, [domain.id]: ''}));
                                }}
                                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[var(--btn-bg)] px-3 text-xs font-semibold text-[var(--btn-text)] hover:bg-[var(--accent)]"
                              >
                                <Plus className="h-3 w-3" />
                                Add
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 4: IMAGES & PORTRAITS */}
                  {activeTab === 'images' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-[var(--card-muted)]">
                          Replace or add portfolio portraits used in the Hero Deck, Gallery, and
                          Experience cards. Upload from your device or paste any image path/URL.
                        </p>
                        <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--btn-bg)] px-3.5 text-xs font-semibold text-[var(--btn-text)] hover:bg-[var(--accent)]">
                          <Upload className="h-3.5 w-3.5" />
                          Upload New Portrait
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(e) => void handleAddNewPortraitFile(e.target.files?.[0])}
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        {draftPortraits.map((portrait, idx) => (
                          <div
                            key={portrait.id}
                            className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-3.5"
                          >
                            <div>
                              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-[var(--card-border)] bg-zinc-900">
                                <img
                                  src={portrait.src}
                                  alt={portrait.title}
                                  className="h-full w-full object-cover object-top"
                                />
                                <span className="absolute top-2 left-2 rounded-md bg-black/70 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                                  #{idx + 1}
                                </span>
                              </div>

                              <div className="mt-3 space-y-2">
                                <input
                                  type="text"
                                  value={portrait.title}
                                  onChange={(e) =>
                                    setDraftPortraits((prev) =>
                                      prev.map((p, i) =>
                                        i === idx ? {...p, title: e.target.value} : p
                                      )
                                    )
                                  }
                                  placeholder="Portrait title"
                                  className="min-h-[34px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 text-xs font-semibold text-[var(--card-text)]"
                                />
                                <input
                                  type="text"
                                  value={portrait.src.startsWith('data:') ? '(Uploaded Image)' : portrait.src}
                                  readOnly={portrait.src.startsWith('data:')}
                                  onChange={(e) =>
                                    setDraftPortraits((prev) =>
                                      prev.map((p, i) =>
                                        i === idx ? {...p, src: e.target.value} : p
                                      )
                                    )
                                  }
                                  placeholder="/assets/aistudio/... or https://..."
                                  className="min-h-[34px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 font-mono text-[11px] text-[var(--card-muted)]"
                                />
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--card-border)] pt-2.5">
                              <label className="inline-flex min-h-[32px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 text-xs font-semibold text-[var(--card-text)] hover:border-[var(--accent)]">
                                <Upload className="h-3 w-3" />
                                Replace Photo
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp"
                                  className="hidden"
                                  onChange={(e) =>
                                    void handlePortraitFileUpload(idx, e.target.files?.[0])
                                  }
                                />
                              </label>
                              {draftPortraits.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDraftPortraits((prev) => prev.filter((_, i) => i !== idx))
                                  }
                                  aria-label={`Delete portrait ${idx + 1}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--card-border)] text-red-400 hover:border-red-500"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 5: MULTIPLE PROFESSIONAL COLOR THEMES */}
                  {activeTab === 'themes' && (
                    <div className="space-y-4">
                      <p className="text-xs text-[var(--card-muted)]">
                        Choose from {allThemes.length} curated architectural color themes. Click
                        any theme to preview it immediately and set it as the default portfolio
                        palette, or toggle which themes appear in the header theme switcher.
                      </p>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {allThemes.map((theme) => {
                          const isDefault = draftDefaultThemeId === theme.id;
                          const isEnabled = draftEnabledThemes.includes(theme.id);
                          return (
                            <div
                              key={theme.id}
                              className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-all ${
                                isDefault
                                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                                  : 'border-[var(--card-border)] bg-[var(--canvas-bg)]'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className="h-4 w-4 rounded-full ring-2 ring-white/20"
                                      style={{backgroundColor: theme.dotColor}}
                                    />
                                    <p className="font-display text-sm font-bold text-[var(--card-text)]">
                                      {theme.name}
                                    </p>
                                  </div>
                                  {isDefault && (
                                    <span className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent-fg)]">
                                      <Check className="h-3 w-3" />
                                      Default
                                    </span>
                                  )}
                                </div>

                                {/* Mini Color Swatch Strip */}
                                <div className="mt-3 flex h-7 overflow-hidden rounded-lg border border-[var(--card-border)]">
                                  <span
                                    title="Canvas Background"
                                    className="flex-1"
                                    style={{backgroundColor: theme.vars['--canvas-bg']}}
                                  />
                                  <span
                                    title="Card Background"
                                    className="flex-1"
                                    style={{backgroundColor: theme.vars['--card-bg']}}
                                  />
                                  <span
                                    title="Contrast Section"
                                    className="flex-1"
                                    style={{backgroundColor: theme.vars['--contrast-bg']}}
                                  />
                                  <span
                                    title="Accent Color"
                                    className="w-10"
                                    style={{backgroundColor: theme.vars['--accent']}}
                                  />
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDraftDefaultThemeId(theme.id);
                                    if (!isEnabled) {
                                      setDraftEnabledThemes((prev) => [...prev, theme.id]);
                                    }
                                    onApplyDefaultTheme(theme.id);
                                  }}
                                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-[var(--btn-bg)] px-3 text-xs font-semibold text-[var(--btn-text)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
                                >
                                  {isDefault ? 'Active Default' : 'Apply & Set Default'}
                                </button>

                                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-mono text-[var(--card-muted)]">
                                  <input
                                    type="checkbox"
                                    checked={isEnabled}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setDraftEnabledThemes((prev) => [...prev, theme.id]);
                                      } else if (draftEnabledThemes.length > 1) {
                                        setDraftEnabledThemes((prev) =>
                                          prev.filter((id) => id !== theme.id)
                                        );
                                      }
                                    }}
                                  />
                                  In Switcher
                                </label>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* TAB 6: MAIL SEND & VERCEL ALERTS CONFIG */}
                  {activeTab === 'mail' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-4">
                        <div className="space-y-1">
                          <p className="font-display text-sm font-bold text-[var(--card-text)]">
                            Automatic Visitor Email &amp; Contact Form Delivery
                          </p>
                          <p className="text-xs text-[var(--card-muted)]">
                            Status:{' '}
                            <span className="font-semibold text-[var(--card-text)]">
                              {status?.emailChannels?.smtp
                                ? smtpConfig?.source === 'env' || status?.smtpSource === 'env'
                                  ? 'Active · Vercel / Server Env Secrets'
                                  : 'Active · Connected via Gmail App Password'
                                : 'Not Connected'}
                            </span>
                            {(mailNotice || lastEmailStatus) && (
                              <span className="ml-2 font-semibold text-[var(--accent)]">
                                · {mailNotice || lastEmailStatus}
                              </span>
                            )}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={testingEmail}
                          onClick={() => void handleSendTestEmail()}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-60"
                        >
                          <Send className="h-3.5 w-3.5" />
                          {testingEmail ? 'Sending Test...' : 'Send Test Email'}
                        </button>
                      </div>

                      <form
                        onSubmit={(e) => void handleSaveSmtp(e)}
                        className="space-y-3 rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-4"
                      >
                        <div>
                          <p className="font-display text-sm font-bold text-[var(--card-text)]">
                            Gmail SMTP Credentials (Visitor + Contact Mail Send)
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--card-muted)]">
                            Enter your Gmail address and 16-character Google App Password to verify
                            live mail delivery right now.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <div>
                            <label className="block text-[11px] font-mono text-[var(--card-muted)]">
                              Sender Gmail (SMTP_USER)
                            </label>
                            <input
                              type="email"
                              required
                              value={smtpUserInput}
                              onChange={(e) => setSmtpUserInput(e.target.value)}
                              placeholder="sachinpranami92@gmail.com"
                              className="mt-1 min-h-[38px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3 text-xs text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-mono text-[var(--card-muted)]">
                              Google App Password (SMTP_PASS)
                            </label>
                            <input
                              type="password"
                              required
                              autoComplete="off"
                              value={smtpPassInput}
                              onChange={(e) => setSmtpPassInput(e.target.value)}
                              placeholder="16-char App Password"
                              className="mt-1 min-h-[38px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3 text-xs text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-mono text-[var(--card-muted)]">
                              Recipient Email (NOTIFY_EMAIL)
                            </label>
                            <input
                              type="email"
                              required
                              value={notifyToInput}
                              onChange={(e) => setNotifyToInput(e.target.value)}
                              placeholder="sachinpranami92@gmail.com"
                              className="mt-1 min-h-[38px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3 text-xs text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="submit"
                            disabled={savingSmtp}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--btn-bg)] px-3.5 text-xs font-semibold text-[var(--btn-text)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] disabled:opacity-60"
                          >
                            {savingSmtp ? 'Verifying & Sending...' : 'Save & Send Test Email'}
                          </button>
                          {(smtpConfig?.source === 'saved' || status?.smtpSource === 'saved') && (
                            <button
                              type="button"
                              disabled={savingSmtp}
                              onClick={() => void handleDisconnectSmtp()}
                              className="inline-flex min-h-[36px] items-center rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3 text-xs font-semibold text-[var(--card-muted)] hover:border-red-500 hover:text-red-500"
                            >
                              Disconnect Saved Gmail
                            </button>
                          )}
                        </div>
                      </form>

                      {/* Vercel Live Mail & Persistence Environment Variables Checklist */}
                      <div className="space-y-3 rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-display text-sm font-bold text-[var(--card-text)]">
                              Vercel Production Environment Variables
                            </p>
                            <p className="text-xs text-[var(--card-muted)]">
                              Add these keys under Vercel → Project Settings → Environment Variables
                              so live mail &amp; admin login stay active permanently.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleCopyVercelEnvTemplate()}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3 text-xs font-semibold text-[var(--card-text)] hover:border-[var(--accent)]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            {copiedEnvTemplate ? 'Copied Template!' : 'Copy Env Template'}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 gap-2 font-mono text-[11px] sm:grid-cols-2">
                          {[
                            {key: 'SMTP_USER', desc: 'sachinpranami92@gmail.com'},
                            {key: 'SMTP_PASS', desc: '16-char Google App Password'},
                            {key: 'NOTIFY_EMAIL', desc: 'sachinpranami92@gmail.com'},
                            {key: 'ADMIN_EMAIL', desc: 'sachinpranami92@gmail.com'},
                            {key: 'ADMIN_PASSCODE', desc: 'Your Admin / Owner password'},
                          ].map((item) => (
                            <div
                              key={item.key}
                              className="flex flex-col rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3 py-2"
                            >
                              <span className="font-bold text-[var(--accent)]">{item.key}</span>
                              <span className="text-[var(--card-muted)]">{item.desc}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
