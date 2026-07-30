'use client'

import { FormEvent, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, FileText, ImageIcon, Lock, PlusCircle, Send, Sparkles, Building2, Bookmark, Megaphone, UserRound } from 'lucide-react'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableReveal } from '@/editable/shell/EditableReveal'

type DraftPost = {
  id: string
  task: TaskKey
  title: string
  category: string
  summary: string
  url: string
  image: string
  body: string
  createdAt: string
}

const STORE_KEY = 'slot4:created-posts'

const displayLabel: Record<string, string> = {
  listing: 'The Directory',
  pdf: 'Reference Library',
  article: 'Field notes',
  image: 'Visual index',
  sbm: 'Saved shelves',
  classified: 'Notice board',
  profile: 'People index',
}

const taskIcon: Record<string, typeof FileText> = {
  article: FileText,
  listing: Building2,
  classified: Megaphone,
  image: ImageIcon,
  profile: UserRound,
  pdf: FileText,
  sbm: Bookmark,
}

const fieldClass = 'rounded-[8px] border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-4 py-3.5 text-[14px] text-white outline-none transition placeholder:text-[var(--slot4-soft-muted-text)] focus:border-[var(--slot4-accent)]'

const saveDraft = (draft: DraftPost) => {
  try {
    const existing = JSON.parse(window.localStorage.getItem(STORE_KEY) || '[]')
    const list = Array.isArray(existing) ? existing : []
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft, ...list].slice(0, 50)))
  } catch {
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft]))
  }
}

