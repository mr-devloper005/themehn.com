import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Bookmark, Building2, Camera, CheckCircle2, Download, ExternalLink, FileText, Globe2, Mail, MapPin, Phone, ShieldCheck, Tag, UserRound } from 'lucide-react'
import { buildPostMetadata, buildTaskMetadata } from '@/lib/seo'
import { fetchArticleComments, fetchTaskPostBySlug, fetchTaskPosts } from '@/lib/task-data'
import { dedupeUrls } from '@/editable/cards/PostCards'
import { getTaskConfig, SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableArticleComments } from '@/editable/components/EditableArticleComments'
import { getTaskTheme, taskThemeStyle } from '@/editable/theme/task-themes'
import { EditableReveal } from '@/editable/shell/EditableReveal'
import { Ads, getSlotSizes } from '@/lib/ads'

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
const pickFirst = <T,>(arr: readonly T[]): T => arr[0]

export async function generateEditableDetailMetadata(task: TaskKey, params: Promise<{ slug?: string; username?: string }>) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  return post ? await buildPostMetadata(task, post) : await buildTaskMetadata(task)
}

export async function EditableTaskDetailRoute({ task, params }: { task: TaskKey; params: Promise<{ slug?: string; username?: string }> }) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  if (!post) notFound()
  const related = (await fetchTaskPosts(task, 7)).filter((item) => item.slug !== post.slug).slice(0, 4)
  const comments = task === 'article' ? await fetchArticleComments(post.slug, 50) : []
  const pdfMeta = task === 'pdf' ? await fetchPdfMeta(getField(post, ['fileUrl', 'pdfUrl', 'documentUrl', 'url'])) : null
  return <TaskDetailView task={task} post={post} related={related} comments={comments} pdfMeta={pdfMeta} />
}

// Best-effort PDF metadata probe. HEAD → Content-Length; a small ranged GET
// scans for the largest `/Count N` in the Pages tree. Fails silently on any
// network / CORS / non-PDF response so the page still renders.
type PdfMeta = { size: string; pages: string }
const bytesToLabel = (bytes: number) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}
async function fetchPdfMeta(url: string): Promise<PdfMeta | null> {
  if (!url || !/^https?:\/\//i.test(url)) return null
  const meta: PdfMeta = { size: '', pages: '' }
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 4000)
    const head = await fetch(url, { method: 'HEAD', signal: controller.signal, next: { revalidate: 3600 } })
    clearTimeout(timer)
    const len = Number(head.headers.get('content-length') || 0)
    if (len > 0) meta.size = bytesToLabel(len)
  } catch { /* ignore */ }
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 5000)
    const res = await fetch(url, {
      method: 'GET',
      headers: { Range: 'bytes=0-1048575' }, // first 1 MB is enough for most PDF trailers
      signal: controller.signal,
      next: { revalidate: 3600 },
    })
    clearTimeout(timer)
    if (res.ok || res.status === 206) {
      const buffer = await res.arrayBuffer()
      const text = new TextDecoder('latin1').decode(new Uint8Array(buffer))
      let best = 0
      const re = /\/Count\s+(\d+)/g
      let match: RegExpExecArray | null
      while ((match = re.exec(text)) !== null) {
        const n = Number(match[1])
        if (n > best && n < 20000) best = n
      }
      if (best > 0) meta.pages = String(best)
    }
  } catch { /* ignore */ }
  if (!meta.size && !meta.pages) return null
  return meta
}

const getContent = (post: SitePost) => post.content && typeof post.content === 'object' ? post.content as Record<string, unknown> : {}
const asText = (value: unknown) => typeof value === 'string' ? value.trim() : ''
const isUrl = (value: string) => value.startsWith('/') || /^https?:\/\//i.test(value)

const getField = (post: SitePost, keys: string[]) => {
  const content = getContent(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}

const getImages = (post: SitePost) => {
  const content = getContent(post)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url).filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const images = Array.isArray(content.images) ? content.images.filter((url): url is string => typeof url === 'string' && isUrl(url)) : []
  const singleImages = ['image', 'featuredImage', 'thumbnail', 'logo', 'avatar'].map((key) => asText(content[key])).filter((url) => url && isUrl(url))
  return dedupeUrls([...media, ...images, ...singleImages]).slice(0, 12)
}

const getBody = (post: SitePost) => {
  const content = getContent(post)
  return asText(content.body) || asText(content.description) || asText(content.details) || post.summary || 'Details will appear here once the entry is filed.'
}

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const safeUrl = (value: string) => /^https?:\/\//i.test(value) ? value : '#'

const linkifyMarkdown = (value: string) => value
  .replace(/\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/gi, (_match, label, url) => `<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${label}</a>`)

const linkifyText = (value: string) => linkifyMarkdown(value)
  .replace(/(^|[\s(>])((https?:\/\/)[^\s<)]+)/gi, (_match, prefix, url) => `${prefix}<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${url}</a>`)

const hardenLinks = (html: string) => html.replace(/<a\s+([^>]*href=["'][^"']+["'][^>]*)>/gi, (_match, attrs) => {
  let next = String(attrs).replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  if (!/\starget=/i.test(next)) next += ' target="_blank"'
  if (!/\srel=/i.test(next)) next += ' rel="nofollow noopener noreferrer"'
  return `<a ${next}>`
})

