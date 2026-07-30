import type { CSSProperties } from 'react'

/*
  Montanax-inspired dark editorial system.
  Near-black canvas, hairline borders, single burnt-orange accent (#ff6118),
  Boldonse display + Space Grotesk body, 1400px container, generous section
  rhythm (80–150px).
*/

export const editableRootStyle = {
  '--slot4-page-bg': '#050505',
  '--slot4-page-text': '#f5f5f5',
  '--slot4-panel-bg': '#0a0a0a',
  '--slot4-surface-bg': '#0f0f0f',
  '--slot4-raised-bg': '#1c1c1c',
  '--slot4-muted-text': '#d2d2d2',
  '--slot4-soft-muted-text': '#8a8a8a',
  '--slot4-accent': '#ff6118',
  '--slot4-accent-fill': '#ff6118',
  '--slot4-accent-soft': 'rgba(255,97,24,0.12)',
  '--slot4-on-accent': '#050505',
  '--slot4-dark-bg': '#050505',
  '--slot4-dark-text': '#ffffff',
  '--slot4-media-bg': '#141414',
  '--slot4-cream': '#0a0a0a',
  '--slot4-warm': '#0a0a0a',
  '--slot4-lavender': '#0f0f0f',
  '--slot4-gray': '#0a0a0a',
  '--slot4-body-gradient': 'none',
  '--editable-page-bg': '#050505',
  '--editable-page-text': '#f5f5f5',
  '--editable-container': '1400px',
  '--editable-container-narrow': '1088px',
  '--editable-border': 'rgba(255,255,255,0.1)',
  '--editable-border-strong': 'rgba(255,255,255,0.18)',
  '--editable-nav-bg': '#050505',
  '--editable-nav-text': '#ffffff',
  '--editable-nav-active': '#ff6118',
  '--editable-nav-active-text': '#050505',
  '--editable-cta-bg': '#ff6118',
  '--editable-cta-text': '#050505',
  '--editable-search-bg': '#0a0a0a',
  '--editable-footer-bg': '#050505',
  '--editable-footer-text': '#ffffff',
} as CSSProperties

export const editablePalette = {
  pageBg: 'bg-[var(--slot4-page-bg)]',
  pageText: 'text-[var(--slot4-page-text)]',
  panelBg: 'bg-[var(--slot4-panel-bg)]',
  panelText: 'text-[var(--slot4-page-text)]',
  surfaceBg: 'bg-[var(--slot4-surface-bg)]',
  surfaceText: 'text-[var(--slot4-page-text)]',
  mutedText: 'text-[var(--slot4-muted-text)]',
  softMutedText: 'text-[var(--slot4-soft-muted-text)]',
  accentText: 'text-[var(--slot4-accent)]',
  accentBg: 'bg-[var(--slot4-accent-fill)]',
  accentSoftBg: 'bg-[var(--slot4-accent-soft)]',
  accentSoftText: 'text-[var(--slot4-accent)]',
  onAccentText: 'text-[var(--slot4-on-accent)]',
  darkBg: 'bg-[var(--slot4-dark-bg)]',
  darkText: 'text-[var(--slot4-dark-text)]',
  mediaBg: 'bg-[var(--slot4-media-bg)]',
  creamBg: 'bg-[var(--slot4-cream)]',
  warmBg: 'bg-[var(--slot4-warm)]',
  lavenderBg: 'bg-[var(--slot4-lavender)]',
  grayBg: 'bg-[var(--slot4-gray)]',
  border: 'border-[var(--editable-border)]',
  darkBorder: 'border-white/10',
  shadow: 'shadow-[0_1px_0_rgba(255,255,255,0.04)_inset]',
  shadowStrong: 'shadow-[0_24px_60px_rgba(0,0,0,0.6)]',
  overlay: 'bg-[linear-gradient(180deg,rgba(5,5,5,0.05),rgba(5,5,5,0.92))]',
} as const

