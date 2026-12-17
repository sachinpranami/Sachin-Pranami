import {AnimatePresence, motion} from 'motion/react';
import {ArrowDownToLine, X} from 'lucide-react';
import {useEffect} from 'react';
import {usePortfolioData} from '../context/PortfolioContext';
import {calculateDuration, getResumeExperienceSummary} from '../utils/experienceDuration';
import {EASE_EDITORIAL} from './MotionPrimitives';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({open, onClose}: ResumeModalProps) {
  const {profile, experiences, skillDomains, education} = usePortfolioData();
  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Pranami Sachin Full Resume"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.2}}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{opacity: 0, y: 20, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 20, scale: 0.98}}
            transition={{duration: 0.25, ease: EASE_EDITORIAL}}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--card-text)] shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--card-border)] px-6 py-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--card-text)]">
                  {profile.name} — Curriculum Vitae
                </h2>
                <p className="text-xs font-mono text-[var(--card-muted)]">
                  {profile.title} · {profile.specialty}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href={profile.resumePdfUrl}
                  download="Pranami_Sachin_Resume.pdf"
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[var(--btn-bg)] px-4 py-1.5 text-xs font-semibold text-[var(--btn-text)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
                >
                  <ArrowDownToLine className="h-3.5 w-3.5" />
                  Download PDF
                </a>
                <button
                  type="button"
                  aria-label="Close resume modal"
                  onClick={onClose}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--card-border)] bg-[var(--canvas-bg)] text-[var(--card-text)] hover:border-[var(--accent)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto px-6 py-6 sm:px-8 space-y-8">
              <div className="border-b border-[var(--card-border)] pb-5 text-xs font-mono text-[var(--card-muted)] leading-relaxed">
                <span>{profile.phone}</span> · <span>{profile.email}</span> ·{' '}
                <span>{profile.location}</span>
                <br />
                <span>{profile.linkedinLabel}</span> · <span>{profile.portfolioLabel}</span>
              </div>

              <div>
                <h3 className="text-xs font-mono font-semibold tracking-wider text-[var(--accent)]">
                  Profile Summary
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--card-muted)]">
                  {profile.summary}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-mono font-semibold tracking-wider text-[var(--accent)]">
                  Work Experience &amp; Projects · {getResumeExperienceSummary().totalCareer.label} Total
                </h3>
                <div className="mt-4 space-y-6">
                  {experiences.map((exp) => {
                    const dur = calculateDuration(
                      exp.startYear,
                      exp.startMonth,
                      exp.endYear,
                      exp.endMonth
                    );
                    return (
                    <div
                      key={exp.id}
                      className="border-b border-[var(--card-border)] pb-5 last:border-b-0 last:pb-0"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-display text-base font-bold text-[var(--card-text)]">
                          {exp.role} — {exp.company}
                        </p>
                        <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent)]">
                          {exp.period} ({dur.label})
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-mono text-[var(--card-muted)]">
                        Project: {exp.projectTitle} · {exp.projectContext}
                      </p>
                      <p className="mt-2 text-xs italic text-[var(--card-muted)]">
                        {exp.summary}
                      </p>
                      <ul className="mt-2.5 space-y-1.5 text-sm text-[var(--card-text)]/90 list-disc pl-5">
                        {exp.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                      <p className="mt-2.5 text-xs font-mono text-[var(--card-muted)]">
                        Core Stack: {exp.stack.join(', ')}
                      </p>
                    </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-mono font-semibold tracking-wider text-[var(--accent)]">
                  Technical Skills
                </h3>
                <div className="mt-3 divide-y divide-[var(--card-border)] border-y border-[var(--card-border)]">
                  {skillDomains.map((skill) => (
                    <div
                      key={skill.id}
                      className="grid grid-cols-1 gap-2 py-2.5 sm:grid-cols-12"
                    >
                      <span className="text-xs font-bold text-[var(--card-text)] sm:col-span-4">
                        {skill.category}
                      </span>
                      <span className="text-xs leading-relaxed text-[var(--card-muted)] sm:col-span-8">
                        {skill.items.join(', ')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-mono font-semibold tracking-wider text-[var(--accent)]">
                  Education &amp; Additional Information
                </h3>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-bold text-[var(--card-text)]">
                    {education.degree} — {education.institution}
                  </p>
                  <span className="font-mono text-xs tabular-nums text-[var(--card-muted)]">
                    {education.period}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[var(--card-muted)]">
                  Languages: {education.languages.join(', ')} · Date of Birth:{' '}
                  {education.dateOfBirth} · Marital Status: {education.maritalStatus}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