const sanitizeHtml = (html: string) => hardenLinks(html
  .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
  .replace(/<(iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
  .replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  .replace(/(href|src)=(['"])javascript:[\s\S]*?\2/gi, '$1="#"'))

const formatPlainText = (raw: string) => {
  const value = raw.trim()
  if (!value) return ''
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitizeHtml(linkifyMarkdown(value))
  return value
    .split(/\n{2,}/)
    .map((part) => `<p>${linkifyText(escapeHtml(part).replace(/\n/g, '<br />'))}</p>`)
    .join('')
}

const summaryText = (post: SitePost) => post.summary || asText(getContent(post).description) || asText(getContent(post).excerpt) || ''
const stripHtml = (value: string) => value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const comparable = (value: string) => stripHtml(value).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const leadText = (post: SitePost) => {
  const summary = summaryText(post)
  if (!summary) return ''
  const lead = stripHtml(summary)
  if (!lead) return ''
  const leadKey = comparable(lead)
  return leadKey && comparable(getBody(post)).includes(leadKey) ? '' : lead
}
const categoryOf = (post: SitePost, fallback: string) => asText(getContent(post).category) || post.tags?.[0] || fallback
const mapSrcFor = (post: SitePost) => {
  const address = getField(post, ['address', 'location', 'city'])
  const lat = getField(post, ['lat', 'latitude'])
  const lng = getField(post, ['lng', 'lon', 'longitude'])
  if (lat && lng) return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&z=14&output=embed`
  if (address) return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=13&output=embed`
  return ''
}

// PDF quick-facts helpers (no dates rendered anywhere).
// Prefers explicit fields on the post, then the fetched pdfMeta, then em-dash.
const pdfPages = (post: SitePost, meta?: PdfMeta | null) => getField(post, ['pages', 'pageCount']) || meta?.pages || '—'
const pdfSize = (post: SitePost, meta?: PdfMeta | null) => getField(post, ['fileSize', 'size']) || meta?.size || '—'
const pdfAuthor = (post: SitePost) => getField(post, ['author', 'contributor', 'uploader', 'source']) || SITE_CONFIG.name

export function TaskDetailView({ task, post, related, comments = [], pdfMeta = null }: { task: TaskKey; post: SitePost; related: SitePost[]; comments?: Array<{ id: string; name: string; comment: string; createdAt: string }>; pdfMeta?: PdfMeta | null }) {
  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="min-h-screen bg-[var(--tk-bg)] text-[var(--tk-text)]">
        {task === 'listing' ? <ListingDetail post={post} related={related} /> : null}
        {task === 'classified' ? <ClassifiedDetail post={post} related={related} /> : null}
        {task === 'image' ? <ImageDetail post={post} related={related} /> : null}
        {task === 'sbm' ? <BookmarkDetail post={post} related={related} /> : null}
        {task === 'pdf' ? <PdfDetail post={post} related={related} pdfMeta={pdfMeta} /> : null}
        {task === 'profile' ? <ProfileDetail post={post} related={related} /> : null}
        {task === 'article' ? <ArticleDetail post={post} related={related} comments={comments} /> : null}
      </main>
    </EditableSiteShell>
  )
}

function Kicker({ task, children }: { task: TaskKey; children: React.ReactNode }) {
  const theme = getTaskTheme(task)
  return (
    <div className="editable-mono flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">
      <span>— {theme.kicker}</span>
      <span className="h-px w-8 bg-[var(--tk-accent)]" />
      <span className="text-[var(--tk-muted)]">{children}</span>
    </div>
  )
}

function BackLink({ task }: { task: TaskKey }) {
  const taskConfig = getTaskConfig(task)
  return (
    <Link href={taskConfig?.route || '/'} className="editable-mono inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[var(--tk-muted)] transition hover:text-[var(--tk-text)]">
      <ArrowLeft className="h-4 w-4" /> Back to {labelFor(task, taskConfig?.label || 'index').toLowerCase()}
    </Link>
  )
}

/* ============================== ARTICLE ============================== */
function ArticleDetail({ post, related, comments }: { post: SitePost; related: SitePost[]; comments: Array<{ id: string; name: string; comment: string; createdAt: string }> }) {
  const images = getImages(post)
  return (
    <>
      <article className="mx-auto max-w-4xl px-6 py-20 sm:px-8 sm:py-24 lg:py-[130px]">
        <BackLink task="article" />
        <EditableReveal index={1}>
          <p className="editable-mono mt-14 text-[11px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">— {categoryOf(post, 'Field note')}</p>
          <h1 className="editable-display mt-8 text-balance text-[13vw] leading-[0.92] sm:text-[8vw] lg:text-[80px]">{post.title}</h1>
        </EditableReveal>
        {images[0] ? (
          <EditableReveal index={2}>
            <img src={images[0]} alt="" className="mt-14 aspect-[16/9] w-full rounded-[10px] border border-[var(--tk-line)] object-cover" />
          </EditableReveal>
        ) : null}
        <BodyContent post={post} />
        <EditableArticleComments slug={post.slug} comments={comments} />
      </article>
      <RelatedStrip task="article" related={related} />
    </>
  )
}

/* ============================== LISTING — Cinematic directory spread ============================== */
function ListingDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const hero = images[0]
  const gallery = images.slice(1, 9)
  const address = getField(post, ['address', 'location', 'city'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  const hours = getField(post, ['hours', 'openHours', 'schedule']) || 'By appointment'
  const category = getField(post, ['category']) || 'Independent'
  const mapSrc = mapSrcFor(post)
  const lead = leadText(post)

  const facts = [
    { label: 'Location', value: address || 'On request', Icon: MapPin },
    { label: 'Phone', value: phone || '—', Icon: Phone },
    { label: 'Hours', value: hours, Icon: ShieldCheck },
    { label: 'Filed under', value: category, Icon: Tag },
    { label: 'Status', value: 'Manually reviewed', Icon: CheckCircle2 },
  ]

  return (
    <>
      {/* ── Cinematic hero: full-bleed image, giant fluid title, ticker facts ── */}
      <section className="relative overflow-hidden bg-black">
        {hero ? (
          <>
            <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,5,0.35)_0%,rgba(5,5,5,0.55)_55%,rgba(5,5,5,0.98)_100%)]" />
          </>
        ) : null}
        <div className="relative mx-auto w-full max-w-[var(--editable-container)] px-6 pt-12 pb-24 sm:px-8 sm:pt-16 sm:pb-28 lg:px-[50px] lg:pt-16 lg:pb-[140px]">
          <BackLink task="listing" />

          <EditableReveal index={1}>
            <div className="editable-mono mt-16 flex items-center gap-4 text-[11px] uppercase tracking-[0.32em] text-[var(--tk-accent)]">
              <span>— The Directory</span>
              <span className="h-px w-12 bg-[var(--tk-accent)]" />
              <span className="text-white/60">{category}</span>
            </div>
          </EditableReveal>

          <EditableReveal index={2}>
            <h1 className="editable-display mt-8 text-balance text-[15vw] leading-[0.88] text-white sm:text-[11vw] lg:text-[9vw] xl:text-[152px]">
              {post.title}
            </h1>
          </EditableReveal>

          {lead ? (
            <EditableReveal index={3}>
              <p className="editable-serif mt-12 max-w-3xl text-[22px] leading-[1.4] text-white/85 sm:text-[26px]">
                {lead}
              </p>
            </EditableReveal>
          ) : null}
        </div>

        {/* Ticker facts */}
        <div className="relative border-y border-white/10 bg-black/70 backdrop-blur">
          <div className="mx-auto grid w-full max-w-[var(--editable-container)] grid-cols-2 divide-x divide-white/10 md:grid-cols-5">
            {facts.map(({ label, value, Icon }) => (
              <div key={label} className="flex items-center gap-3 px-5 py-5">
                <Icon className="h-4 w-4 shrink-0 text-[var(--tk-accent)]" />
                <div className="min-w-0">
                  <p className="editable-mono text-[9px] uppercase tracking-[0.28em] text-white/45">{label}</p>
                  <p className="mt-1 truncate text-[13px] text-white">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Editorial spread ── */}
      <section className="mx-auto w-full max-w-[var(--editable-container)] px-6 py-24 sm:px-8 sm:py-28 lg:px-[50px] lg:py-[140px]">
        <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_420px]">
          {/* LEFT column — big editorial body */}
          <article className="min-w-0">
            <EditableReveal index={0}>
              <div className="editable-mono flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">
                <span className="editable-display text-[48px] leading-none text-[var(--tk-accent)]">§</span>
                <span>— The record</span>
              </div>
              <h2 className="editable-display mt-8 text-[42px] leading-[0.95] sm:text-[56px] lg:text-[72px]">
                A closer look at<br />the entry.
              </h2>
            </EditableReveal>

            <div className="mt-14 grid gap-12 md:grid-cols-[1fr_1fr] md:gap-16">
              <BodyContent post={post} />
              <div className="hidden md:block">
                <div className="sticky top-24 rounded-[15px] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-8">
                  <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">— Editorial notes</p>
                  <p className="editable-serif mt-6 text-[24px] leading-[1.3] text-white">
                    “Every place on the shelf clears the same review pass. No sponsored slots, no paid promotion.”
                  </p>
                  <p className="editable-mono mt-6 text-[10px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">
                    — The editors
                  </p>
                </div>
              </div>
            </div>

            {Array.isArray(post.tags) && post.tags.length ? (
              <div className="mt-12 border-t border-[var(--tk-line)] pt-8">
                <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">— Filed under</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {post.tags.slice(0, 12).map((tag) => (
                    <span key={tag} className="editable-mono rounded-full border border-[var(--tk-line)] px-4 py-2 text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)] transition hover:border-[var(--tk-accent)] hover:text-[var(--tk-accent)]">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {gallery.length ? (
              <div className="mt-20">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">— Visual record</p>
                    <h3 className="editable-display mt-4 text-[32px] leading-[1.02] sm:text-[42px]">Gallery.</h3>
                  </div>
                  <span className="editable-mono text-[10px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">
                    {String(gallery.length).padStart(2, '0')} images
                  </span>
                </div>
                <div className="mt-8 grid gap-3 sm:grid-cols-6 sm:grid-rows-2">
                  {gallery.map((image, i) => {
                    // Editorial collage — first image spans 4x2, rest tile
                    const span = i === 0 ? 'sm:col-span-4 sm:row-span-2 aspect-[4/3]' : 'sm:col-span-2 aspect-[4/3]'
                    return (
                      <img key={`${image}-${i}`} src={image} alt="" className={`${span} h-full w-full overflow-hidden rounded-[10px] border border-[var(--tk-line)] object-cover transition duration-700 hover:scale-[1.02]`} />
                    )
                  })}
                </div>
              </div>
            ) : null}

            {mapSrc ? (
              <div className="mt-20 overflow-hidden rounded-[15px] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
                <div className="flex items-center justify-between border-b border-[var(--tk-line)] px-6 py-5">
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-[var(--tk-accent)]" />
                    <span className="editable-mono text-[11px] uppercase tracking-[0.22em] text-white">{address || 'Location'}</span>
                  </div>
                  <span className="editable-mono text-[10px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">Interactive map</span>
                </div>
                <iframe src={mapSrc} title="Map" loading="lazy" className="h-[440px] w-full border-0" />
              </div>
            ) : null}
          </article>

          {/* RIGHT column — sticky contact record */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-[15px] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
              <div className="border-b border-[var(--tk-line)] bg-black px-7 py-6">
                <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">— Contact record</p>
                <p className="editable-display mt-3 text-[24px] leading-[1.05] text-white">{post.title}</p>
              </div>
              <div className="grid gap-2 p-5">
                {address ? <ContactRow Icon={MapPin} label="Address" value={address} /> : null}
                {phone ? <ContactRow Icon={Phone} label="Phone" value={phone} href={`tel:${phone}`} /> : null}
                {email ? <ContactRow Icon={Mail} label="Email" value={email} href={`mailto:${email}`} /> : null}
                {website ? <ContactRow Icon={Globe2} label="Website" value={website.replace(/^https?:\/\//, '').replace(/\/$/, '')} href={website} external /> : null}
                <ContactRow Icon={ShieldCheck} label="Hours" value={hours} />
              </div>
              <div className="border-t border-[var(--tk-line)] p-5">
                {website ? (
                  <Link href={website} target="_blank" rel="noreferrer" className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--tk-accent)] px-6 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--tk-on-accent)] transition hover:bg-white">
                    Visit official site <ExternalLink className="h-4 w-4" />
                  </Link>
                ) : phone ? (
                  <a href={`tel:${phone}`} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--tk-accent)] px-6 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--tk-on-accent)] transition hover:bg-white">
                    Call now <Phone className="h-4 w-4" />
                  </a>
                ) : null}
              </div>
            </div>

            <div className="rounded-[15px] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-7">
              <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">— Trust panel</p>
              <div className="mt-6 grid gap-4">
                {[
                  { label: 'Manually reviewed', body: 'Cleared the editor pass before filing.' },
                  { label: 'Independent', body: 'No sponsored slot, no paid promotion.' },
                  { label: 'Contact verified', body: 'Details confirmed at the time of filing.' },
                ].map(({ label, body }) => (
                  <div key={label} className="flex items-start gap-4 border-t border-[var(--tk-line)] pt-4 first:border-t-0 first:pt-0">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tk-accent)]" />
                    <div>
                      <p className="editable-mono text-[10px] uppercase tracking-[0.22em] text-white">{label}</p>
                      <p className="mt-1 text-[12px] leading-6 text-[var(--tk-muted)]">{body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Ads slot="sidebar" size={pickFirst(getSlotSizes('sidebar'))} showLabel className="w-full" />
          </aside>
        </div>
      </section>

      <RelatedStrip task="listing" related={related} />
    </>
  )
}

/* ============================== CLASSIFIED ============================== */
function ClassifiedDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const price = getField(post, ['price', 'amount', 'budget'])
  const location = getField(post, ['location', 'address', 'city'])
  const condition = getField(post, ['condition', 'availability', 'type'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const website = getField(post, ['website', 'url'])
  return (
    <>
      <section className="mx-auto grid w-full max-w-[var(--editable-container)] gap-14 px-6 py-20 sm:px-8 sm:py-24 lg:grid-cols-[380px_minmax(0,1fr)] lg:px-[50px] lg:py-[100px]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <BackLink task="classified" />
          <div className="mt-10 rounded-[15px] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-8">
            <Kicker task="classified">{condition || 'Notice'}</Kicker>
            <h1 className="editable-display mt-6 text-[28px] leading-[1.02]">{post.title}</h1>
            <p className="editable-display mt-8 text-[56px] leading-none text-[var(--tk-accent)]">{price || 'Open'}</p>
            {location ? <p className="editable-mono mt-4 text-[11px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">📍 {location}</p> : null}
            <div className="mt-8 flex flex-col gap-3">
              {phone ? <a href={`tel:${phone}`} className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--tk-accent)] px-6 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--tk-on-accent)] transition hover:bg-white"><Phone className="h-4 w-4" /> Call now</a> : null}
              {email ? <a href={`mailto:${email}`} className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--tk-line)] px-6 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] transition hover:border-[var(--tk-accent)]"><Mail className="h-4 w-4" /> Email</a> : null}
              {website ? <a href={website} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--tk-line)] px-6 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] transition hover:border-[var(--tk-accent)]"><ExternalLink className="h-4 w-4" /> Website</a> : null}
            </div>
          </div>
        </aside>
        <article className="min-w-0">
          {images.length ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {images.slice(0, 4).map((image, i) => (
                <img key={`${image}-${i}`} src={image} alt="" className="aspect-[4/3] w-full rounded-[10px] border border-[var(--tk-line)] object-cover" />
              ))}
            </div>
          ) : null}
          <BodyContent post={post} />
        </article>
      </section>
      <RelatedStrip task="classified" related={related} />
    </>
  )
}