export const editableDesignContract = {
  shell: {
    page: `min-h-screen ${editablePalette.pageBg} ${editablePalette.pageText}`,
    section: 'mx-auto w-full max-w-[var(--editable-container)] px-6 sm:px-8 lg:px-[50px]',
    sectionNarrow: 'mx-auto w-full max-w-[var(--editable-container-narrow)] px-6 sm:px-8 lg:px-[50px]',
    sectionY: 'py-20 sm:py-24 lg:py-[100px]',
    sectionYLg: 'py-24 sm:py-28 lg:py-[150px]',
    sectionYSm: 'py-14 sm:py-16 lg:py-20',
  },
  layout: {
    safeGrid: 'grid gap-6 md:grid-cols-2 xl:grid-cols-3',
    featureGrid: 'grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center',
    rail: 'flex snap-x gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
    minRailCard: 'w-[280px] shrink-0 snap-start sm:w-[320px]',
  },
  type: {
    eyebrow: 'editable-mono text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--slot4-accent)]',
    heroTitle: 'editable-display text-[13vw] leading-[0.92] sm:text-[9vw] lg:text-[6.3vw] xl:text-[5.5vw]',
    sectionTitle: 'editable-display text-4xl leading-[0.95] sm:text-5xl lg:text-[64px]',
    subTitle: 'editable-display text-3xl leading-[1.02] sm:text-4xl lg:text-[48px]',
    body: 'text-base leading-[1.6] text-[var(--slot4-muted-text)]',
    emphasis: 'editable-display text-2xl uppercase tracking-[-0.005em]',
  },
  surface: {
    card: `rounded-[10px] border ${editablePalette.border} bg-[var(--slot4-panel-bg)]`,
    soft: `rounded-[10px] border ${editablePalette.border} bg-[var(--slot4-surface-bg)]`,
    raised: `rounded-[15px] border ${editablePalette.border} bg-[var(--slot4-raised-bg)]`,
    dark: `rounded-[15px] bg-[#000000] text-white ${editablePalette.shadowStrong}`,
  },
  button: {
    primary: `inline-flex items-center justify-center gap-2 rounded-[50px] bg-[var(--slot4-accent-fill)] px-7 py-4 text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--slot4-on-accent)] transition duration-300 hover:bg-white hover:text-[var(--slot4-page-bg)]`,
    secondary: `inline-flex items-center justify-center gap-2 rounded-[50px] border border-[var(--editable-border-strong)] bg-transparent px-7 py-4 text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--slot4-page-text)] transition duration-300 hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]`,
    accent: `inline-flex items-center justify-center gap-2 rounded-[50px] bg-white px-7 py-4 text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--slot4-page-bg)] transition duration-300 hover:bg-[var(--slot4-accent)] hover:text-[var(--slot4-on-accent)]`,
    ghost: `inline-flex items-center justify-center gap-2 rounded-[5px] px-4 py-2 text-[12px] font-medium uppercase tracking-[0.18em] text-[var(--slot4-muted-text)] transition hover:text-[var(--slot4-accent)]`,
  },
  badge: {
    pill: 'inline-flex items-center gap-2 rounded-full border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]',
    accentPill: 'inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent)] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--slot4-on-accent)]',
  },
  media: {
    frame: `relative overflow-hidden rounded-[10px] ${editablePalette.mediaBg}`,
    frameFull: `relative overflow-hidden ${editablePalette.mediaBg}`,
    ratio: 'aspect-[4/3]',
    ratioWide: 'aspect-[16/9]',
    ratioTall: 'aspect-[3/4]',
  },
  motion: {
    lift: 'transition duration-500 hover:border-[var(--slot4-accent)]',
    fade: 'transition duration-500 hover:opacity-80',
    zoom: 'transition duration-700 hover:scale-[1.03]',
  },
} as const

export const aiLayoutRules = [
  'Change the full site color palette in editableRootStyle first; all sections consume those CSS variables.',
  'Keep page structure in src/editable/sections/HomeSections.tsx so AI can redesign the whole home experience in one file.',
  'Use wide readable grids and generous vertical rhythm to mirror the reference.',
  'Use horizontal rails for dense post browsing.',
  'Keep dynamic post fetching intact; do not replace posts with mock arrays.',
  'Use postHref() for all post links so task-specific routes keep working.',
] as const
