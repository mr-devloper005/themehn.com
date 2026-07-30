import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

export default function AboutPage() {
  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-page-bg)]">
        {/* ============ HERO ============ */}
        <section className="relative overflow-hidden border-b border-[var(--editable-border)]">
          <div className="pointer-events-none absolute -top-40 right-[-15%] h-[560px] w-[560px] rounded-full bg-[var(--slot4-accent)] opacity-[0.10] blur-[160px]" />
          <div className="relative mx-auto w-full max-w-[var(--editable-container)] px-6 pt-24 pb-24 sm:px-8 sm:pt-28 lg:px-[50px] lg:pt-[140px] lg:pb-[130px]">
            <EditableReveal index={0}>
              <div className="editable-mono flex items-center gap-4 text-[11px] uppercase tracking-[0.32em] text-[var(--slot4-accent)]">
                <span>— {pagesContent.about.badge}</span>
                <span className="h-px w-16 bg-[var(--slot4-accent)]" />
                <span className="text-[var(--slot4-soft-muted-text)]">Est. an independent index</span>
              </div>
            </EditableReveal>

            <EditableReveal index={1}>
              <h1 className="editable-display mt-12 max-w-6xl text-balance text-[15vw] leading-[0.88] sm:text-[10vw] lg:text-[8vw] xl:text-[152px]">
                A quiet index,<br /><span className="text-[var(--slot4-accent)]">kept honest.</span>
              </h1>
            </EditableReveal>

            <EditableReveal index={2}>
              <p className="editable-serif mt-16 max-w-3xl text-[22px] leading-[1.4] text-white/85 sm:text-[26px]">
                {pagesContent.about.description}
              </p>
            </EditableReveal>

            {/* Stats band, derived from real content */}
            <EditableReveal index={3}>
              <div className="mt-20 grid grid-cols-2 divide-x divide-[var(--editable-border)] border-y border-[var(--editable-border)] md:grid-cols-4">
                {[
                  { k: '02', v: 'Shelves' },
                  { k: '00', v: 'Trackers' },
                  { k: '48h', v: 'Reply window' },
                  { k: '100%', v: 'Free downloads' },
                ].map(({ k, v }) => (
                  <div key={k} className="px-5 py-8">
                    <p className="editable-display text-[48px] leading-none text-white sm:text-[64px]">{k}</p>
                    <p className="editable-mono mt-4 text-[10px] uppercase tracking-[0.28em] text-[var(--slot4-muted-text)]">{v}</p>
                  </div>
                ))}
              </div>
            </EditableReveal>
          </div>
        </section>

        {/* ============ STORY (two-spread) ============ */}
        <section className="border-b border-[var(--editable-border)]">
          <div className="mx-auto w-full max-w-[var(--editable-container)] px-6 py-20 sm:px-8 sm:py-24 lg:px-[50px] lg:py-[140px]">
            <div className="grid gap-16 lg:grid-cols-[0.9fr_1.1fr]">
              <EditableReveal index={0}>
                <p className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">§ 01 — Our story</p>
                <h2 className="editable-display mt-8 text-[42px] leading-[0.95] sm:text-[64px] lg:text-[80px]">
                  {pagesContent.about.title}
                </h2>
                <div className="mt-12 border-l-2 border-[var(--slot4-accent)] pl-6">
                  <p className="editable-serif text-[20px] leading-[1.4] text-white/90 sm:text-[24px]">
                    &ldquo;A calmly-maintained shelf beats a noisy one.&rdquo;
                  </p>
                  <p className="editable-mono mt-4 text-[10px] uppercase tracking-[0.24em] text-[var(--slot4-muted-text)]">
                    — The editors
                  </p>
                </div>
              </EditableReveal>

              <EditableReveal index={2} className="space-y-8 text-[17px] leading-[1.8] text-[var(--slot4-muted-text)]">
                {pagesContent.about.paragraphs.map((paragraph, i) => (
                  <p key={paragraph} className={i === 0 ? 'text-[19px] text-white/90' : ''}>
                    {paragraph}
                  </p>
                ))}
                <div className="pt-4">
                  <Link href="/contact" className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-white transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">
                    Say hello <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </EditableReveal>
            </div>
          </div>
        </section>

        {/* ============ PRINCIPLES ============ */}
        <section className="border-b border-[var(--editable-border)]">
          <div className="mx-auto w-full max-w-[var(--editable-container)] px-6 py-20 sm:px-8 sm:py-24 lg:px-[50px] lg:py-[140px]">
            <EditableReveal index={0}>
              <p className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">§ 02 — Principles</p>
              <h2 className="editable-display mt-8 max-w-4xl text-[42px] leading-[0.95] sm:text-[64px] lg:text-[80px]">
                Three rules the<br />shelf is built on.
              </h2>
            </EditableReveal>

            <div className="mt-20 divide-y divide-[var(--editable-border)] border-y border-[var(--editable-border)]">
              {pagesContent.about.values.map((value, i) => (
                <EditableReveal key={value.title} index={i + 1}>
                  <div className="group grid items-center gap-8 py-14 md:grid-cols-[100px_1fr_1fr] md:gap-16">
                    <div className="editable-display text-[64px] leading-none text-[var(--slot4-soft-muted-text)] transition group-hover:text-[var(--slot4-accent)]">
                      {String(i + 1).padStart(2, '0')}
                    </div>
                    <h3 className="editable-display text-[32px] leading-[1.02] sm:text-[42px] lg:text-[52px]">{value.title}</h3>
                    <p className="text-[16px] leading-[1.8] text-[var(--slot4-muted-text)] sm:text-[17px]">{value.description}</p>
                  </div>
                </EditableReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ============ CTA ============ */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[400px] bg-[radial-gradient(60%_60%_at_50%_100%,rgba(255,97,24,0.18),transparent_70%)]" />
          <div className="relative mx-auto flex w-full max-w-[var(--editable-container)] flex-col items-center gap-10 px-6 py-24 text-center sm:px-8 sm:py-28 lg:px-[50px] lg:py-[140px]">
            <EditableReveal index={0}>
              <p className="editable-mono text-[11px] uppercase tracking-[0.32em] text-[var(--slot4-accent)]">— Come and file something</p>
            </EditableReveal>
            <EditableReveal index={1}>
              <h2 className="editable-display max-w-4xl text-[13vw] leading-[0.92] sm:text-[9vw] lg:text-[7vw] xl:text-[112px]">
                Add to the shelf.
              </h2>
            </EditableReveal>
            <EditableReveal index={2}>
              <div className="flex flex-wrap justify-center gap-3">
                <Link href="/create" className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent)] px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-[var(--slot4-on-accent)] transition hover:bg-white">
                  Submit an entry <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href="/contact" className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-white transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">
                  Talk to {SITE_CONFIG.name}
                </Link>
              </div>
            </EditableReveal>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