export default function CreatePage() {
  const { session } = useEditableLocalAuthSession()
  const enabledTasks = useMemo(() => SITE_CONFIG.tasks.filter((task) => task.enabled), [])
  const [task, setTask] = useState<TaskKey>((enabledTasks[0]?.key || 'article') as TaskKey)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [summary, setSummary] = useState('')
  const [url, setUrl] = useState('')
  const [image, setImage] = useState('')
  const [body, setBody] = useState('')
  const [created, setCreated] = useState<DraftPost | null>(null)

  const activeTask = enabledTasks.find((item) => item.key === task) || enabledTasks[0]

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draft: DraftPost = {
      id: `draft-${Date.now()}`,
      task,
      title: title.trim(),
      category: category.trim() || 'uncategorized',
      summary: summary.trim(),
      url: url.trim(),
      image: image.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    }
    saveDraft(draft)
    setCreated(draft)
    setTitle(''); setCategory(''); setSummary(''); setUrl(''); setImage(''); setBody('')
  }

  if (!session) {
    return (
      <EditableSiteShell>
        <main className="relative overflow-hidden bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
          <div className="pointer-events-none absolute -top-40 right-[-15%] h-[520px] w-[520px] rounded-full bg-[var(--slot4-accent)] opacity-[0.10] blur-[160px]" />
          <section className="relative mx-auto grid w-full max-w-[var(--editable-container)] gap-14 px-6 py-24 sm:px-8 md:grid-cols-[0.9fr_1.1fr] lg:px-[50px] lg:py-[130px]">
            <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[15px] border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-10">
              <Lock className="h-16 w-16 text-[var(--slot4-accent)]" />
              <p className="editable-mono mt-6 text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-muted-text)]">Contributor access required</p>
            </div>
            <div className="self-center">
              <span className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                — {pagesContent.create.locked.badge}
              </span>
              <h1 className="editable-display mt-8 text-[13vw] leading-[0.9] sm:text-[8vw] lg:text-[64px]">
                {pagesContent.create.locked.title}
              </h1>
              <p className="mt-8 max-w-xl text-[17px] leading-[1.7] text-[var(--slot4-muted-text)]">
                {pagesContent.create.locked.description}
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link href="/login" className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent)] px-7 py-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-[var(--slot4-on-accent)] transition hover:bg-white">
                  Sign in <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href="/signup" className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-7 py-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-white transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">
                  Get started
                </Link>
              </div>
            </div>
          </section>
        </main>
      </EditableSiteShell>
    )
  }

  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        {/* Hero */}
        <section className="border-b border-[var(--editable-border)]">
          <div className="mx-auto w-full max-w-[var(--editable-container)] px-6 pt-20 pb-16 sm:px-8 sm:pt-24 lg:px-[50px] lg:pt-[100px] lg:pb-20">
            <EditableReveal index={0}>
              <span className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                — {pagesContent.create.hero.badge}
              </span>
              <h1 className="editable-display mt-8 max-w-3xl text-[13vw] leading-[0.9] sm:text-[9vw] lg:text-[7vw] xl:text-[96px]">
                {pagesContent.create.hero.title}
              </h1>
              <p className="mt-10 max-w-2xl text-[17px] leading-[1.7] text-[var(--slot4-muted-text)]">
                {pagesContent.create.hero.description}
              </p>
            </EditableReveal>
          </div>
        </section>

        {/* Workspace */}
        <section className="mx-auto w-full max-w-[var(--editable-container)] px-6 py-20 sm:px-8 sm:py-24 lg:px-[50px] lg:py-[100px]">
          <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr]">
            <aside>
              <span className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">— Pick a shelf</span>
              <div className="mt-8 grid gap-3">
                {enabledTasks.map((item) => {
                  const Icon = taskIcon[item.key] || FileText
                  const active = item.key === task
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTask(item.key)}
                      className={`group flex items-center gap-4 rounded-[10px] border p-5 text-left transition ${active ? 'border-[var(--slot4-accent)] bg-[var(--slot4-accent-soft)]' : 'border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] hover:border-[var(--slot4-accent)]'}`}
                    >
                      <span className={`editable-display flex h-12 w-12 shrink-0 items-center justify-center rounded-full border ${active ? 'border-[var(--slot4-accent)] bg-[var(--slot4-accent)] text-[var(--slot4-on-accent)]' : 'border-[var(--editable-border-strong)] text-[var(--slot4-accent)]'}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="editable-display block text-[16px] leading-none text-white">
                          {displayLabel[item.key] || item.label}
                        </span>
                        <span className="editable-mono mt-2 block text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                          {item.description}
                        </span>
                      </span>
                      <ArrowUpRight className={`h-4 w-4 transition ${active ? 'text-[var(--slot4-accent)]' : 'text-[var(--slot4-muted-text)] group-hover:text-[var(--slot4-accent)]'}`} />
                    </button>
                  )
                })}
              </div>
            </aside>

            <form onSubmit={submit} className="rounded-[15px] border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-8 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--editable-border)] pb-6">
                <div>
                  <span className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--slot4-muted-text)]">
                    New {displayLabel[activeTask?.key || ''] || activeTask?.label} entry
                  </span>
                  <h2 className="editable-display mt-3 text-[28px] leading-[1.02]">{pagesContent.create.formTitle}</h2>
                </div>
                <span className="editable-mono inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent-soft)] px-4 py-2 text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-accent)]">
                  <PlusCircle className="h-3.5 w-3.5" /> {session.name}
                </span>
              </div>

              <div className="mt-8 grid gap-4">
                <input className={fieldClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Entry title" required />
                <div className="grid gap-4 sm:grid-cols-2">
                  <input className={fieldClass} value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" />
                  <input className={fieldClass} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Website or source URL" />
                </div>
                <input className={fieldClass} value={image} onChange={(e) => setImage(e.target.value)} placeholder="Featured image URL" />
                <textarea className={`${fieldClass} min-h-28`} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Short summary" required />
                <textarea className={`${fieldClass} min-h-52`} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Main body — details, notes, description" required />
              </div>

              {created ? (
                <div className="mt-6 flex items-start gap-3 rounded-[10px] border border-[var(--slot4-accent)]/50 bg-[var(--slot4-accent-soft)] p-5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-[var(--slot4-accent)]" />
                  <div>
                    <p className="editable-mono text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-accent)]">{pagesContent.create.successTitle}</p>
                    <p className="mt-2 text-[14px] text-white">{created.title}</p>
                  </div>
                </div>
              ) : null}

              <button type="submit" className="mt-8 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[var(--slot4-accent)] px-6 text-[13px] font-semibold uppercase tracking-[0.18em] text-[var(--slot4-on-accent)] transition hover:bg-white">
                <Send className="h-4 w-4" /> {pagesContent.create.submitLabel}
              </button>
            </form>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}

void Sparkles
