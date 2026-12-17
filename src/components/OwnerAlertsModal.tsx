import {AnimatePresence, motion} from 'motion/react';
import {
  Bell,
  BellRing,
  CheckCheck,
  Copy,
  Eye,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {EASE_EDITORIAL} from './MotionPrimitives';

export interface VisitItem {
  id: string;
  createdAt: string;
  page: string;
  referrer: string;
  device: string;
  screen: string;
  timezone: string;
  language?: string;
  ip?: string;
  location?: string;
  isp?: string;
  unread: boolean;
}

export interface DirectMessageItem {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  unread: boolean;
  deliveryChannels: string[];
}

interface OwnerStatus {
  configuredViaEnv: boolean;
  claimed: boolean;
  smtpSource?: 'env' | 'saved' | 'none';
  emailChannels: {
    smtp: boolean;
    webhook: boolean;
    telegram: boolean;
  };
}

export interface OwnerSmtpConfig {
  configured: boolean;
  source: 'env' | 'saved' | 'none';
  smtpUser: string;
  notifyTo: string;
}

interface OwnerAlertsModalProps {
  open: boolean;
  onClose: () => void;
  ownerToken: string | null;
  onSetOwnerToken: (token: string | null) => void;
  visits: VisitItem[];
  messages: DirectMessageItem[];
  unreadVisits: number;
  unreadMessages: number;
  lastEmailStatus?: string;
  smtpConfig?: OwnerSmtpConfig | null;
  onRefreshDashboard: (token: string) => Promise<void>;
}

function formatTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function OwnerAlertsModal({
  open,
  onClose,
  ownerToken,
  onSetOwnerToken,
  visits,
  messages,
  unreadVisits,
  unreadMessages,
  lastEmailStatus,
  smtpConfig,
  onRefreshDashboard,
}: OwnerAlertsModalProps) {
  const [status, setStatus] = useState<OwnerStatus | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'messages' | 'visits'>('messages');
  const [showFreeSetup, setShowFreeSetup] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
  const [testEmailNotice, setTestEmailNotice] = useState('');
  const [testingEmail, setTestingEmail] = useState(false);
  const [smtpUserInput, setSmtpUserInput] = useState('sachinpranami92@gmail.com');
  const [smtpPassInput, setSmtpPassInput] = useState('');
  const [notifyToInput, setNotifyToInput] = useState('sachinpranami92@gmail.com');
  const [savingSmtp, setSavingSmtp] = useState(false);
  const [browserAlertsEnabled, setBrowserAlertsEnabled] = useState<boolean>(
    typeof Notification !== 'undefined' && Notification.permission === 'granted'
  );

  const loadStatus = useCallback(async () => {
    try {
      const resp = await fetch('/api/owner/status');
      if (resp.ok) {
        const data = (await resp.json()) as OwnerStatus;
        setStatus(data);
        if (!data.emailChannels.smtp && !data.emailChannels.webhook && !data.emailChannels.telegram) {
          setShowFreeSetup(true);
        }
      }
    } catch {
      // Ignore network hiccup
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    void loadStatus();
    if (ownerToken) {
      void onRefreshDashboard(ownerToken);
    }
  }, [open, ownerToken, loadStatus, onRefreshDashboard]);

  useEffect(() => {
    if (smtpConfig?.smtpUser) setSmtpUserInput(smtpConfig.smtpUser);
    if (smtpConfig?.notifyTo) setNotifyToInput(smtpConfig.notifyTo);
  }, [smtpConfig]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  async function handleClaim(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    if (passcode.trim().length < 6) {
      setAuthError('Passcode must be at least 6 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }

    setAuthLoading(true);
    try {
      const resp = await fetch('/api/owner/claim', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({passcode: passcode.trim()}),
      });
      const data = (await resp.json()) as {token?: string; error?: string};
      if (!resp.ok || !data.token) {
        setAuthError(data.error || 'Could not set owner passcode.');
        await loadStatus();
      } else {
        setPasscode('');
        setConfirmPasscode('');
        onSetOwnerToken(data.token);
        await onRefreshDashboard(data.token);
      }
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    if (!passcode.trim()) {
      setAuthError('Please enter your owner passcode.');
      return;
    }

    setAuthLoading(true);
    try {
      const resp = await fetch('/api/owner/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({passcode: passcode.trim()}),
      });
      const data = (await resp.json()) as {token?: string; error?: string};
      if (!resp.ok || !data.token) {
        setAuthError(data.error || 'Incorrect passcode.');
      } else {
        setPasscode('');
        onSetOwnerToken(data.token);
        await onRefreshDashboard(data.token);
      }
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleMarkRead(type: 'visits' | 'messages' | 'all') {
    if (!ownerToken) return;
    await fetch('/api/owner/mark-read', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({type}),
    });
    await onRefreshDashboard(ownerToken);
  }

  async function handleDeleteMessage(id: string) {
    if (!ownerToken) return;
    await fetch(`/api/owner/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {Authorization: `Bearer ${ownerToken}`},
    });
    await onRefreshDashboard(ownerToken);
  }

  async function enableBrowserAlerts() {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    setBrowserAlertsEnabled(perm === 'granted');
  }

  async function handleCopyEmail(email: string) {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(email);
      setTimeout(() => setCopiedEmail(null), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  }

  async function handleTestEmail() {
    if (!ownerToken) return;
    setTestingEmail(true);
    setTestEmailNotice('');
    try {
      const resp = await fetch('/api/owner/test-email', {
        method: 'POST',
        headers: {Authorization: `Bearer ${ownerToken}`},
      });
      const data = (await resp.json()) as {ok?: boolean; to?: string; error?: string};
      if (resp.ok && data.ok) {
        setTestEmailNotice(`Test email delivered to ${data.to}.`);
        await onRefreshDashboard(ownerToken);
      } else {
        setTestEmailNotice(data.error || 'Could not send test email.');
      }
    } catch {
      setTestEmailNotice('Unable to reach server.');
    } finally {
      setTestingEmail(false);
    }
  }

  async function handleSaveSmtp(e: React.FormEvent) {
    e.preventDefault();
    if (!ownerToken) return;
    setSavingSmtp(true);
    setTestEmailNotice('');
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
        setTestEmailNotice(`Gmail connected & test email delivered to ${data.notifyTo}.`);
        await Promise.all([loadStatus(), onRefreshDashboard(ownerToken)]);
      } else {
        setTestEmailNotice(data.error || 'Could not verify Gmail credentials.');
      }
    } catch {
      setTestEmailNotice('Unable to reach server.');
    } finally {
      setSavingSmtp(false);
    }
  }

  async function handleDisconnectSmtp() {
    if (!ownerToken) return;
    setSavingSmtp(true);
    setTestEmailNotice('');
    try {
      const resp = await fetch('/api/owner/smtp-config', {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${ownerToken}`},
      });
      if (resp.ok) {
        setTestEmailNotice('Saved Gmail SMTP credentials removed.');
        await Promise.all([loadStatus(), onRefreshDashboard(ownerToken)]);
      }
    } catch {
      setTestEmailNotice('Unable to reach server.');
    } finally {
      setSavingSmtp(false);
    }
  }

  const needsFirstRunSetup = Boolean(status && !status.configuredViaEnv && !status.claimed);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Owner Portfolio Alerts and Direct Inbox"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.2}}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{opacity: 0, y: 18, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 18, scale: 0.98}}
            transition={{duration: 0.25, ease: EASE_EDITORIAL}}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--card-text)] shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--card-border)] px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] text-[var(--accent)]">
                  <BellRing className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--card-text)]">
                    Portfolio Visitor Alerts &amp; Inbox
                  </h2>
                  <p className="text-xs font-mono text-[var(--card-muted)]">
                    Real-time view alerts &amp; direct messages for Pranami Sachin
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {ownerToken && (
                  <button
                    type="button"
                    onClick={() => onSetOwnerToken(null)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-xs font-semibold text-[var(--card-text)] transition-colors hover:border-[var(--accent)]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Lock
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close alerts modal"
                  onClick={onClose}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] text-[var(--card-text)] hover:border-[var(--accent)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-6">
              {!ownerToken ? (
                <div className="mx-auto max-w-md py-4">
                  <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-6">
                    <div className="flex items-center gap-2.5 text-[var(--accent)]">
                      {needsFirstRunSetup ? (
                        <KeyRound className="h-5 w-5" />
                      ) : (
                        <Lock className="h-5 w-5" />
                      )}
                      <h3 className="font-display text-lg font-bold text-[var(--card-text)]">
                        {needsFirstRunSetup
                          ? 'Set Your Owner Passcode'
                          : 'Unlock Owner Inbox'}
                      </h3>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[var(--card-muted)]">
                      {needsFirstRunSetup
                        ? 'Create a private passcode (at least 6 characters) to view who visited your portfolio and read direct messages. You can also set ADMIN_PASSCODE in Secrets.'
                        : 'Enter your private owner passcode to view live portfolio visitors and direct messages.'}
                    </p>

                    <form
                      onSubmit={needsFirstRunSetup ? handleClaim : handleLogin}
                      className="mt-5 space-y-4"
                    >
                      <div>
                        <label
                          htmlFor="owner-passcode"
                          className="block text-xs font-mono text-[var(--card-muted)]"
                        >
                          Owner Passcode
                        </label>
                        <input
                          id="owner-passcode"
                          type="password"
                          required
                          autoComplete={needsFirstRunSetup ? 'new-password' : 'current-password'}
                          value={passcode}
                          onChange={(e) => setPasscode(e.target.value)}
                          placeholder="Enter passcode (min 6 chars)"
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3.5 text-sm text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>

                      {needsFirstRunSetup && (
                        <div>
                          <label
                            htmlFor="owner-passcode-confirm"
                            className="block text-xs font-mono text-[var(--card-muted)]"
                          >
                            Confirm Passcode
                          </label>
                          <input
                            id="owner-passcode-confirm"
                            type="password"
                            required
                            autoComplete="new-password"
                            value={confirmPasscode}
                            onChange={(e) => setConfirmPasscode(e.target.value)}
                            placeholder="Re-enter passcode"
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
                            ? 'Save Passcode & Open Inbox'
                            : 'Unlock Inbox'}
                      </button>
                    </form>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Top Summary Strip */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-4">
                      <p className="text-xs font-mono text-[var(--card-muted)]">Direct Messages</p>
                      <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--card-text)]">
                        {messages.length}{' '}
                        <span className="text-xs font-mono text-[var(--accent)]">
                          ({unreadMessages} unread)
                        </span>
                      </p>
                    </div>
                    <div className="rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-4">
                      <p className="text-xs font-mono text-[var(--card-muted)]">Portfolio Views</p>
                      <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[var(--card-text)]">
                        {visits.length}{' '}
                        <span className="text-xs font-mono text-[var(--accent)]">
                          ({unreadVisits} new)
                        </span>
                      </p>
                    </div>
                    <div className="flex flex-col justify-between rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-4">
                      <p className="text-xs font-mono text-[var(--card-muted)]">Instant Push</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {!browserAlertsEnabled && typeof Notification !== 'undefined' ? (
                          <button
                            type="button"
                            onClick={enableBrowserAlerts}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90"
                          >
                            <Bell className="h-3.5 w-3.5" />
                            Enable Browser Alerts
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-[var(--accent)]">
                            Live Browser Alerts Ready
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Free Email / Telegram / Discord Setup Banner */}
                  <div className="rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs">
                        <span className="font-semibold text-[var(--card-text)]">
                          Free Email &amp; Mobile Alerts:
                        </span>{' '}
                        <span className="text-[var(--card-muted)]">
                          Gmail SMTP (
                          {status?.emailChannels.smtp
                            ? smtpConfig?.source === 'env'
                              ? 'Active · Secrets'
                              : 'Active · Connected'
                            : 'Not Connected'}
                          ), Discord ({status?.emailChannels.webhook ? 'Active' : 'Optional'}),
                          Telegram ({status?.emailChannels.telegram ? 'Active' : 'Optional'})
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          disabled={testingEmail}
                          onClick={() => void handleTestEmail()}
                          className="rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--card-text)] hover:border-[var(--accent)] disabled:opacity-60"
                        >
                          {testingEmail ? 'Sending...' : 'Send Test Email'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowFreeSetup((prev) => !prev)}
                          className="text-xs font-semibold text-[var(--accent)] hover:underline"
                        >
                          {showFreeSetup ? 'Hide Email Setup' : 'Configure Gmail SMTP'}
                        </button>
                      </div>
                    </div>

                    {(testEmailNotice || lastEmailStatus) && (
                      <p className="mt-2 text-xs font-semibold text-[var(--accent)]">
                        {testEmailNotice || lastEmailStatus}
                      </p>
                    )}

                    {showFreeSetup && (
                      <div className="mt-3 space-y-3 border-t border-[var(--card-border)] pt-3 text-xs leading-relaxed text-[var(--card-muted)]">
                        <p>
                          <strong className="text-[var(--card-text)]">
                            Connect Gmail SMTP Directly:
                          </strong>{' '}
                          Save your Gmail &amp; 16-character Google App Password here (stored
                          encrypted on the server) so visitor views and contact messages email you
                          immediately—even if container Secrets have not refreshed yet.
                        </p>

                        <form
                          onSubmit={(e) => void handleSaveSmtp(e)}
                          className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                        >
                          <input
                            type="email"
                            required
                            value={smtpUserInput}
                            onChange={(e) => setSmtpUserInput(e.target.value)}
                            placeholder="Sender Gmail (sachinpranami92@gmail.com)"
                            aria-label="Sender Gmail address"
                            className="min-h-[38px] rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3 text-xs text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                          />
                          <input
                            type="password"
                            required
                            autoComplete="off"
                            value={smtpPassInput}
                            onChange={(e) => setSmtpPassInput(e.target.value)}
                            placeholder="16-char Google App Password"
                            aria-label="Google App Password"
                            className="min-h-[38px] rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3 text-xs text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                          />
                          <input
                            type="email"
                            required
                            value={notifyToInput}
                            onChange={(e) => setNotifyToInput(e.target.value)}
                            placeholder="Notify Email"
                            aria-label="Notification recipient email"
                            className="min-h-[38px] rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-3 text-xs text-[var(--card-text)] focus:border-[var(--accent)] focus:outline-none"
                          />
                          <div className="flex flex-wrap items-center gap-2 sm:col-span-3">
                            <button
                              type="submit"
                              disabled={savingSmtp}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--btn-bg)] px-3.5 text-xs font-semibold text-[var(--btn-text)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] disabled:opacity-60"
                            >
                              {savingSmtp ? 'Verifying & Sending...' : 'Save & Send Test Email'}
                            </button>
                            {smtpConfig?.source === 'saved' && (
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

                        <p>
                          <strong className="text-[var(--card-text)]">
                            Optional Telegram / Discord Push:
                          </strong>{' '}
                          You can also set <code>DISCORD_WEBHOOK_URL</code> or{' '}
                          <code>TELEGRAM_BOT_TOKEN</code> + <code>TELEGRAM_CHAT_ID</code> in
                          environment secrets for mobile push alerts.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Tabs & Refresh Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-1">
                      <button
                        type="button"
                        onClick={() => setActiveTab('messages')}
                        className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                          activeTab === 'messages'
                            ? 'bg-[var(--btn-bg)] text-[var(--btn-text)]'
                            : 'text-[var(--card-muted)] hover:text-[var(--card-text)]'
                        }`}
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Direct Messages ({messages.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('visits')}
                        className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                          activeTab === 'visits'
                            ? 'bg-[var(--btn-bg)] text-[var(--btn-text)]'
                            : 'text-[var(--card-muted)] hover:text-[var(--card-text)]'
                        }`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Portfolio Views ({visits.length})
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => ownerToken && void onRefreshDashboard(ownerToken)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-xs font-semibold text-[var(--card-text)] hover:border-[var(--accent)]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Refresh
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleMarkRead(activeTab)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-xs font-semibold text-[var(--card-text)] hover:border-[var(--accent)]"
                      >
                        <CheckCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
                        Mark Read
                      </button>
                    </div>
                  </div>

                  {/* Active List */}
                  {activeTab === 'messages' ? (
                    messages.length > 0 ? (
                      <div className="space-y-3">
                        {messages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`rounded-xl border p-4 transition-colors ${
                              msg.unread
                                ? 'border-[var(--accent)] bg-[var(--canvas-bg)]'
                                : 'border-[var(--card-border)] bg-[var(--canvas-bg)]/60'
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-display text-sm font-bold text-[var(--card-text)]">
                                    {msg.name}
                                  </p>
                                  <span className="font-mono text-xs text-[var(--accent)]">
                                    · {msg.topic}
                                  </span>
                                  {msg.unread && (
                                    <span className="font-mono text-[11px] font-semibold text-[var(--accent)]">
                                      · New
                                    </span>
                                  )}
                                </div>
                                <p className="mt-0.5 font-mono text-xs text-[var(--card-muted)]">
                                  {msg.email} · {formatTimestamp(msg.createdAt)}
                                </p>
                              </div>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => void handleCopyEmail(msg.email)}
                                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-2.5 text-xs font-semibold text-[var(--card-text)] hover:border-[var(--accent)]"
                                >
                                  <Copy className="h-3 w-3" />
                                  {copiedEmail === msg.email ? 'Copied' : 'Copy'}
                                </button>
                                <a
                                  href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.topic}`)}`}
                                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--btn-bg)] px-2.5 text-xs font-semibold text-[var(--btn-text)] hover:bg-[var(--accent)]"
                                >
                                  <Mail className="h-3 w-3" />
                                  Reply
                                </a>
                                <button
                                  type="button"
                                  aria-label={`Delete message from ${msg.name}`}
                                  onClick={() => void handleDeleteMessage(msg.id)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--card-muted)] hover:border-red-500 hover:text-red-500"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[var(--card-text)]">
                              {msg.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-8 text-center">
                        <p className="font-display text-sm font-semibold text-[var(--card-text)]">
                          No direct messages yet
                        </p>
                        <p className="mt-1 text-xs text-[var(--card-muted)]">
                          Messages sent from the Contact form will appear here instantly.
                        </p>
                      </div>
                    )
                  ) : visits.length > 0 ? (
                    <div className="divide-y divide-[var(--card-border)] rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)]">
                      {visits.map((v) => (
                        <div
                          key={v.id}
                          className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[var(--card-text)]">
                              {v.location && v.location !== 'Unknown' ? `${v.location} · ` : ''}
                              {v.device} · {v.screen}
                              {v.unread && (
                                <span className="ml-2 font-mono text-[11px] text-[var(--accent)]">
                                  New
                                </span>
                              )}
                            </p>
                            <p className="font-mono text-xs text-[var(--card-muted)]">
                              {v.isp && v.isp !== 'Unknown' ? `Network: ${v.isp} · ` : ''}
                              {v.ip && v.ip !== 'Unavailable' ? `IP: ${v.ip} · ` : ''}
                              Source: {v.referrer} · Timezone: {v.timezone}
                            </p>
                          </div>
                          <span className="font-mono text-xs tabular-nums text-[var(--card-muted)]">
                            {formatTimestamp(v.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-[var(--card-border)] bg-[var(--canvas-bg)] p-8 text-center">
                      <p className="font-display text-sm font-semibold text-[var(--card-text)]">
                        No visitor alerts recorded yet
                      </p>
                      <p className="mt-1 text-xs text-[var(--card-muted)]">
                        Whenever someone opens your portfolio link, it will be logged here.
                      </p>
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
