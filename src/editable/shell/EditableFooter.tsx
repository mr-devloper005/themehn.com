'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { globalContent } from '@/editable/content/global.content'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

const displayLabel: Record<string, string> = {
  listing: 'The Directory',
  pdf: 'Reference Library',
  article: 'Field notes',
  image: 'Visual index',
  sbm: 'Saved shelves',
  classified: 'Notice board',
  profile: 'People index',
}

export function EditableFooter() {
  const taskLinks = SITE_CONFIG.tasks.filter((task) => task.enabled)
  const year = new Date().getFullYear()
  const { session, logout } = useEditableLocalAuthSession()

  return (
    <footer className="bg-[var(--editable-footer-bg)] text-[var(--editable-footer-text)]">
      {/* CTA strip */}
      <div className="border-y border-[var(--editable-border)]">
        <div className="mx-auto flex w-full max-w-[var(--editable-container)] flex-col items-start gap-8 px-6 py-16 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-[50px] lg:py-20">
          <h3 className="editable-display max-w-3xl text-[42px] leading-[0.94] sm:text-[56px] lg:text-[64px]">
            Something worth<br /><span className="text-[var(--slot4-accent)]">filing?</span>
          </h3>
          <div className="flex flex-wrap gap-3">
            <Link href="/create" className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent)] px-7 py-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-[var(--slot4-on-accent)] transition hover:bg-white">
              Submit an entry <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/contact" className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-7 py-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-white transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">
              Get in touch
            </Link>
          </div>
        </div>
      </div>

      {/* Discovery grid */}
      <div className="mx-auto grid w-full max-w-[var(--editable-container)] gap-12 px-6 py-16 sm:px-8 md:grid-cols-12 lg:gap-16 lg:px-[50px]">
        <div className="md:col-span-4">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-[6px] border border-[var(--editable-border-strong)] bg-[var(--slot4-raised-bg)]">
              <img src="/favicon.png?v=20260413" alt={SITE_CONFIG.name} className="h-11 w-11 object-contain" />
            </span>
            <span className="editable-display text-[22px] leading-none">{SITE_CONFIG.name}</span>
          </Link>
          <p className="mt-6 max-w-sm text-[15px] leading-[1.7] text-[var(--slot4-muted-text)]">
            {globalContent.footer?.description || SITE_CONFIG.description}
          </p>
          
        </div>

        <div className="md:col-span-3">
          <h4 className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">Discover</h4>
          <div className="mt-5 grid gap-3">
            {taskLinks.map((task) => (
              <Link key={task.key} href={task.route} className="editable-mono group inline-flex items-center justify-between gap-2 text-[13px] uppercase tracking-[0.14em] text-[var(--slot4-muted-text)] transition hover:text-white">
                <span>{displayLabel[task.key] || task.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
              </Link>
            ))}
          </div>
        </div>

        <div className="md:col-span-2">
          <h4 className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">Resources</h4>
          <div className="mt-5 grid gap-3">
            {[
              ['About', '/about'],
              ['Contact', '/contact'],
              ['Search', '/search'],
            ].map(([label, href]) => (
              <Link key={href} href={href} className="editable-mono text-[13px] uppercase tracking-[0.14em] text-[var(--slot4-muted-text)] transition hover:text-white">
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="md:col-span-3">
          <h4 className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">Account</h4>
          <div className="mt-5 grid gap-3">
            {session ? (
              <>
                <Link href="/create" className="editable-mono text-[13px] uppercase tracking-[0.14em] text-[var(--slot4-muted-text)] transition hover:text-white">Submit an entry</Link>
                <button type="button" onClick={logout} className="editable-mono text-left text-[13px] uppercase tracking-[0.14em] text-[var(--slot4-muted-text)] transition hover:text-white">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="editable-mono text-[13px] uppercase tracking-[0.14em] text-[var(--slot4-muted-text)] transition hover:text-white">Sign in</Link>
                <Link href="/signup" className="editable-mono text-[13px] uppercase tracking-[0.14em] text-[var(--slot4-muted-text)] transition hover:text-white">Get started</Link>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--editable-border)]">
        <div className="mx-auto flex w-full max-w-[var(--editable-container)] flex-col items-start justify-between gap-4 px-6 py-8 sm:flex-row sm:items-center sm:px-8 lg:px-[50px]">
          <p className="editable-mono text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-soft-muted-text)]">
            © {year} {SITE_CONFIG.name}. {globalContent.footer?.bottomNote}
          </p>
          <p className="editable-mono text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-soft-muted-text)]">
            An independent index.
          </p>
        </div>
      </div>
    </footer>
  )
}
