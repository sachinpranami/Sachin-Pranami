import {
  ArrowDownToLine,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {useState} from 'react';
import {usePortfolioData} from '../context/PortfolioContext';
import type {VideoReelMode} from '../data/themes';
import {AmbientTechVideoReel} from './AmbientTechVideoReel';
import {DanceFloat, MagneticWrap, RevealBlock, SpotlightSurface} from './MotionPrimitives';

const QUICK_STARTERS = [
  {
    topic: 'Hiring / Interview',
    body: 'Hi Sachin, we reviewed your .NET & Angular portfolio and would like to schedule an interview discussion regarding an engineering opportunity.',
  },
  {
    topic: 'Freelance / Project',
    body: 'Hi Sachin, we have a full-stack .NET Core & Angular project requirement and would love to discuss scope and availability.',
  },
  {
    topic: 'Quick Hello',
    body: 'Hi Sachin, great portfolio! Reaching out to connect regarding software engineering.',
  },
];

interface ContactSectionProps {
  danceAmplitude?: number;
  danceDuration?: number;
  videoReelMode?: VideoReelMode;
  accentColor?: string;
}

export function ContactSection({
  danceAmplitude = 4,
  danceDuration = 3.8,
  videoReelMode = 'prism',
  accentColor = '#B91C1C',
}: ContactSectionProps) {
  const {profile} = usePortfolioData();
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [topic, setTopic] = useState('Hiring / Interview');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [errorNotice, setErrorNotice] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  async function handleCopy(text: string, field: 'email' | 'phone') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    }
  }

  async function handleDirectSend(e: React.FormEvent) {
    e.preventDefault();
    setErrorNotice('');
    setSending(true);

    try {
      const resp = await fetch('/api/messages', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name: senderName.trim(),
          email: senderEmail.trim(),
          topic,
          message: message.trim(),
        }),
      });
      const data = (await resp.json()) as {ok?: boolean; error?: string};
      if (!resp.ok || !data.ok) {
        setErrorNotice(data.error || 'Could not send message right now.');
      } else {
        setSentSuccess(true);
        setSenderName('');
        setSenderEmail('');
        setMessage('');
      }
    } catch {
      setErrorNotice('Connection error. You can still send via your mail client below.');
    } finally {
      setSending(false);
    }
  }

  function buildMailtoHref(): string {
    const subject = encodeURIComponent(
      `${topic} — ${senderName.trim() || 'Portfolio Inquiry'}`
    );
    const body = encodeURIComponent(
      `Name: ${senderName || 'Visitor'}\nEmail: ${senderEmail || 'Not provided'}\n\n${message}`
    );
    return `mailto:${profile.email}?subject=${subject}&body=${body}`;
  }

  function buildWhatsAppHref(useFormText = true): string {
    const digits = profile.phone.replace(/\D/g, '');
    const customMsg = useFormText ? message.trim() : '';
    const text = customMsg
      ? `Hello Sachin!${senderName.trim() ? ` I'm ${senderName.trim()}.` : ''} (${topic})\n\n${customMsg}`
      : `Hello Sachin! I visited your .NET & Angular developer portfolio and would like to connect.`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }

  return (
    <section
      id="contact"
      className="relative overflow-hidden border-t border-[var(--canvas-border)] bg-[var(--canvas-bg)] py-16 text-[var(--canvas-text)] transition-colors duration-400 sm:py-24"
    >
      <AmbientTechVideoReel
        mode={videoReelMode}
        variant="canvas"
        accentColor={accentColor}
        initialPlateIndex={0}
        cycleMs={7800}
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
        <RevealBlock className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-mono font-medium tracking-wide text-[var(--accent)]">
                05. Contact
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--canvas-text)] sm:text-4xl [text-wrap:balance]">
                Let&apos;s build reliable .NET &amp; Angular software together.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[var(--canvas-muted)]">
                Send a direct message right from this page, compose via email, reach out by phone,
                or download the complete 3-page PDF resume.
              </p>

              <div className="mt-8 space-y-4">
                <DanceFloat
                  active
                  delay={0}
                  amplitude={danceAmplitude * 0.45}
                  rotateAmp={0.25}
                  duration={danceDuration}
                >
                  <SpotlightSurface variant="canvas" hoverLift={-3} className="px-4 py-3.5">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <Mail className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <div className="min-w-0">
                          <p className="text-xs font-mono text-[var(--card-muted)]">Email</p>
                          <a
                            href={`mailto:${profile.email}`}
                            className="block truncate text-sm font-semibold text-[var(--card-text)] transition-colors hover:text-[var(--accent)]"
                          >
                            {profile.email}
                          </a>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(profile.email, 'email')}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-xs font-semibold text-[var(--card-text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap shrink-0"
                      >
                        {copiedField === 'email' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  </SpotlightSurface>
                </DanceFloat>

                <DanceFloat
                  active
                  delay={0.2}
                  amplitude={danceAmplitude * 0.45}
                  rotateAmp={0.25}
                  duration={danceDuration * 1.05}
                >
                  <SpotlightSurface variant="canvas" hoverLift={-3} className="px-4 py-3.5">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <Phone className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <div className="min-w-0">
                          <p className="text-xs font-mono text-[var(--card-muted)]">Phone</p>
                          <a
                            href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                            className="block truncate text-sm font-semibold tabular-nums text-[var(--card-text)] transition-colors hover:text-[var(--accent)]"
                          >
                            {profile.phone}
                          </a>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={buildWhatsAppHref(false)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-500 transition-colors hover:border-emerald-500 hover:bg-emerald-500 hover:text-white whitespace-nowrap shrink-0"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopy(profile.phone, 'phone')}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3 text-xs font-semibold text-[var(--card-text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] whitespace-nowrap shrink-0"
                        >
                          {copiedField === 'phone' ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[var(--accent)]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </SpotlightSurface>
                </DanceFloat>

                <DanceFloat
                  active
                  delay={0.4}
                  amplitude={danceAmplitude * 0.45}
                  rotateAmp={0.25}
                  duration={danceDuration * 1.1}
                >
                  <SpotlightSurface variant="canvas" hoverLift={-3} className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <MapPin className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                      <div>
                        <p className="text-xs font-mono text-[var(--card-muted)]">Location</p>
                        <p className="text-sm font-semibold text-[var(--card-text)]">
                          {profile.location}
                        </p>
                      </div>
                    </div>
                  </SpotlightSurface>
                </DanceFloat>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <MagneticWrap>
                <a
                  href={profile.resumePdfUrl}
                  download="Pranami_Sachin_Resume.pdf"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--btn-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--btn-text)] transition-all duration-200 hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] whitespace-nowrap shrink-0"
                >
                  <ArrowDownToLine className="h-4 w-4" />
                  Download Resume PDF
                </a>
              </MagneticWrap>

              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-4 py-2 text-sm font-semibold text-[var(--card-text)] transition-colors hover:border-[var(--accent)] whitespace-nowrap shrink-0"
              >
                LinkedIn Profile
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <a
                href={profile.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] px-4 py-2 text-sm font-semibold text-[var(--card-text)] transition-colors hover:border-[var(--accent)] whitespace-nowrap shrink-0"
              >
                Vercel Site
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>

          <SpotlightSurface variant="canvas" hoverLift={0} className="p-6 sm:p-8 lg:col-span-6">
            {sentSuccess ? (
              <div className="flex h-full flex-col items-start justify-center py-8">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <CheckCircle2 className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-bold text-[var(--card-text)]">
                  Message Sent Directly
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--card-muted)]">
                  Thank you for reaching out. Your message has been delivered to {profile.name}&apos;s
                  inbox ({profile.email}).
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSentSuccess(false)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--btn-bg)] px-4 py-2 text-xs font-semibold text-[var(--btn-text)] transition-colors hover:bg-[var(--accent)]"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleDirectSend} className="flex h-full flex-col justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold text-[var(--card-text)]">
                    Send a Direct Message
                  </h3>
                  <p className="mt-1 text-xs text-[var(--card-muted)]">
                    Delivers directly to {profile.email}. Pick a quick template or write below.
                  </p>

                  {/* 1-Click Quick Compose Starters */}
                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    {QUICK_STARTERS.map((starter) => {
                      const active = topic === starter.topic;
                      return (
                        <button
                          key={starter.topic}
                          type="button"
                          onClick={() => {
                            setTopic(starter.topic);
                            setMessage(starter.body);
                          }}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--card-text)]'
                              : 'border-[var(--card-border)] bg-[var(--canvas-bg)] text-[var(--card-muted)] hover:border-[var(--accent)] hover:text-[var(--card-text)]'
                          }`}
                        >
                          {starter.topic}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-5 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-mono text-[var(--card-muted)]"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={senderName}
                          onChange={(e) => setSenderName(e.target.value)}
                          placeholder="Recruiter or Client"
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3.5 text-sm text-[var(--card-text)] placeholder:text-[var(--card-muted)]/60 transition-colors focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-mono text-[var(--card-muted)]"
                        >
                          Your Email
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={senderEmail}
                          onChange={(e) => setSenderEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-3.5 text-sm text-[var(--card-text)] placeholder:text-[var(--card-muted)]/60 transition-colors focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-mono text-[var(--card-muted)]"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        required
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share role details, interview schedule, or project inquiry..."
                        className="mt-1.5 w-full rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] p-3.5 text-sm text-[var(--card-text)] placeholder:text-[var(--card-muted)]/60 transition-colors focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {errorNotice && (
                  <p className="mt-3 text-xs font-semibold text-red-500">{errorNotice}</p>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <MagneticWrap>
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--btn-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--btn-text)] transition-all duration-200 hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] active:scale-[0.98] disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      {sending ? 'Sending...' : 'Send Direct Message'}
                    </button>
                  </MagneticWrap>

                  <a
                    href={buildWhatsAppHref(true)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-500 transition-colors hover:border-emerald-500 hover:bg-emerald-500 hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp Chat
                  </a>

                  <a
                    href={buildMailtoHref()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--card-text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Mail className="h-4 w-4" />
                    Open Mail App
                  </a>
                </div>
              </form>
            )}
          </SpotlightSurface>
        </RevealBlock>
      </div>
    </section>
  );
}
