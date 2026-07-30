import Link from 'next/link'
import { ArrowUpRight, SearchX } from 'lucide-react'
import { cn } from '@/lib/utils'

type EmptyStateProps = {
  title?: string
  description?: string
  actionLabel?: string
  actionHref?: string
  className?: string
}

export function EmptyState({
  title = 'Nothing filed here yet',
  description = 'Fresh entries appear here as soon as the shelf receives new material.',
  actionLabel = 'Back to home',
  actionHref = '/',
  className,
}: EmptyStateProps) {
  return (
    <section className={cn('rounded-[15px] border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-10 text-center', className)}>
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[var(--slot4-accent)]/40 bg-black text-[var(--slot4-accent)]">
        <SearchX className="h-6 w-6" />
      </div>
      <h2 className="editable-display mt-8 text-[28px] leading-[1.02]">{title}</h2>
      <p className="mx-auto mt-4 max-w-xl text-[14px] leading-[1.7] text-[var(--slot4-muted-text)]">{description}</p>
      <Link href={actionHref} className="editable-mono mt-8 inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-6 py-3 text-[11px] uppercase tracking-[0.22em] transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">
        {actionLabel} <ArrowUpRight className="h-4 w-4" />
      </Link>
    </section>
  )
}

export function TaskEmptyState({ taskLabel = 'entries', className }: { taskLabel?: string; className?: string }) {
  return (
    <EmptyState
      className={className}
      title={`No ${taskLabel} available yet`}
      description={`Fresh ${taskLabel} will appear here as soon as they clear the review pass.`}
      actionLabel="Back to home"
      actionHref="/"
    />
  )
}

export function ContactSuccessState({ className }: { className?: string }) {
  return (
    <EmptyState
      className={className}
      title="Message received"
      description="Thanks for reaching out. Your note is in the queue — you'll hear back within 48 hours."
      actionLabel="Back to home"
      actionHref="/"
    />
  )
}
