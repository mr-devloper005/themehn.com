import Link from 'next/link'
import { ArrowUpRight, ChevronDown, Download, FileText, Globe, MapPin, Phone, Search, UserRound, Building2, Bookmark } from 'lucide-react'
import { buildTaskMetadata } from '@/lib/seo'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { fetchPaginatedTaskPosts, buildPostUrl } from '@/lib/task-data'
import { dedupeUrls } from '@/editable/cards/PostCards'
import { getTaskConfig, type TaskKey } from '@/lib/site-config'
import type { SiteFeedPagination, SitePost } from '@/lib/site-connector'
import { taskPageMetadata } from '@/config/site.content'
import { taskPageVoices } from '@/editable/content/task-pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'
import { EditableReveal } from '@/editable/shell/EditableReveal'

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
const labelFor = (task: TaskKey, fallback: string) => displayLabel[task] || fallback

export const taskMetadata = (task: TaskKey, path: string) =>
  buildTaskMetadata(task, {
    path,
    title: taskPageMetadata[task]?.title,
    description: taskPageMetadata[task]?.description,
  })

const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const asText = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const images = Array.isArray(content.images) ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const image = asText(content.image) || asText(content.featuredImage) || asText(content.thumbnail)
  const logo = asText(content.logo)
  return dedupeUrls([...media, ...images, ...(isUrl(image) ? [image] : []), ...(isUrl(logo) ? [logo] : [])]).slice(0, 8)
}

const placeholder = '/placeholder.svg?height=900&width=1200'
const getImage = (post: SitePost) => getImages(post)[0] || placeholder
const getCategory = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback

