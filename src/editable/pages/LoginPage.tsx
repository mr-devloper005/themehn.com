import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, KeyRound, ShieldCheck } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalLoginForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'
import { SITE_CONFIG } from '@/lib/site-config'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/login', title: 'Sign in', description: pagesContent.auth.login.metadataDescription })
}

export default function LoginPage() {
  return (
    <EditableSiteShell>
      <main className="relative overflow-hidden bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        <div className="pointer-events-none absolute -top-40 right-[-15%] h-[560px] w-[560px] rounded-full bg-[var(--slot4-accent)] opacity-[0.10] blur-[160px]" />
        <section className="relative mx-auto grid min-h-[calc(100vh-8rem)] w-full max-w-[var(--editable-container)] items-stretch gap-0 px-0 lg:grid-cols-[1fr_540px]">
          {/* Editorial side */}
          <div className="flex flex-col justify-between px-6 pt-24 pb-16 sm:px-8 sm:pt-28 lg:px-[50px] lg:pt-[140px] lg:pb-[100px]">
            <div>
              <div className="editable-mono flex items-center gap-4 text-[11px] uppercase tracking-[0.32em] text-[var(--slot4-accent)]">
                <span>— {pagesContent.auth.login.badge}</span>
                <span className="h-px w-16 bg-[var(--slot4-accent)]" />
                <span className="text-[var(--slot4-soft-muted-text)]">Contributors only</span>
              </div>
              <h1 className="editable-display mt-12 max-w-2xl text-[13vw] leading-[0.9] sm:text-[9vw] lg:text-[7vw] xl:text-[104px]">
                {pagesContent.auth.login.title}
              </h1>
              <p className="editable-serif mt-12 max-w-lg text-[20px] leading-[1.4] text-white/85 sm:text-[24px]">
                {pagesContent.auth.login.description}
              </p>
            </div>

            <div className="mt-16 grid gap-6 border-t border-[var(--editable-border)] pt-10 md:grid-cols-2">
              {[
                { Icon: KeyRound, k: 'Local-first', v: 'Your account lives in your browser. No servers, no analytics.' },
                { Icon: ShieldCheck, k: 'Zero tracking', v: 'We never log who signed in or what they submitted publicly.' },
              ].map(({ Icon, k, v }) => (
                <div key={k} className="flex items-start gap-4">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--slot4-accent)]" />
                  <div>
                    <p className="editable-mono text-[11px] uppercase tracking-[0.22em] text-white">{k}</p>
                    <p className="mt-2 text-[13px] leading-6 text-[var(--slot4-muted-text)]">{v}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form panel */}
          <div className="border-l border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] px-6 py-16 sm:px-10 lg:py-[100px]">
            <div className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">— Access</div>
            <h2 className="editable-display mt-4 text-[32px] leading-[1.02]">{pagesContent.auth.login.formTitle}</h2>
            <EditableLocalLoginForm />

            <div className="editable-mono mt-10 border-t border-[var(--editable-border)] pt-6 text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
              No account?{' '}
              <Link href="/signup" className="text-[var(--slot4-accent)] underline-offset-4 hover:underline">
                {pagesContent.auth.login.createCta}
              </Link>
            </div>
            <Link href="/" className="editable-mono mt-6 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-[var(--slot4-soft-muted-text)] transition hover:text-white">
              Back to {SITE_CONFIG.name} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </main>
    </EditableSiteShell>
  )
}
