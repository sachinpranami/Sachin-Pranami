import {createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode} from 'react';
import {
  EDUCATION,
  EXPERIENCES as DEFAULT_EXPERIENCES,
  HERO_METRICS as DEFAULT_HERO_METRICS,
  PORTRAITS as DEFAULT_PORTRAITS,
  PROFILE as DEFAULT_PROFILE,
  SKILL_DOMAINS as DEFAULT_SKILL_DOMAINS,
  type ExperienceItem,
  type PortraitItem,
  type SkillDomain,
} from '../data/resumeData';
import {PORTFOLIO_THEMES, type PortfolioTheme} from '../data/themes';
import {calculateDuration} from '../utils/experienceDuration';

export type PortfolioProfile = typeof DEFAULT_PROFILE;

export interface PortfolioContentState {
  profile?: Partial<PortfolioProfile>;
  experiences?: ExperienceItem[];
  skillDomains?: SkillDomain[];
  portraits?: PortraitItem[];
  defaultThemeId?: string;
  enabledThemeIds?: string[];
  updatedAt?: string;
}

interface PortfolioContextValue {
  profile: PortfolioProfile;
  heroMetrics: typeof DEFAULT_HERO_METRICS;
  experiences: ExperienceItem[];
  skillDomains: SkillDomain[];
  portraits: PortraitItem[];
  education: typeof EDUCATION;
  allThemes: PortfolioTheme[];
  activeThemes: PortfolioTheme[];
  defaultThemeId: string;
  enabledThemeIds: string[];
  rawOverrides: PortfolioContentState | null;
  saveAdminContent: (
    token: string,
    next: PortfolioContentState
  ) => Promise<{ok: boolean; error?: string; persistentCloud?: boolean; isServerless?: boolean}>;
  resetAdminContent: (token: string) => Promise<{ok: boolean; error?: string}>;
  refreshContent: () => Promise<void>;
}

