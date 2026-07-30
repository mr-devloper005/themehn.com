import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Feather, CheckCircle2 } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalSignupForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { SITE_CONFIG } from '@/lib/site-config'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/signup', title: 'Get started', description: pagesContent.auth.signup.metadataDescription })
}

export default function SignupPage() {
  return (
    <EditableSiteShell>
      <main className="relative overflow-hidden bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <div className="pointer-events-none absolute -top-40 left-[-15%] h-[560px] w-[560px] rounded-full bg-[var(--slot4-accent)] opacity-[0.10] blur-[160px]" />
        <section className="relative mx-auto grid min-h-[calc(100vh-8rem)] w-full max-w-[var(--editable-container)] items-stretch gap-0 px-0 lg:grid-cols-[540px_1fr]">
          {/* Form panel */}
          <div className="border-r border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-6 py-16 sm:px-10 lg:py-[100px]">
            <div className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">— New contributor</div>
            <h1 className="editable-display mt-4 text-[32px] leading-[1.02]">{pagesContent.auth.signup.formTitle}</h1>
            <EditableLocalSignupForm />

            <div className="editable-mono mt-10 border-t border-[var(--editable-border)] pt-6 text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
              Already have one?{' '}
              <Link href="/login" className="text-[var(--slot4-accent)] underline-offset-4 hover:underline">
                {pagesContent.auth.signup.loginCta}
              </Link>
            </div>
            <Link href="/" className="editable-mono mt-6 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-[var(--slot4-soft-muted-text)] transition hover:text-white">
              Back to {SITE_CONFIG.name} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Editorial side */}
          <div className="flex flex-col justify-between px-6 pt-24 pb-16 sm:px-8 sm:pt-28 lg:px-[50px] lg:pt-[140px] lg:pb-[100px]">
            <div>
              <div className="editable-mono flex items-center gap-4 text-[11px] uppercase tracking-[0.32em] text-[var(--slot4-accent)]">
                <span>— {pagesContent.auth.signup.badge}</span>
                <span className="h-px w-16 bg-[var(--slot4-accent)]" />
                <span className="text-[var(--slot4-soft-muted-text)]">Open the workshop</span>
              </div>
              <h2 className="editable-display mt-12 max-w-2xl text-[13vw] leading-[0.9] sm:text-[9vw] lg:text-[7vw] xl:text-[104px]">
                {pagesContent.auth.signup.title}
              </h2>
              <p className="editable-serif mt-12 max-w-lg text-[20px] leading-[1.4] text-white/85 sm:text-[24px]">
                {pagesContent.auth.signup.description}
              </p>
            </div>

            <div className="mt-16 grid gap-4 border-t border-[var(--editable-border)] pt-10">
              {[
                'File new places and reference documents',
                'Track your submissions through the review pass',
                'No credit card, no email verification',
                'Downloads stay free, always',
              ].map((line, i) => (
                <div key={line} className="flex items-start gap-4">
                  <span className="editable-mono flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--slot4-accent)]/40 bg-black text-[10px] uppercase tracking-[0.16em] text-[var(--slot4-accent)]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--slot4-accent)]" />
                    <p className="text-[15px] text-white">{line}</p>
                  </div>
                </div>
              ))}
              <div className="mt-6 inline-flex items-center gap-2 text-[12px] text-[var(--slot4-muted-text)]">
                <Feather className="h-4 w-4 text-[var(--slot4-accent)]" />
                <span className="editable-mono uppercase tracking-[0.24em]">Contributor accounts are free forever.</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