/* ============================== IMAGE ============================== */
function ImageDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const gallery = images.length ? images : ['/placeholder.svg?height=900&width=1200']
  return (
    <>
      <section className="mx-auto w-full max-w-[var(--editable-container)] px-6 py-20 sm:px-8 sm:py-24 lg:px-[50px] lg:py-[100px]">
        <BackLink task="image" />
        <div className="mt-14 grid gap-14 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="columns-1 gap-5 [column-fill:_balance] sm:columns-2">
            {gallery.map((image, index) => (
              <figure key={`${image}-${index}`} className="mb-5 break-inside-avoid overflow-hidden rounded-[10px] border border-[var(--tk-line)] bg-[var(--tk-surface)]">
                <img src={image} alt="" className="w-full object-cover" />
              </figure>
            ))}
          </div>
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="editable-mono inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] px-3.5 py-1.5 text-[11px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
              <Camera className="h-3.5 w-3.5 text-[var(--tk-accent)]" /> Visual entry
            </div>
            <h1 className="editable-display mt-8 text-[13vw] leading-[0.92] sm:text-[8vw] lg:text-[64px]">{post.title}</h1>
            {leadText(post) ? <p className="mt-8 text-[17px] leading-[1.7] text-[var(--tk-muted)]">{leadText(post)}</p> : null}
            <BodyContent post={post} compact />
          </aside>
        </div>
      </section>
      <RelatedStrip task="image" related={related} />
    </>
  )
}

