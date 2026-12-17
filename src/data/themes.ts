export type SkillFilterMode = 'all' | 'backend' | 'frontend' | 'security' | 'devops';
export type DeckSpreadStyle = 'fanned' | 'carousel' | 'staggered' | 'stacked' | 'cascade';
export type VideoReelMode = 'prism' | 'circuit' | 'wave' | 'matrix' | 'orbital';

export interface ThemeBehavior {
  heroPortraitIndex: number;
  deckSpreadStyle: DeckSpreadStyle;
  autoCycleDeckMs: number | null;
  defaultExpIndex: number;
  defaultArchSystem: 'layja' | 'dds';
  archTraceMs: number;
  defaultSkillFilter: SkillFilterMode;
  tickerVelocity: number;
  danceAmplitude: number;
  danceDuration: number;
  defaultGalleryIdx: number;
  videoReelMode: VideoReelMode;
}

export interface PortfolioTheme {
  id: string;
  name: string;
  dotColor: string;
  vars: {
    '--canvas-bg': string;
    '--canvas-text': string;
    '--canvas-muted': string;
    '--canvas-border': string;
    '--card-bg': string;
    '--card-text': string;
    '--card-muted': string;
    '--card-border': string;
    '--contrast-bg': string;
    '--contrast-card-bg': string;
    '--contrast-text': string;
    '--contrast-muted': string;
    '--contrast-border': string;
    '--accent': string;
    '--accent-hover': string;
    '--accent-fg': string;
    '--accent-soft': string;
    '--btn-bg': string;
    '--btn-text': string;
    '--grid-line': string;
  };
  behavior: ThemeBehavior;
}

