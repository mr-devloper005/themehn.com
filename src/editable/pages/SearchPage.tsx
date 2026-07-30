import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Filter, Search, ChevronDown } from 'lucide-react'
import { buildPageMetadata } from '@/lib/seo'
import { fetchSiteFeed } from '@/lib/site-connector'
import { getPostTaskKey } from '@/lib/task-data'
import { getMockPostsForTask } from '@/lib/mock-posts'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { toPlainText } from '@/editable/cards/PostCards'
import { pagesContent } from '@/editable/content/pages.content'

export const revalidate = 3

const displayLabel: Record<string, string> = {
  listing: 'The Directory',
  pdf: 'Reference Library',
  article: 'Field notes',
  image: 'Visual index',
  sbm: 'Saved shelves',
  classified: 'Notice board',
  profile: 'People index',
}

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/search',
    title: pagesContent.search.metadata.title,
    description: pagesContent.search.metadata.description,
  })
}

const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ')
const compactText = (value: unknown) => typeof value === 'string' ? stripHtml(value).replace(/\s+/g, ' ').trim().toLowerCase() : ''
const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const compactRaw = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const getImage = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.find((item) => typeof item?.url === 'string')?.url : ''
  const images = Array.isArray(content.images) ? content.images.find((item) => typeof item === 'string') as string | undefined : ''
  return media || compactRaw(content.featuredImage) || compactRaw(content.image) || compactRaw(content.thumbnail) || images || ''
}
const summaryOf = (post: SitePost) => {
  const content = getContent(post)
  return toPlainText(
    (typeof post.summary === 'string' && post.summary) ||
    compactRaw(content.description) ||
    compactRaw(content.excerpt) ||
    compactRaw(content.body) ||
    '',
  )
}

const matches = (post: SitePost, query: string, category: string, task: string) => {
  const content = getContent(post)
  const typeText = compactText(content.type)
  if (typeText === 'comment') return false
  const derivedTask = getPostTaskKey(post) || typeText
  if (task && derivedTask !== task) return false
  const categoryText = compactText(content.category)
  const tagsText = compactText(Array.isArray(post.tags) ? post.tags.join(' ') : '')
  if (category && !(categoryText || tagsText).includes(category)) return false
  if (!query) return true
  return [post.title, post.summary, content.description, content.body, content.excerpt, content.category, Array.isArray(post.tags) ? post.tags.join(' ') : '']
    .some((value) => compactText(value).includes(query))
}

function SearchResultCard({ post, index }: { post: SitePost; index: number }) {
  const task = getPostTaskKey(post) as TaskKey | null
  const taskRoute = SITE_CONFIG.tasks.find((item) => item.key === task)?.route
  const href = `${taskRoute || `/${task || 'article'}`}/${post.slug}`
  const image = getImage(post)
  const summary = summaryOf(post)
  const rawLabel = SITE_CONFIG.tasks.find((item) => item.key === task)?.label || 'Entry'
  const label = displayLabel[task || ''] || rawLabel
  const featured = index === 0

  return (
    <Link href={href} className={`group block overflow-hidden rounded-[10px] border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] transition hover:border-[var(--slot4-accent)] ${featured ? 'md:col-span-2 md:row-span-2' : ''}`}>
      {image ? (
        <div className={`relative overflow-hidden bg-black ${featured ? 'aspect-[16/9]' : 'aspect-[16/10]'}`}>
          <img src={image} alt="" className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.05]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,5,0.1)_0%,rgba(5,5,5,0.9)_100%)]" />
          <span className="editable-mono absolute left-4 top-4 rounded-full bg-black/85 px-3 py-1 text-[9px] uppercase tracking-[0.24em] text-white backdrop-blur">
            {label}
          </span>
          <span className="editable-mono absolute right-4 top-4 rounded-full bg-[var(--slot4-accent)] px-3 py-1 text-[9px] uppercase tracking-[0.24em] text-[var(--slot4-on-accent)]">
            №{String(index + 1).padStart(2, '0')}
          </span>
        </div>
      ) : null}
      <div className="p-6 sm:p-7">
        {!image ? <span className="editable-mono rounded-full bg-[var(--slot4-accent)] px-3 py-1 text-[9px] uppercase tracking-[0.24em] text-[var(--slot4-on-accent)]">{label}</span> : null}
        <h2 className={`editable-display mt-6 line-clamp-3 leading-[1.02] text-white ${featured ? 'text-[36px] sm:text-[48px]' : 'text-[22px]'}`}>{post.title}</h2>
        {summary ? <p className="mt-4 line-clamp-3 text-[14px] leading-[1.7] text-[var(--slot4-muted-text)]">{summary}</p> : null}
        <span className="editable-mono mt-6 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-accent)]">
          Open entry <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  )
}