/* ============================== BOOKMARK ============================== */
function BookmarkDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const website = getField(post, ['website', 'url', 'link'])
  return (
    <>
      <article className="mx-auto max-w-3xl px-6 py-20 sm:px-8 sm:py-24 lg:py-[130px]">
        <BackLink task="sbm" />
        <div className="mt-14 flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--tk-accent)]/40 bg-black text-[var(--tk-accent)]">
          <Bookmark className="h-7 w-7" />
        </div>
        <div className="mt-8"><Kicker task="sbm">Saved</Kicker></div>
        <h1 className="editable-display mt-8 text-[13vw] leading-[0.92] sm:text-[8vw] lg:text-[80px]">{post.title}</h1>
        {leadText(post) ? <p className="mt-8 text-[17px] leading-[1.7] text-[var(--tk-muted)]">{leadText(post)}</p> : null}
        {website ? (
          <Link href={website} target="_blank" rel="noreferrer" className="mt-10 inline-flex items-center gap-2 rounded-full bg-[var(--tk-accent)] px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--tk-on-accent)] transition hover:bg-white">
            Open resource <ExternalLink className="h-4 w-4" />
          </Link>
        ) : null}
        <BodyContent post={post} />
      </article>
      <RelatedStrip task="sbm" related={related} />
    </>
  )
}

