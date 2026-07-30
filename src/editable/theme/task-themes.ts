import type { CSSProperties } from 'react'
import type { TaskKey } from '@/lib/site-config'

/*
  Unified dark editorial visual language for every task.
  Only kicker/note copy varies per task — palette + fonts + shape are shared.
  Palette lifted from the reference (#050505 canvas, #ff6118 accent).
*/

export type TaskTheme = {
  kicker: string
  note: string
  dark: boolean
  fontDisplay: string
  fontBody: string
  bg: string
  surface: string
  raised: string
  text: string
  muted: string
  line: string
  accent: string
  accentSoft: string
  onAccent: string
  glow: string
  radius: string
}

const DISPLAY = "'Boldonse', 'Space Grotesk', system-ui, sans-serif"
const BODY = "'Space Grotesk', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"

const base = {
  dark: true,
  fontDisplay: DISPLAY,
  fontBody: BODY,
  bg: '#050505',
  surface: '#0a0a0a',
  raised: '#1c1c1c',
  text: '#f5f5f5',
  muted: '#d2d2d2',
  line: 'rgba(255,255,255,0.1)',
  accent: '#ff6118',
  accentSoft: 'rgba(255,97,24,0.14)',
  onAccent: '#050505',
  glow: 'rgba(255,97,24,0.22)',
  radius: '10px',
} satisfies Omit<TaskTheme, 'kicker' | 'note'>

export const taskThemes: Record<TaskKey, TaskTheme> = {
  article: { ...base, kicker: 'Field notes', note: 'Long-form dispatches, guides, and stories from the community.' },
  listing: { ...base, kicker: 'The Directory', note: 'Verified places, operators, and independent businesses worth knowing.' },
  classified: { ...base, kicker: 'Notice board', note: 'Fresh offers and time-sensitive posts ready to act on.' },
  image: { ...base, kicker: 'Visual index', note: 'A running feed of standout photography and galleries.' },
  sbm: { ...base, kicker: 'Saved shelves', note: 'Curated resources and links worth keeping close.' },
  pdf: { ...base, kicker: 'Reference Library', note: 'Downloadable guides, reports, and reference material — one file at a time.' },
  profile: { ...base, kicker: 'People index', note: 'Discover the creators, operators, and profiles behind the platform.' },
}

export function getTaskTheme(task: TaskKey): TaskTheme {
  return taskThemes[task] || taskThemes.article
}

export function taskThemeStyle(task: TaskKey): CSSProperties {
  const t = getTaskTheme(task)
  return {
    '--tk-bg': t.bg,
    '--tk-surface': t.surface,
    '--tk-raised': t.raised,
    '--tk-text': t.text,
    '--tk-muted': t.muted,
    '--tk-line': t.line,
    '--tk-accent': t.accent,
    '--tk-accent-soft': t.accentSoft,
    '--tk-on-accent': t.onAccent,
    '--tk-glow': t.glow,
    '--tk-radius': t.radius,
    '--slot4-accent': t.accent,
    '--slot4-accent-fill': t.accent,
    '--editable-font-display': t.fontDisplay,
    '--editable-font-body': t.fontBody,
    fontFamily: t.fontBody,
  } as CSSProperties
}
