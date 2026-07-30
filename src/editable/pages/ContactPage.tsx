'use client'

import { Building2, FileText, Image as ImageIcon, Mail, MapPin, Phone, Sparkles, Bookmark, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { pagesContent } from '@/editable/content/pages.content'
import { getFactoryState } from '@/design/factory/get-factory-state'
import { getProductKind } from '@/design/factory/get-product-kind'
import { EditableContactLeadForm } from '@/editable/components/EditableContactLeadForm'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { SITE_CONFIG } from '@/lib/site-config'

function getLanes(kind: ReturnType<typeof getProductKind>) {
  if (kind === 'directory') {
    return [
      { icon: Building2, title: 'Directory submissions', body: 'File a new place, propose a correction, or flag a stale entry for the manual review pass.' },
      { icon: Phone, title: 'Partnership queries', body: 'Bulk publishing, geo expansions, or coordinated launches — happy to talk it through.' },
      { icon: MapPin, title: 'Coverage requests', body: 'Missing a category or a locality? Ask and we can shape the shelf around it.' },
    ]
  }
  if (kind === 'editorial') {
    return [
      { icon: FileText, title: 'Editorial submissions', body: 'Pitch a field note, essay, or long-form piece for the shelf.' },
      { icon: Mail, title: 'Newsletter & syndication', body: 'Coordinate cross-posts, syndications, and mailing-list features.' },
      { icon: Sparkles, title: 'Contributor support', body: 'Voice, formatting, workflow — any help you need to file smoothly.' },
    ]
  }
  if (kind === 'visual') {
    return [
      { icon: ImageIcon, title: 'Visual entries', body: 'Submit a gallery, propose a feature, or ask about the visual shelf.' },
      { icon: Sparkles, title: 'Licensing & re-use', body: 'Ask about usage rights, credit conventions, and commercial requests.' },
      { icon: Mail, title: 'Media kit', body: 'Request a creator deck or feature-placement guide.' },
    ]
  }
  return [
    { icon: Bookmark, title: 'Reference submissions', body: 'Send a reference sheet, guide, or report worth adding to the Library.' },
    { icon: Mail, title: 'Partnership queries', body: 'Coordinate collaborations, curated shelves, or reference programs.' },
    { icon: Sparkles, title: 'Curator support', body: 'Help organising shelves, collections, or profile-connected boards.' },
  ]
}

export default function ContactPage() {
  const { recipe } = getFactoryState()
  const productKind = getProductKind(recipe)
  const lanes = getLanes(productKind)

  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        {/* ============ HERO ============ */}
        <section className="relative overflow-hidden border-b border-[var(--editable-border)]">
          <div className="pointer-events-none absolute -top-40 right-[-15%] h-[560px] w-[560px] rounded-full bg-[var(--slot4-accent)] opacity-[0.10] blur-[160px]" />
          <div className="relative mx-auto w-full max-w-[var(--editable-container)] px-6 pt-24 pb-16 sm:px-8 sm:pt-28 lg:px-[50px] lg:pt-[140px] lg:pb-24">
            <EditableReveal index={0}>
              <div className="editable-mono flex items-center gap-4 text-[11px] uppercase tracking-[0.32em] text-[var(--slot4-accent)]">
                <span>— {pagesContent.contact.eyebrow}</span>
                <span className="h-px w-16 bg-[var(--slot4-accent)]" />
                <span className="text-[var(--slot4-soft-muted-text)]">Reply within 48 hours</span>
              </div>
            </EditableReveal>

            <EditableReveal index={1}>
              <h1 className="editable-display mt-12 max-w-5xl text-balance text-[15vw] leading-[0.88] sm:text-[10vw] lg:text-[8vw] xl:text-[144px]">
                {pagesContent.contact.title}
              </h1>
            </EditableReveal>

            <EditableReveal index={2}>
              <p className="editable-serif mt-14 max-w-3xl text-[22px] leading-[1.4] text-white/85 sm:text-[26px]">
                {pagesContent.contact.description}
              </p>
            </EditableReveal>
          </div>
        </section>

        {/* ============ LANES + FORM ============ */}
        <section className="mx-auto w-full max-w-[var(--editable-container)] px-6 py-20 sm:px-8 sm:py-24 lg:px-[50px] lg:py-[130px]">
          <div className="grid gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <EditableReveal index={0}>
              <p className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">§ 01 — Lanes</p>
              <h2 className="editable-display mt-8 text-[42px] leading-[0.95] sm:text-[52px]">
                What are you writing<br />about?
              </h2>

              <div className="mt-12 divide-y divide-[var(--editable-border)] border-y border-[var(--editable-border)]">
                {lanes.map((lane, i) => (
                  <div key={lane.title} className="group grid items-start gap-6 py-8 md:grid-cols-[64px_1fr] md:gap-8">
                    <span className="editable-display text-[36px] leading-none text-[var(--slot4-soft-muted-text)] transition group-hover:text-[var(--slot4-accent)]">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <div className="flex items-center gap-3">
                        <lane.icon className="h-4 w-4 text-[var(--slot4-accent)]" />
                        <h3 className="editable-display text-[22px] leading-[1.05]">{lane.title}</h3>
                      </div>
                      <p className="mt-4 text-[15px] leading-[1.8] text-[var(--slot4-muted-text)]">{lane.body}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-10 flex flex-col gap-3 rounded-[10px] border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-6 text-[13px] leading-[1.7] text-[var(--slot4-muted-text)]">
                <p className="editable-mono text-[10px] uppercase tracking-[0.24em] text-[var(--slot4-accent)]">Not sure which lane?</p>
                <p>Send the note anyway — we&apos;ll route it. Real humans read every message.</p>
              </div>
            </EditableReveal>

            {/* Form panel */}
            <EditableReveal index={2}>
              <div className="rounded-[15px] border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-8 sm:p-10">
                <div className="flex items-center justify-between gap-4">
                  <p className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">§ 02 — Message us</p>
                  <span className="editable-mono text-[10px] uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
                    Reply · 48h
                  </span>
                </div>
                <h2 className="editable-display mt-6 text-[36px] leading-[1.02] sm:text-[44px]">{pagesContent.contact.formTitle}</h2>
                <EditableContactLeadForm />
                <p className="editable-mono mt-8 border-t border-[var(--editable-border)] pt-6 text-[10px] uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
                  Or write directly to {SITE_CONFIG.name} — messages land in a real inbox.
                </p>
              </div>
            </EditableReveal>
          </div>
        </section>

        {/* Footer CTA row */}
        <section className="border-t border-[var(--editable-border)]">
          <div className="mx-auto flex w-full max-w-[var(--editable-container)] flex-col items-start justify-between gap-6 px-6 py-16 sm:flex-row sm:items-center sm:px-8 lg:px-[50px]">
            <h3 className="editable-display max-w-2xl text-[32px] leading-[0.98] sm:text-[42px]">
              Prefer to browse first?
            </h3>
            <Link href="/listing" className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-white transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">
              Open The Directory <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