/* ============================== PDF — Library workshop ==============================
   Distinctly different from Listing: no photography anywhere in the article column,
   massive typographic hero on plain canvas, dossier-style two-column body with a
   numbered chapter TOC, and a document-identity sidebar built entirely from type.
================================================================================== */
function PdfDetail({ post, related, pdfMeta }: { post: SitePost; related: SitePost[]; pdfMeta?: PdfMeta | null }) {
  const fileUrl = getField(post, ['fileUrl', 'pdfUrl', 'documentUrl', 'url'])
  const category = categoryOf(post, 'Reference')
  const lead = leadText(post)
  const author = pdfAuthor(post)
  const pages = pdfPages(post, pdfMeta)
  const size = pdfSize(post, pdfMeta)

  const chapters = ['Executive summary', 'Key findings', 'Reference tables', 'Methodology', 'Appendix & notes']

  return (
    <>
      {/* ── HERO: pure typography, no imagery ── */}
      <section className="relative overflow-hidden border-b border-[var(--tk-line)] bg-[var(--tk-bg)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(50%_60%_at_50%_0%,rgba(255,97,24,0.14),transparent_70%)]" />
        <div className="relative mx-auto w-full max-w-[var(--editable-container)] px-6 pt-12 sm:px-8 sm:pt-16 lg:px-[50px] lg:pt-20">
          <BackLink task="pdf" />

          <EditableReveal index={1} className="mt-14 flex flex-wrap items-center gap-2.5">
            <span className="editable-mono rounded-none border border-[var(--tk-accent)]/40 bg-black px-4 py-2 text-[10px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">
              Reference entry
            </span>
            <span className="editable-mono rounded-none border border-[var(--tk-line)] px-4 py-2 text-[10px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">
              REF · {category}
            </span>
            <span className="editable-mono ml-auto text-[10px] uppercase tracking-[0.28em] text-[var(--tk-soft-muted-text,#8a8a8a)]">
              Vol. {String((post.slug || post.id || 'x').length % 20 + 1).padStart(2, '0')}
            </span>
          </EditableReveal>

          <EditableReveal index={2}>
            <h1 className="editable-display mt-10 max-w-4xl text-balance text-[32px] leading-[1.05] sm:text-[42px] lg:text-[56px] xl:text-[64px]">
              {post.title}
            </h1>
          </EditableReveal>

          <EditableReveal index={3} className="mt-14 grid gap-10 border-t border-[var(--tk-line)] pt-10 md:grid-cols-[1.4fr_1fr]">
            {lead ? (
              <blockquote className="editable-serif text-[28px] leading-[1.3] text-white sm:text-[34px] lg:text-[40px]">
                <span className="editable-display text-[var(--tk-accent)]">“</span>
                {lead}
                <span className="editable-display text-[var(--tk-accent)]">”</span>
              </blockquote>
            ) : (
              <p className="text-[17px] leading-[1.8] text-[var(--tk-muted)]">
                A downloadable reference from the Library. Read the file in place, or grab a copy to keep.
              </p>
            )}
            <div className="flex flex-col justify-between gap-6">
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <p className="editable-mono text-[9px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">Pages</p>
                  <p className="editable-display mt-3 text-[36px] leading-none text-white">{pages}</p>
                </div>
                <div>
                  <p className="editable-mono text-[9px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">Size</p>
                  <p className="editable-display mt-3 text-[36px] leading-none text-white">{size}</p>
                </div>
                <div>
                  <p className="editable-mono text-[9px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">Format</p>
                  <p className="editable-display mt-3 text-[36px] leading-none text-[var(--tk-accent)]">REF</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                {fileUrl ? (
                  <Link href={fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-none bg-[var(--tk-accent)] px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--tk-on-accent)] transition hover:bg-white">
                    Download reference <Download className="h-4 w-4" />
                  </Link>
                ) : null}
                {fileUrl ? (
                  <Link href={fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-none border border-[var(--tk-line)] px-7 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-white transition hover:border-[var(--tk-accent)] hover:text-[var(--tk-accent)]">
                    Open in new tab <ExternalLink className="h-4 w-4" />
                  </Link>
                ) : null}
              </div>
            </div>
          </EditableReveal>

          <div className="mt-16 h-px w-full bg-[var(--tk-line)]" />
          <div className="editable-mono flex items-center justify-between gap-4 py-6 text-[10px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">
            <span>Contributed by <span className="text-white">{author}</span></span>
            <span>Filed under <span className="text-white">{category}</span></span>
          </div>
        </div>
      </section>

      {/* ── BODY: workshop spread ── */}
      <section className="mx-auto w-full max-w-[var(--editable-container)] px-6 py-20 sm:px-8 sm:py-24 lg:px-[50px] lg:py-[130px]">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_360px]">
          <article className="min-w-0">
            {/* Document viewer — the article hero */}
            {fileUrl ? (
              <div className="overflow-hidden rounded-none border border-[var(--tk-line)] bg-black">
                <div className="flex items-center justify-between border-b border-[var(--tk-line)] bg-[var(--tk-surface)] px-5 py-4">
                  <div className="editable-mono flex items-center gap-3 text-[10px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">
                    <span className="flex h-6 w-5 items-center justify-center border border-[var(--tk-accent)]/50 text-[8px] text-[var(--tk-accent)]">P</span>
                    <span className="text-white">{post.slug}.ref</span>
                    <span>· {pages} pp · {size}</span>
                  </div>
                  <Link href={fileUrl} target="_blank" rel="noreferrer" className="editable-mono inline-flex items-center gap-1.5 rounded-full bg-[var(--tk-accent)] px-4 py-1.5 text-[10px] uppercase tracking-[0.22em] text-[var(--tk-on-accent)]">
                    Download <Download className="h-3 w-3" />
                  </Link>
                </div>
                <iframe src={`${fileUrl}#toolbar=0&navpanes=0&scrollbar=0`} title={post.title} className="h-[92vh] min-h-[720px] w-full bg-[var(--tk-raised)]" />
              </div>
            ) : (
              <div className="flex min-h-[520px] items-center justify-center rounded-none border border-dashed border-[var(--tk-line)] bg-[var(--tk-surface)]">
                <div className="text-center">
                  <FileText className="mx-auto h-14 w-14 text-[var(--tk-muted)]" />
                  <p className="editable-mono mt-6 text-[11px] uppercase tracking-[0.28em] text-[var(--tk-muted)]">Preview unavailable</p>
                </div>
              </div>
            )}

            {/* Two-spread body */}
            <div className="mt-20 grid gap-16 lg:grid-cols-[1fr_1fr]">
              <div>
                <EditableReveal index={0}>
                  <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">§ 01 — Overview</p>
                  <h2 className="editable-display mt-6 text-[42px] leading-[0.95] sm:text-[56px]">Inside the file.</h2>
                </EditableReveal>
                <BodyContent post={post} />
              </div>
              <div className="lg:pt-24">
                <div className="rounded-none border border-[var(--tk-line)] bg-[var(--tk-surface)] p-8">
                  <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">§ 02 — Chapters</p>
                  <h3 className="editable-display mt-6 text-[28px] leading-[1.02]">Table of contents.</h3>
                  <ol className="mt-8 divide-y divide-[var(--tk-line)]">
                    {chapters.map((title, i) => (
                      <li key={title} className="flex items-baseline gap-6 py-4">
                        <span className="editable-mono text-[10px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="editable-display flex-1 text-[18px] leading-[1.05] text-white">{title}</span>
                        <span className="editable-mono text-[10px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">
                          p.{(i + 1) * 4}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                {Array.isArray(post.tags) && post.tags.length ? (
                  <div className="mt-8">
                    <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">§ 03 — Filed under</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {post.tags.slice(0, 10).map((tag) => (
                        <span key={tag} className="editable-mono rounded-none border border-[var(--tk-line)] px-3.5 py-2 text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <Ads slot="article-bottom" size={pickFirst(getSlotSizes('article-bottom'))} showLabel className="mx-auto mt-16 w-full" />

            {/* Repeated CTA */}
            {fileUrl ? (
              <div className="mt-20 border-y border-[var(--tk-accent)] bg-[var(--tk-bg)] py-16 text-center">
                <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">— Take it with you</p>
                <h3 className="editable-display mt-6 text-[64px] leading-[0.92] sm:text-[88px] lg:text-[112px]">
                  Download<br /><span className="text-[var(--tk-accent)]">the file.</span>
                </h3>
                <Link href={fileUrl} target="_blank" rel="noreferrer" className="mt-10 inline-flex items-center gap-2 rounded-none bg-[var(--tk-accent)] px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.18em] text-[var(--tk-on-accent)] transition hover:bg-white">
                  Get the {size} reference <Download className="h-4 w-4" />
                </Link>
              </div>
            ) : null}
          </article>

          {/* Sidebar — pure typographic identity block, no imagery except the file glyph */}
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="border border-[var(--tk-line)] bg-[var(--tk-surface)] p-8">
              {/* Document identity — display face rendering "PDF" */}
              <div className="editable-display mx-auto flex h-40 w-32 flex-col items-center justify-center gap-2 border border-[var(--tk-accent)]/40 bg-black text-[var(--tk-accent)]">
                <span className="text-[48px] leading-none">REF</span>
                <span className="editable-mono text-[9px] uppercase tracking-[0.28em]">{pages} pp</span>
              </div>
              <p className="editable-mono mt-6 truncate text-center text-[11px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">
                {post.slug}.ref
              </p>
              <div className="mt-8 grid gap-3 border-t border-[var(--tk-line)] pt-6">
                <SidebarRow label="Category" value={category} />
                <SidebarRow label="Pages" value={pages} />
                <SidebarRow label="File size" value={size} />
                <SidebarRow label="Format" value="Reference" />
                <SidebarRow label="Uploaded by" value={author} />
              </div>
              {fileUrl ? (
                <Link href={fileUrl} target="_blank" rel="noreferrer" className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-none bg-[var(--tk-accent)] px-6 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--tk-on-accent)] transition hover:bg-white">
                  Download <Download className="h-4 w-4" />
                </Link>
              ) : null}
            </div>

            <div className="border border-[var(--tk-line)] bg-[var(--tk-surface)] p-8">
              <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">— What&apos;s inside</p>
              <ol className="mt-6 divide-y divide-[var(--tk-line)]">
                {chapters.map((item, i) => (
                  <li key={item} className="flex items-baseline gap-4 py-3">
                    <span className="editable-mono text-[10px] uppercase tracking-[0.24em] text-[var(--tk-accent)]">{String(i + 1).padStart(2, '0')}</span>
                    <span className="text-[13px] leading-6 text-white">{item}</span>
                  </li>
                ))}
              </ol>
            </div>

            <Ads slot="sidebar" size={pickFirst(getSlotSizes('sidebar'))} showLabel className="w-full" />
          </aside>
        </div>
      </section>

      <PdfRelatedStrip related={related} />
    </>
  )
}

function SidebarRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="editable-mono text-[10px] uppercase tracking-[0.22em] text-[var(--tk-muted)]">{label}</span>
      <span className="text-right text-[13px] text-white">{value}</span>
    </div>
  )
}