const LOCAL_DRAFT_KEY = 'sachin_portfolio_cms_overrides_v1';

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({children}: {children: ReactNode}) {
  const [overrides, setOverrides] = useState<PortfolioContentState | null>(() => {
    try {
      const cached = localStorage.getItem(LOCAL_DRAFT_KEY);
      if (cached) {
        return JSON.parse(cached) as PortfolioContentState;
      }
    } catch {
      // Ignore storage failure
    }
    return null;
  });

  const refreshContent = useCallback(async () => {
    try {
      const resp = await fetch('/api/content');
      if (!resp.ok) return;
      const data = (await resp.json()) as {content?: PortfolioContentState | null};
      if (data.content && typeof data.content === 'object') {
        setOverrides(data.content);
        try {
          localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(data.content));
        } catch {
          // Ignore storage error
        }
      }
    } catch {
      // Fallback gracefully to bundled resumeData defaults
    }
  }, []);

  useEffect(() => {
    void refreshContent();
  }, [refreshContent]);

  const profile = useMemo<PortfolioProfile>(
    () => ({
      ...DEFAULT_PROFILE,
      ...(overrides?.profile || {}),
    }),
    [overrides?.profile]
  );

  const experiences = useMemo<ExperienceItem[]>(() => {
    if (overrides?.experiences && overrides.experiences.length > 0) {
      return overrides.experiences;
    }
    return DEFAULT_EXPERIENCES;
  }, [overrides?.experiences]);

  const skillDomains = useMemo<SkillDomain[]>(() => {
    if (overrides?.skillDomains && overrides.skillDomains.length > 0) {
      return overrides.skillDomains;
    }
    return DEFAULT_SKILL_DOMAINS;
  }, [overrides?.skillDomains]);

  const portraits = useMemo<PortraitItem[]>(() => {
    if (overrides?.portraits && overrides.portraits.length > 0) {
      return overrides.portraits;
    }
    return DEFAULT_PORTRAITS;
  }, [overrides?.portraits]);

  const enabledThemeIds = useMemo<string[]>(() => {
    if (overrides?.enabledThemeIds && overrides.enabledThemeIds.length > 0) {
      const validSet = new Set(PORTFOLIO_THEMES.map((t) => t.id));
      const filtered = overrides.enabledThemeIds.filter((id) => validSet.has(id));
      if (filtered.length > 0) return filtered;
    }
    return PORTFOLIO_THEMES.map((t) => t.id);
  }, [overrides?.enabledThemeIds]);

  const activeThemes = useMemo<PortfolioTheme[]>(() => {
    const idSet = new Set(enabledThemeIds);
    const list = PORTFOLIO_THEMES.filter((t) => idSet.has(t.id));
    return list.length > 0 ? list : PORTFOLIO_THEMES;
  }, [enabledThemeIds]);

  const defaultThemeId = useMemo<string>(() => {
    if (
      overrides?.defaultThemeId &&
      PORTFOLIO_THEMES.some((t) => t.id === overrides.defaultThemeId)
    ) {
      return overrides.defaultThemeId;
    }
    return PORTFOLIO_THEMES[0].id;
  }, [overrides?.defaultThemeId]);

  const heroMetrics = useMemo(() => {
    if (!overrides?.experiences || overrides.experiences.length === 0) {
      return DEFAULT_HERO_METRICS;
    }
    const primary = experiences[0];
    const secondary = experiences[1];
    const primaryDur = primary
      ? calculateDuration(primary.startYear, primary.startMonth, primary.endYear, primary.endMonth)
      : null;
    const secondaryDur = secondary
      ? calculateDuration(
          secondary.startYear,
          secondary.startMonth,
          secondary.endYear,
          secondary.endMonth
        )
      : null;

    return [
      {
        value: secondaryDur ? `${secondaryDur.yearsMonthsShort} Years Work` : DEFAULT_HERO_METRICS[0].value,
        label: '+1 Year Intern Experience',
        context: secondary
          ? `${secondary.company} · ${secondary.period}`
          : DEFAULT_HERO_METRICS[0].context,
      },
      {
        value: secondaryDur ? `${secondaryDur.yearsMonthsShort} Years` : DEFAULT_HERO_METRICS[1].value,
        label: secondary?.projectTitle || DEFAULT_HERO_METRICS[1].label,
        context: secondary ? `${secondary.company} · ${secondary.period}` : DEFAULT_HERO_METRICS[1].context,
      },
      {
        value: primaryDur ? `${primaryDur.yearsMonthsShort} Years` : DEFAULT_HERO_METRICS[2].value,
        label: primary?.projectTitle || DEFAULT_HERO_METRICS[2].label,
        context: primary ? `${primary.company} · ${primary.period}` : DEFAULT_HERO_METRICS[2].context,
      },
      {
        value: `${skillDomains.length} Domains`,
        label: 'Full-Stack & DevOps Craft',
        context: 'Live Admin Configured Stack',
      },
    ];
  }, [experiences, overrides?.experiences, skillDomains.length]);

  const saveAdminContent = useCallback(
    async (token: string, next: PortfolioContentState) => {
      setOverrides(next);
      try {
        localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }

      try {
        const resp = await fetch('/api/admin/content', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({content: next}),
        });
        const data = (await resp.json()) as {
          ok?: boolean;
          content?: PortfolioContentState;
          error?: string;
          persistentCloud?: boolean;
          isServerless?: boolean;
        };
        if (!resp.ok || !data.ok) {
          return {ok: false, error: data.error || 'Could not save changes to server.'};
        }
        if (data.content) {
          setOverrides(data.content);
          try {
            localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(data.content));
          } catch {
            // Ignore
          }
        }
        return {
          ok: true,
          persistentCloud: data.persistentCloud,
          isServerless: data.isServerless,
        };
      } catch {
        return {ok: false, error: 'Unable to reach server API.'};
      }
    },
    []
  );

  const resetAdminContent = useCallback(async (token: string) => {
    setOverrides(null);
    try {
      localStorage.removeItem(LOCAL_DRAFT_KEY);
    } catch {
      // Ignore
    }
    try {
      const resp = await fetch('/api/admin/content', {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${token}`},
      });
      if (!resp.ok) {
        return {ok: false, error: 'Failed to reset server content.'};
      }
      return {ok: true};
    } catch {
      return {ok: false, error: 'Unable to reach server API.'};
    }
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        profile,
        heroMetrics,
        experiences,
        skillDomains,
        portraits,
        education: EDUCATION,
        allThemes: PORTFOLIO_THEMES,
        activeThemes,
        defaultThemeId,
        enabledThemeIds,
        rawOverrides: overrides,
        saveAdminContent,
        resetAdminContent,
        refreshContent,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolioData(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolioData must be used inside PortfolioProvider');
  }
  return ctx;
}