export default async function SearchPage({ searchParams }: { searchParams?: Promise<{ q?: string; category?: string; task?: string; master?: string }> }) {
  const resolved = (await searchParams) || {}
  const query = (resolved.q || '').trim()
  const normalized = query.toLowerCase()
  const category = (resolved.category || '').trim().toLowerCase()
  const task = (resolved.task || '').trim().toLowerCase()
  const useMaster = resolved.master !== '0'
  const feed = await fetchSiteFeed(useMaster ? 1000 : 300, useMaster ? { fresh: true, category: category || undefined, task: task || undefined } : undefined)
  const posts = feed?.posts?.length ? feed.posts : useMaster ? [] : SITE_CONFIG.tasks.filter((item) => item.enabled).flatMap((item) => getMockPostsForTask(item.key))
  const results = posts.filter((post) => matches(post, normalized, category, task)).slice(0, normalized ? 80 : 36)
  const enabledTasks = SITE_CONFIG.tasks.filter((item) => item.enabled)

  // Group counts by shelf for the filter chips
  const shelfCounts: Record<string, number> = {}
  results.forEach((post) => {
    const k = getPostTaskKey(post) || 'other'
    shelfCounts[k] = (shelfCounts[k] || 0) + 1
  })

  return (
    <EditableSiteShell>
      <main className="bg-[var(--slot4-page-bg)] text-[var(--slot4-page-text)]">
        {/* ============ HERO + FORM ============ */}
        <section className="relative overflow-hidden border-b border-[var(--editable-border)]">
          <div className="pointer-events-none absolute -top-40 right-[-15%] h-[560px] w-[560px] rounded-full bg-[var(--slot4-accent)] opacity-[0.10] blur-[160px]" />
          <div className="relative mx-auto w-full max-w-[var(--editable-container)] px-6 pt-20 pb-16 sm:px-8 sm:pt-24 lg:px-[50px] lg:pt-[120px] lg:pb-24">
            <div className="editable-mono flex items-center gap-4 text-[11px] uppercase tracking-[0.32em] text-[var(--slot4-accent)]">
              <span>— {pagesContent.search.hero.badge}</span>
              <span className="h-px w-16 bg-[var(--slot4-accent)]" />
              <span className="text-[var(--slot4-soft-muted-text)]">Across every shelf</span>
            </div>

            <h1 className="editable-display mt-12 max-w-5xl text-balance text-[15vw] leading-[0.88] sm:text-[10vw] lg:text-[8vw] xl:text-[128px]">
              {pagesContent.search.hero.title}
            </h1>

            <p className="editable-serif mt-12 max-w-2xl text-[20px] leading-[1.4] text-white/85 sm:text-[24px]">
              {pagesContent.search.hero.description}
            </p>

            <form action="/search" className="mt-16 border border-[var(--editable-border-strong)] bg-[var(--slot4-panel-bg)] p-6 sm:p-8">
              <input type="hidden" name="master" value="1" />
              <div className="flex flex-col gap-4 md:flex-row">
                <label className="flex flex-1 items-center gap-3 border border-[var(--editable-border-strong)] bg-[var(--slot4-page-bg)] px-5 py-4 focus-within:border-[var(--slot4-accent)]">
                  <Search className="h-4 w-4 text-[var(--slot4-accent)]" />
                  <input name="q" defaultValue={query} placeholder={pagesContent.search.hero.placeholder} className="min-w-0 flex-1 bg-transparent text-[16px] text-white outline-none placeholder:text-[var(--slot4-soft-muted-text)]" />
                </label>
                <button className="editable-mono inline-flex shrink-0 items-center justify-center gap-2 rounded-none bg-[var(--slot4-accent)] px-8 py-4 text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-on-accent)] transition hover:bg-white" type="submit">
                  Search <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="flex items-center gap-3 border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-5 py-3">
                  <Filter className="h-3.5 w-3.5 text-[var(--slot4-accent)]" />
                  <input name="category" defaultValue={category} placeholder="Filter by category" className="min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none placeholder:text-[var(--slot4-soft-muted-text)]" />
                </label>
                <label className="relative flex items-center gap-3 border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-5 py-3">
                  <select name="task" defaultValue={task} className="editable-mono w-full appearance-none bg-transparent text-[11px] uppercase tracking-[0.2em] text-white outline-none">
                    <option value="">All shelves</option>
                    {enabledTasks.map((item) => <option key={item.key} value={item.key}>{displayLabel[item.key] || item.label}</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none h-4 w-4 shrink-0 text-[var(--slot4-muted-text)]" />
                </label>
              </div>
            </form>
          </div>
        </section>

        {/* ============ RESULTS ============ */}
        <section className="mx-auto w-full max-w-[var(--editable-container)] px-6 py-20 sm:px-8 sm:py-24 lg:px-[50px] lg:py-[100px]">
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--editable-border)] pb-10">
            <div>
              <p className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
                {String(results.length).padStart(3, '0')} results
              </p>
              <h2 className="editable-display mt-5 text-[42px] leading-[0.95] sm:text-[56px] lg:text-[64px]">
                {query ? `“${query}”` : pagesContent.search.resultsTitle}
              </h2>
            </div>
            {Object.keys(shelfCounts).length ? (
              <div className="flex flex-wrap gap-2">
                {Object.entries(shelfCounts).map(([key, count]) => (
                  <span key={key} className="editable-mono rounded-full border border-[var(--editable-border)] px-3.5 py-1.5 text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-muted-text)]">
                    {displayLabel[key] || key} · {String(count).padStart(2, '0')}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {results.length ? (
            <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {results.map((post, index) => <SearchResultCard key={post.id || post.slug} post={post} index={index} />)}
            </div>
          ) : (
            <div className="mt-16 border border-dashed border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-16 text-center">
              <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">— Nothing found</p>
              <p className="editable-display mt-6 text-[42px] leading-[0.98] sm:text-[56px]">Try a different lookup.</p>
              <p className="mt-6 text-[14px] text-[var(--slot4-muted-text)]">Adjust the keyword, category, or shelf and search again.</p>
              <div className="mt-10 flex flex-wrap justify-center gap-3">
                <Link href="/listing" className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-white transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">
                  Open The Directory <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href="/pdf" className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-white transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">
                  Open Reference Library <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}
        </section>
      </main>
    </EditableSiteShell>
  )
}