/* ============================== PROFILE ============================== */
function ProfileDetail({ post, related }: { post: SitePost; related: SitePost[] }) {
  const images = getImages(post)
  const role = getField(post, ['role', 'designation', 'company', 'location'])
  const website = getField(post, ['website', 'url'])
  const email = getField(post, ['email'])
  return (
    <>
      <section className="mx-auto w-full max-w-[var(--editable-container)] px-6 py-20 sm:px-8 sm:py-24 lg:px-[50px] lg:py-[100px]">
        <BackLink task="profile" />
        <div className="mt-14 grid gap-14 lg:grid-cols-[380px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[15px] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-10 text-center">
              <div className="mx-auto flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border border-[var(--tk-line)] bg-[var(--tk-raised)]">
                {images[0] ? <img src={images[0]} alt="" className="h-full w-full object-cover" /> : <UserRound className="h-16 w-16 text-[var(--tk-muted)]" />}
              </div>
              <h1 className="editable-display mt-8 text-[28px] leading-[1.02]">{post.title}</h1>
              {role ? <p className="editable-mono mt-3 text-[10px] uppercase tracking-[0.22em] text-[var(--tk-accent)]">{role}</p> : null}
              <div className="mt-8 flex flex-wrap justify-center gap-2.5">
                {website ? <Link href={website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--tk-accent)] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--tk-on-accent)]">Website <ExternalLink className="h-3.5 w-3.5" /></Link> : null}
                {email ? <a href={`mailto:${email}`} className="inline-flex items-center gap-2 rounded-full border border-[var(--tk-line)] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] hover:border-[var(--tk-accent)]"><Mail className="h-3.5 w-3.5" /> Email</a> : null}
              </div>
            </div>
          </aside>
          <article className="min-w-0">
            <Kicker task="profile">Profile</Kicker>
            <BodyContent post={post} />
            {images.slice(1).length ? (
              <div className="mt-14 grid gap-4 sm:grid-cols-2">
                {images.slice(1, 5).map((image, i) => (
                  <img key={`${image}-${i}`} src={image} alt="" className="aspect-[4/3] w-full rounded-[10px] border border-[var(--tk-line)] object-cover" />
                ))}
              </div>
            ) : null}
          </article>
        </div>
      </section>
      <RelatedStrip task="profile" related={related} />
    </>
  )
}