export const PORTFOLIO_THEMES: PortfolioTheme[] = [
  {
    id: 'ivory-crimson',
    name: 'Architectural Ivory & Crimson',
    dotColor: '#B91C1C',
    vars: {
      '--canvas-bg': '#F7F6F2',
      '--canvas-text': '#111216',
      '--canvas-muted': '#52555E',
      '--canvas-border': '#E2E0D8',
      '--card-bg': '#FFFFFF',
      '--card-text': '#111216',
      '--card-muted': '#52555E',
      '--card-border': '#E2E0D8',
      '--contrast-bg': '#111216',
      '--contrast-card-bg': '#181A20',
      '--contrast-text': '#F8F8FA',
      '--contrast-muted': '#A1A6B3',
      '--contrast-border': '#272A34',
      '--accent': '#B91C1C',
      '--accent-hover': '#991B1B',
      '--accent-fg': '#FFFFFF',
      '--accent-soft': 'rgba(185, 28, 28, 0.11)',
      '--btn-bg': '#111216',
      '--btn-text': '#FFFFFF',
      '--grid-line': 'rgba(17, 18, 22, 0.05)',
    },
    behavior: {
      heroPortraitIndex: 0,
      deckSpreadStyle: 'fanned',
      autoCycleDeckMs: null,
      defaultExpIndex: 0,
      defaultArchSystem: 'layja',
      archTraceMs: 2800,
      defaultSkillFilter: 'all',
      tickerVelocity: -14,
      danceAmplitude: 6,
      danceDuration: 3.8,
      defaultGalleryIdx: 0,
      videoReelMode: 'prism',
    },
  },
  {
    id: 'obsidian-sapphire',
    name: 'Midnight Carbon & Sapphire',
    dotColor: '#3B82F6',
    vars: {
      '--canvas-bg': '#080B12',
      '--canvas-text': '#F1F5F9',
      '--canvas-muted': '#94A3B8',
      '--canvas-border': '#1E293B',
      '--card-bg': '#0F1522',
      '--card-text': '#F1F5F9',
      '--card-muted': '#94A3B8',
      '--card-border': '#1E293B',
      '--contrast-bg': '#0C111D',
      '--contrast-card-bg': '#131C30',
      '--contrast-text': '#F8FAFC',
      '--contrast-muted': '#94A3B8',
      '--contrast-border': '#23304A',
      '--accent': '#3B82F6',
      '--accent-hover': '#2563EB',
      '--accent-fg': '#FFFFFF',
      '--accent-soft': 'rgba(59, 130, 246, 0.14)',
      '--btn-bg': '#2563EB',
      '--btn-text': '#FFFFFF',
      '--grid-line': 'rgba(59, 130, 246, 0.075)',
    },
    behavior: {
      heroPortraitIndex: 1,
      deckSpreadStyle: 'carousel',
      autoCycleDeckMs: 4200,
      defaultExpIndex: 1,
      defaultArchSystem: 'dds',
      archTraceMs: 2100,
      defaultSkillFilter: 'backend',
      tickerVelocity: 16,
      danceAmplitude: 8,
      danceDuration: 3.1,
      defaultGalleryIdx: 1,
      videoReelMode: 'circuit',
    },
  },
  {
    id: 'limestone-bronze',
    name: 'Warm Limestone & Bronze',
    dotColor: '#B45309',
    vars: {
      '--canvas-bg': '#F4F1EA',
      '--canvas-text': '#181614',
      '--canvas-muted': '#5C564E',
      '--canvas-border': '#E3DDD2',
      '--card-bg': '#FCFBF8',
      '--card-text': '#181614',
      '--card-muted': '#5C564E',
      '--card-border': '#E3DDD2',
      '--contrast-bg': '#161412',
      '--contrast-card-bg': '#211D1A',
      '--contrast-text': '#FAF8F5',
      '--contrast-muted': '#ACA499',
      '--contrast-border': '#302B26',
      '--accent': '#B45309',
      '--accent-hover': '#92400E',
      '--accent-fg': '#FFFFFF',
      '--accent-soft': 'rgba(180, 83, 9, 0.12)',
      '--btn-bg': '#181614',
      '--btn-text': '#FCFBF8',
      '--grid-line': 'rgba(24, 22, 20, 0.055)',
    },
    behavior: {
      heroPortraitIndex: 2,
      deckSpreadStyle: 'staggered',
      autoCycleDeckMs: null,
      defaultExpIndex: 2,
      defaultArchSystem: 'layja',
      archTraceMs: 3200,
      defaultSkillFilter: 'frontend',
      tickerVelocity: -12,
      danceAmplitude: 5,
      danceDuration: 4.3,
      defaultGalleryIdx: 2,
      videoReelMode: 'wave',
    },
  },
  {
    id: 'slate-teal',
    name: 'Deep Slate & Nordic Teal',
    dotColor: '#14B8A6',
    vars: {
      '--canvas-bg': '#091014',
      '--canvas-text': '#ECF5F7',
      '--canvas-muted': '#8BA3AD',
      '--canvas-border': '#1C2F38',
      '--card-bg': '#0F1A20',
      '--card-text': '#ECF5F7',
      '--card-muted': '#8BA3AD',
      '--card-border': '#1C2F38',
      '--contrast-bg': '#060B0E',
      '--contrast-card-bg': '#112028',
      '--contrast-text': '#F0F9FA',
      '--contrast-muted': '#8DA8B3',
      '--contrast-border': '#1F3540',
      '--accent': '#14B8A6',
      '--accent-hover': '#0D9488',
      '--accent-fg': '#041412',
      '--accent-soft': 'rgba(20, 184, 166, 0.14)',
      '--btn-bg': '#14B8A6',
      '--btn-text': '#041412',
      '--grid-line': 'rgba(20, 184, 166, 0.07)',
    },
    behavior: {
      heroPortraitIndex: 0,
      deckSpreadStyle: 'stacked',
      autoCycleDeckMs: 3600,
      defaultExpIndex: 1,
      defaultArchSystem: 'dds',
      archTraceMs: 1850,
      defaultSkillFilter: 'security',
      tickerVelocity: 17,
      danceAmplitude: 7,
      danceDuration: 2.9,
      defaultGalleryIdx: 0,
      videoReelMode: 'matrix',
    },
  },
  {
    id: 'platinum-indigo',
    name: 'Platinum & Royal Indigo',
    dotColor: '#4338CA',
    vars: {
      '--canvas-bg': '#F3F4F8',
      '--canvas-text': '#0E111A',
      '--canvas-muted': '#525A6E',
      '--canvas-border': '#DFE3EC',
      '--card-bg': '#FFFFFF',
      '--card-text': '#0E111A',
      '--card-muted': '#525A6E',
      '--card-border': '#DFE3EC',
      '--contrast-bg': '#0D101B',
      '--contrast-card-bg': '#161B2E',
      '--contrast-text': '#F8FAFC',
      '--contrast-muted': '#9BA4BC',
      '--contrast-border': '#262F4A',
      '--accent': '#4338CA',
      '--accent-hover': '#3730A3',
      '--accent-fg': '#FFFFFF',
      '--accent-soft': 'rgba(67, 56, 202, 0.12)',
      '--btn-bg': '#0E111A',
      '--btn-text': '#FFFFFF',
      '--grid-line': 'rgba(67, 56, 202, 0.055)',
    },
    behavior: {
      heroPortraitIndex: 1,
      deckSpreadStyle: 'cascade',
      autoCycleDeckMs: null,
      defaultExpIndex: 0,
      defaultArchSystem: 'layja',
      archTraceMs: 2400,
      defaultSkillFilter: 'devops',
      tickerVelocity: -15,
      danceAmplitude: 7.5,
      danceDuration: 3.3,
      defaultGalleryIdx: 1,
      videoReelMode: 'orbital',
    },
  },
];