const stripHtml = (value: string) => value
  .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/&quot;/gi, '"')
  .replace(/&#0?39;|&apos;/gi, "'")
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

const getSummary = (post: SitePost) => stripHtml(post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || asText(getContent(post).body))

const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}
const cleanDomain = (value: string) => value.replace(/^https?:\/\//, '').replace(/\/$/, '')

function pageHref(basePath: string, category: string, page: number) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.set('category', category)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${basePath}?${query}` : basePath
}

const taskGrid: Record<TaskKey, string> = {
  article: 'grid gap-8 md:grid-cols-2 xl:grid-cols-3',
  listing: 'grid gap-5 lg:grid-cols-2',
  classified: 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3',
  image: 'columns-1 gap-5 [column-fill:_balance] sm:columns-2 xl:columns-3',
  sbm: 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
  pdf: 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
  profile: 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}

const cardBase = 'group block rounded-[10px] border border-[var(--tk-line)] bg-[var(--tk-surface)] transition duration-500 hover:border-[var(--tk-accent)]'

export async function EditableTaskArchiveRoute({
  task,
  searchParams,
  basePath,
}: {
  task: TaskKey
  searchParams?: Promise<{ category?: string; page?: string }>
  basePath?: string
}) {
  const resolved = (await searchParams) || {}
  const page = Math.max(1, Math.floor(Number(resolved.page) || 1))
  const category = resolved.category ? normalizeCategory(resolved.category) : 'all'
  const taskConfig = getTaskConfig(task)
  const { posts, pagination } = await fetchPaginatedTaskPosts(task, { page, limit: 24, category })
  return <TaskArchiveView task={task} posts={posts} pagination={pagination} category={category} basePath={basePath || taskConfig?.route || `/${task}`} />
}

export function TaskArchiveView({ task, posts, pagination, category, basePath }: { task: TaskKey; posts: SitePost[]; pagination: SiteFeedPagination; category: string; basePath: string }) {
  const taskConfig = getTaskConfig(task)
  const voice = taskPageVoices[task]
  const theme = getTaskTheme(task)
  const page = pagination.page || 1
  const label = labelFor(task, taskConfig?.label || task)
  const categoryLabel = category === 'all' ? 'All categories' : CATEGORY_OPTIONS.find((item) => item.slug === category)?.name || category

  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--tk-bg)] text-[var(--tk-text)]">
        <header className="relative overflow-hidden border-b border-[var(--tk-line)]">
          <div className="pointer-events-none absolute -top-40 right-[-15%] h-[520px] w-[520px] rounded-full bg-[var(--tk-accent)] opacity-[0.10] blur-[160px]" />
          <div className="relative mx-auto w-full max-w-[var(--editable-container)] px-6 py-24 sm:px-8 sm:py-28 lg:px-[50px] lg:py-[130px]">
            <EditableReveal index={0}>
              <div className="editable-mono flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">
                <span>— {theme.kicker}</span>
                <span className="h-px w-8 bg-[var(--tk-accent)]" />
                <span className="text-[var(--tk-muted)]">{label}</span>
              </div>
              <h1 className="editable-display mt-10 max-w-4xl text-[13vw] leading-[0.92] sm:text-[9vw] lg:text-[7vw] xl:text-[96px]">
                {voice?.headline || `Browse ${label}`}
              </h1>
              <p className="mt-10 max-w-2xl text-[17px] leading-[1.7] text-[var(--tk-muted)]">{voice?.description || theme.note}</p>
              {voice?.chips?.length ? (
                <div className="mt-10 flex flex-wrap gap-2.5">
                  {voice.chips.map((chip) => (
                    <span key={chip} className="editable-mono rounded-full border border-[var(--tk-line)] px-3.5 py-1.5 text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                      {chip}
                    </span>
                  ))}
                </div>
              ) : null}
            </EditableReveal>

            <EditableReveal index={2} className="mt-16 flex flex-col gap-6 border-t border-[var(--tk-line)] pt-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="editable-mono text-[11px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                <span className="text-[var(--tk-text)]">{String(posts.length).padStart(2, '0')}</span> {posts.length === 1 ? 'entry' : 'entries'} — {categoryLabel}
              </p>
              <form action={basePath} className="flex items-center gap-3">
                <div className="relative">
                  <select
                    name="category"
                    defaultValue={category}
                    className="editable-mono h-12 appearance-none rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] pl-5 pr-11 text-[11px] uppercase tracking-[0.2em] text-[var(--tk-text)] outline-none transition focus:border-[var(--tk-accent)]"
                    aria-label={voice?.filterLabel || 'Filter category'}
                  >
                    <option value="all">All categories</option>
                    {CATEGORY_OPTIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tk-muted)]" />
                </div>
                <button className="editable-mono inline-flex h-12 items-center rounded-full bg-[var(--tk-accent)] px-6 text-[11px] uppercase tracking-[0.2em] text-[var(--tk-on-accent)] transition hover:bg-white">Apply</button>
              </form>
            </EditableReveal>
          </div>
        </header>

        <section className="mx-auto w-full max-w-[var(--editable-container)] px-6 py-20 sm:px-8 sm:py-24 lg:px-[50px] lg:py-[100px]">
          {posts.length ? (
            <div className={taskGrid[task]}>
              {posts.map((post, index) => (
                <EditableReveal key={post.id || post.slug} index={index}>
                  <ArchivePostCard post={post} task={task} basePath={basePath} index={index} />
                </EditableReveal>
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-xl rounded-[15px] border border-dashed border-[var(--tk-line)] bg-[var(--tk-surface)] px-8 py-16 text-center">
              <Search className="mx-auto h-7 w-7 text-[var(--tk-muted)]" />
              <h2 className="editable-display mt-8 text-[28px] leading-[1.02]">Nothing filed yet</h2>
              <p className="mt-4 text-sm leading-6 text-[var(--tk-muted)]">Try another category, or check back after new {label.toLowerCase()} land on the shelf.</p>
            </div>
          )}

          {posts.length ? (
            <nav className="editable-mono mt-20 flex items-center justify-center gap-3 text-[11px] uppercase tracking-[0.22em]">
              {pagination.hasPrevPage ? <Link href={pageHref(basePath, category, page - 1)} className="rounded-full border border-[var(--tk-line)] px-6 py-3 transition hover:border-[var(--tk-accent)]">Previous</Link> : null}
              <span className="rounded-full border border-[var(--tk-line)] bg-[var(--tk-surface)] px-6 py-3 text-[var(--tk-muted)]">Page {String(page).padStart(2, '0')} / {String(pagination.totalPages || 1).padStart(2, '0')}</span>
              {pagination.hasNextPage ? <Link href={pageHref(basePath, category, page + 1)} className="rounded-full border border-[var(--tk-line)] px-6 py-3 transition hover:border-[var(--tk-accent)]">Next</Link> : null}
            </nav>
          ) : null}
        </section>
      </main>
    </EditableSiteShell>
  )
}

function ArchivePostCard({ post, task, basePath, index }: { post: SitePost; task: TaskKey; basePath: string; index: number }) {
  const href = `${basePath}/${post.slug}` || buildPostUrl(task, post.slug)
  if (task === 'listing') return <ListingArchiveCard post={post} href={href} index={index} />
  if (task === 'classified') return <ClassifiedArchiveCard post={post} href={href} />
  if (task === 'image') return <ImageArchiveCard post={post} href={href} index={index} />
  if (task === 'sbm') return <BookmarkArchiveCard post={post} href={href} index={index} />
  if (task === 'pdf') return <PdfArchiveCard post={post} href={href} index={index} />
  if (task === 'profile') return <ProfileArchiveCard post={post} href={href} />
  return <ArticleArchiveCard post={post} href={href} index={index} />
}

function CardArrow({ label }: { label: string }) {
  return (
    <span className="editable-mono mt-6 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[var(--tk-accent)]">
      {label} <ArrowUpRight className="h-3.5 w-3.5 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </span>
  )
}

function ArticleArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  const category = getCategory(post, 'Field note')
  return (
    <Link href={href} className={`${cardBase} overflow-hidden`}>
      <div className="relative aspect-[16/11] overflow-hidden bg-[var(--tk-raised)]">
        <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
        <span className="editable-mono absolute left-4 top-4 rounded-full bg-black/85 px-3 py-1 text-[9px] uppercase tracking-[0.24em] text-white backdrop-blur">
          №{String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <div className="p-7">
        <p className="editable-mono text-[10px] uppercase tracking-[0.24em] text-[var(--tk-accent)]">{category}</p>
        <h2 className="editable-display mt-5 line-clamp-3 text-[24px] leading-[1.02]">{post.title}</h2>
        <p className="mt-4 line-clamp-2 text-[14px] leading-[1.7] text-[var(--tk-muted)]">{getSummary(post)}</p>
        <CardArrow label="Read entry" />
      </div>
    </Link>
  )
}

function ListingArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const logo = getImages(post)[0]
  const location = getField(post, ['location', 'address', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const website = getField(post, ['website', 'url'])
  return (
    <Link href={href} className={`${cardBase} grid grid-cols-[120px_1fr] gap-5 p-5 sm:grid-cols-[160px_1fr] sm:p-7`}>
      <div className="relative aspect-square overflow-hidden rounded-[8px] border border-[var(--tk-line)] bg-[var(--tk-raised)]">
        {logo ? <img src={logo} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]" /> : <Building2 className="mx-auto mt-8 h-10 w-10 text-[var(--tk-muted)]" />}
      </div>
      <div className="min-w-0 flex flex-col">
        <div className="flex items-center gap-3">
          <span className="editable-mono text-[10px] uppercase tracking-[0.24em] text-[var(--tk-accent)]">№{String(index + 1).padStart(2, '0')}</span>
          <span className="h-px w-8 bg-[var(--tk-line)]" />
          <span className="editable-mono text-[10px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">Directory entry</span>
        </div>
        <h2 className="editable-display mt-4 line-clamp-2 text-[22px] leading-[1.05]">{post.title}</h2>
        <p className="mt-3 line-clamp-2 text-[13px] leading-6 text-[var(--tk-muted)]">{getSummary(post)}</p>
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-4 text-[12px] text-[var(--tk-muted)]">
          {location ? <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> {location}</span> : null}
          {phone ? <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> {phone}</span> : null}
          {website ? <span className="inline-flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> Website</span> : null}
        </div>
      </div>
    </Link>
  )
}

function ClassifiedArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'type', 'availability'])
  return (
    <Link href={href} className={`${cardBase} flex flex-col p-7`}>
      <div className="flex items-start justify-between gap-4">
        <span className="editable-display text-[36px] leading-none text-[var(--tk-accent)]">{price || 'Open'}</span>
        {condition ? <span className="editable-mono rounded-full border border-[var(--tk-accent)]/40 px-3 py-1 text-[9px] uppercase tracking-[0.22em] text-[var(--tk-accent)]">{condition}</span> : null}
      </div>
      <h2 className="editable-display mt-8 text-[22px] leading-[1.05]">{post.title}</h2>
      <p className="mt-4 line-clamp-3 flex-1 text-[13px] leading-[1.7] text-[var(--tk-muted)]">{getSummary(post)}</p>
      <div className="mt-6 flex items-center justify-between border-t border-[var(--tk-line)] pt-5 text-[11px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
        <span className="inline-flex items-center gap-1.5 editable-mono">{location ? <><MapPin className="h-3.5 w-3.5" /> {location}</> : 'Notice'}</span>
        <ArrowUpRight className="h-4 w-4 text-[var(--tk-accent)] transition group-hover:translate-x-0.5" />
      </div>
    </Link>
  )
}

function ImageArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const image = getImage(post)
  return (
    <Link href={href} className="group mb-5 block break-inside-avoid overflow-hidden rounded-[10px] border border-[var(--tk-line)] bg-[var(--tk-surface)] transition duration-500 hover:border-[var(--tk-accent)]">
      <div className={`relative overflow-hidden ${index % 3 === 0 ? 'aspect-[3/4]' : 'aspect-[4/3]'}`}>
        <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(0,0,0,0.85))] opacity-90 transition group-hover:opacity-100" />
        <div className="absolute inset-x-0 bottom-0 p-6">
          <h2 className="editable-display line-clamp-2 text-[18px] leading-[1.05] text-white">{post.title}</h2>
          <span className="editable-mono mt-3 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[var(--tk-accent)]">
            Open <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

function BookmarkArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <Link href={href} className={`${cardBase} p-7`}>
      <div className="flex items-start justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--tk-line)] text-[var(--tk-accent)]">
          <Bookmark className="h-5 w-5" />
        </span>
        <span className="editable-mono text-[10px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">Shelf №{String(index + 1).padStart(2, '0')}</span>
      </div>
      <h2 className="editable-display mt-8 line-clamp-2 text-[20px] leading-[1.05]">{post.title}</h2>
      <p className="mt-3 line-clamp-2 text-[13px] leading-6 text-[var(--tk-muted)]">{getSummary(post)}</p>
      {website ? <p className="editable-mono mt-5 truncate text-[11px] uppercase tracking-[0.2em] text-[var(--tk-accent)]">{cleanDomain(website)}</p> : null}
    </Link>
  )
}

function PdfArchiveCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const category = getCategory(post, 'Reference')
  return (
    <Link href={href} className={`${cardBase} flex flex-col p-7`}>
      <div className="flex items-start justify-between gap-4">
        <div className="editable-display flex h-16 w-14 items-center justify-center rounded-[4px] border border-[var(--tk-accent)]/40 bg-black text-[10px] uppercase tracking-[0.15em] text-[var(--tk-accent)]">
          REF
        </div>
        <span className="editable-mono rounded-full border border-[var(--tk-line)] px-3 py-1 text-[9px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">
          №{String(index + 1).padStart(2, '0')} · {category}
        </span>
      </div>
      <h2 className="editable-display mt-8 line-clamp-3 text-[22px] leading-[1.05]">{post.title}</h2>
      <p className="mt-4 line-clamp-3 flex-1 text-[13px] leading-[1.7] text-[var(--tk-muted)]">{getSummary(post)}</p>
      <span className="editable-mono mt-6 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[var(--tk-accent)]">
        Open reference <Download className="h-4 w-4" />
      </span>
    </Link>
  )
}

function ProfileArchiveCard({ post, href }: { post: SitePost; href: string }) {
  const avatar = getImages(post)[0]
  const role = getField(post, ['role', 'designation', 'company', 'location'])
  return (
    <Link href={href} className={`${cardBase} flex flex-col items-center p-7 text-center`}>
      <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-[var(--tk-line)] bg-[var(--tk-raised)]">
        {avatar ? <img src={avatar} alt="" className="h-full w-full object-cover" /> : <UserRound className="h-10 w-10 text-[var(--tk-muted)]" />}
      </div>
      <h2 className="editable-display mt-6 text-[18px] leading-[1.05]">{post.title}</h2>
      {role ? <p className="editable-mono mt-2 text-[10px] uppercase tracking-[0.22em] text-[var(--tk-accent)]">{role}</p> : null}
      <p className="mt-4 line-clamp-2 text-[13px] leading-6 text-[var(--tk-muted)]">{getSummary(post)}</p>
    </Link>
  )
}

void FileText