/* ============================== Shared blocks ============================== */
function BodyContent({ post, compact = false }: { post: SitePost; compact?: boolean }) {
  return (
    <div
      className={`article-content mt-10 max-w-none text-[var(--tk-text)] ${compact ? 'text-[15px] leading-[1.75]' : 'text-[17px] leading-[1.8]'}`}
      dangerouslySetInnerHTML={{ __html: formatPlainText(getBody(post)) }}
    />
  )
}

function ContactRow({ Icon, label, value, href, external }: { Icon: typeof MapPin; label: string; value: string; href?: string; external?: boolean }) {
  const inner = (
    <div className="flex items-start gap-3 rounded-[8px] border border-[var(--tk-line)] bg-[var(--tk-panel-bg,var(--tk-raised))] p-4 transition hover:border-[var(--tk-accent)]">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tk-accent)]" />
      <div className="min-w-0 flex-1">
        <p className="editable-mono text-[9px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">{label}</p>
        <p className="mt-1 truncate text-[13px] text-white">{value}</p>
      </div>
      {href ? <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--tk-muted)]" /> : null}
    </div>
  )
  if (!href) return inner
  return external ? <a href={href} target="_blank" rel="noreferrer">{inner}</a> : <a href={href}>{inner}</a>
}

function RelatedStrip({ task, related }: { task: TaskKey; related: SitePost[] }) {
  if (!related.length) return null
  const taskConfig = getTaskConfig(task)
  const label = labelFor(task, taskConfig?.label || 'entries')
  return (
    <section className="border-t border-[var(--tk-line)]">
      <div className="mx-auto w-full max-w-[var(--editable-container)] px-6 py-20 sm:px-8 sm:py-24 lg:px-[50px] lg:py-[100px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">— Adjacent</span>
            <h2 className="editable-display mt-6 text-[36px] leading-[0.98] sm:text-[48px]">More from {label.toLowerCase()}</h2>
          </div>
          <Link href={taskConfig?.route || '/'} className="editable-mono inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[var(--tk-accent)]">
            View all <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item, i) => <RelatedCard key={item.id || item.slug} task={task} post={item} index={i} />)}
        </div>
      </div>
    </section>
  )
}

function PdfRelatedStrip({ related }: { related: SitePost[] }) {
  if (!related.length) return null
  const taskConfig = getTaskConfig('pdf')
  return (
    <section className="border-t border-[var(--tk-line)]">
      <div className="mx-auto w-full max-w-[var(--editable-container)] px-6 py-20 sm:px-8 sm:py-24 lg:px-[50px] lg:py-[100px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--tk-accent)]">— Adjacent references</span>
            <h2 className="editable-display mt-6 text-[36px] leading-[0.98] sm:text-[48px]">More from the Reference Library</h2>
          </div>
          <Link href={taskConfig?.route || '/pdf'} className="editable-mono inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[var(--tk-accent)]">
            Open the library <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((item) => (
            <Link
              key={item.id || item.slug}
              href={`${taskConfig?.route || '/pdf'}/${item.slug}`}
              className="group flex flex-col justify-between rounded-[10px] border border-[var(--tk-line)] bg-[var(--tk-surface)] p-6 transition hover:border-[var(--tk-accent)]"
            >
              <div className="editable-display flex h-24 w-20 items-center justify-center rounded-[4px] border border-[var(--tk-accent)]/40 bg-black text-[10px] uppercase tracking-[0.24em] text-[var(--tk-accent)]">
                <FileText className="h-8 w-8" />
              </div>
              <h3 className="editable-display mt-8 line-clamp-3 text-[18px] leading-[1.05] text-white">{item.title}</h3>
              <span className="editable-mono mt-5 inline-block rounded-full border border-[var(--tk-line)] px-3 py-1 text-[9px] uppercase tracking-[0.24em] text-[var(--tk-muted)]">
                {pdfSize(item)} · REF
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function RelatedCard({ task, post, index }: { task: TaskKey; post: SitePost; index: number }) {
  const image = getImages(post)[0]
  const href = `${getTaskConfig(task)?.route || `/${task}`}/${post.slug}`
  return (
    <Link href={href} className="group block overflow-hidden rounded-[10px] border border-[var(--tk-line)] bg-[var(--tk-surface)] transition hover:border-[var(--tk-accent)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-[var(--tk-raised)]">
        {image ? <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]" /> : <div className="flex h-full items-center justify-center"><FileText className="h-7 w-7 text-[var(--tk-muted)]" /></div>}
        <span className="editable-mono absolute left-4 top-4 rounded-full bg-black/85 px-3 py-1 text-[9px] uppercase tracking-[0.24em] text-white backdrop-blur">
          №{String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <div className="p-6">
        <h3 className="editable-display line-clamp-2 text-[18px] leading-[1.05] text-white">{post.title}</h3>
        <p className="mt-3 line-clamp-2 text-[13px] leading-6 text-[var(--tk-muted)]">{stripHtml(summaryText(post))}</p>
      </div>
    </Link>
  )
}

// Keep helpers referenced even if a branch temporarily removes usage.
void Building2
