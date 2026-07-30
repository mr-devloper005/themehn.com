import Link from 'next/link'
import { ArrowUpRight, Search, FileText, Building2, Bookmark, Megaphone, UserRound, Image as ImageIcon } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { HomeTimeSection } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { getEditablePostImage, postHref, toPlainText } from '@/editable/cards/PostCards'
import { EditableReveal } from '@/editable/shell/EditableReveal'

type HomeSectionProps = {
  primaryTask: TaskKey
  primaryRoute: string
  posts: SitePost[]
  timeSections: HomeTimeSection[]
}

const displayLabel: Record<string, string> = {
  listing: 'The Directory',
  pdf: 'Reference Library',
  article: 'Field notes',
  image: 'Visual index',
  sbm: 'Saved shelves',
  classified: 'Notice board',
  profile: 'People index',
}

const taskIcon: Record<TaskKey, typeof FileText> = {
  article: FileText,
  listing: Building2,
  classified: Megaphone,
  image: ImageIcon,
  sbm: Bookmark,
  pdf: FileText,
  profile: UserRound,
}

function labelFor(task: TaskKey) {
  return displayLabel[task] || SITE_CONFIG.tasks.find((item) => item.key === task)?.label || task
}

function getExcerpt(post?: SitePost | null, limit = 130) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  const raw =
    (typeof content.description === 'string' && content.description) ||
    (typeof content.summary === 'string' && content.summary) ||
    (typeof post?.summary === 'string' && post.summary) ||
    (typeof content.body === 'string' && content.body) ||
    (typeof content.excerpt === 'string' && content.excerpt) ||
    ''
  const clean = toPlainText(raw)
  return clean.length > limit ? `${clean.slice(0, limit).trim()}...` : clean
}

function categoryOf(post?: SitePost | null) {
  const content = post?.content && typeof post.content === 'object' ? (post.content as Record<string, unknown>) : {}
  return (typeof content.category === 'string' && content.category) || post?.tags?.[0] || 'Filed'
}

function dedupePosts(posts: SitePost[]) {
  const seen = new Set<string>()
  const out: SitePost[] = []
  for (const post of posts) {
    const key = post.slug || post.id || post.title
    if (!key || seen.has(key)) continue
    seen.add(key)
    out.push(post)
  }
  return out
}

const container = 'mx-auto w-full max-w-[var(--editable-container)] px-6 sm:px-8 lg:px-[50px]'

/* ============================== HERO ============================== */
export function EditableHomeHero({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const pool = dedupePosts([...posts, ...timeSections.flatMap((section) => section.posts)])
  const featured = pool[0]
  const strip = pool.slice(1, 5)
  const totalEntries = pool.length

  return (
    <section className="relative overflow-hidden border-b border-[var(--editable-border)] bg-[var(--slot4-page-bg)]">
      <div className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-[var(--slot4-accent)] opacity-[0.10] blur-[160px]" />
      <div className={`${container} relative pt-24 pb-20 sm:pt-28 sm:pb-24 lg:pt-[150px] lg:pb-[120px]`}>
        <div className="grid gap-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <EditableReveal index={0}>
            <span className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">
              — {pagesContent.home.hero.badge}
            </span>
            <h1 className="editable-display mt-8 text-[13vw] leading-[0.9] sm:text-[9vw] lg:text-[7vw] xl:text-[112px]">
              {pagesContent.home.hero.title?.[0] || 'The Directory'}
              <span className="mt-2 block text-[var(--slot4-accent)]">
                {pagesContent.home.hero.title?.[1] || '& Reference Library'}
              </span>
            </h1>
            <p className="mt-10 max-w-xl text-[17px] leading-[1.7] text-[var(--slot4-muted-text)]">
              {pagesContent.home.hero.description}
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href={pagesContent.home.hero.primaryCta.href} className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent)] px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-[var(--slot4-on-accent)] transition hover:bg-white">
                {pagesContent.home.hero.primaryCta.label} <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href={pagesContent.home.hero.secondaryCta.href} className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-white transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">
                {pagesContent.home.hero.secondaryCta.label}
              </Link>
            </div>

            <form action="/search" className="mt-12 flex w-full max-w-xl overflow-hidden rounded-full border border-[var(--editable-border-strong)] bg-[var(--slot4-panel-bg)] focus-within:border-[var(--slot4-accent)]">
              <div className="flex flex-1 items-center gap-3 pl-6">
                <Search className="h-4 w-4 shrink-0 text-[var(--slot4-accent)]" />
                <input
                  name="q"
                  placeholder={pagesContent.home.hero.searchPlaceholder}
                  className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-[var(--slot4-soft-muted-text)]"
                />
              </div>
              <button className="editable-mono shrink-0 bg-[var(--slot4-accent)] px-6 text-[11px] uppercase tracking-[0.2em] text-[var(--slot4-on-accent)] transition hover:bg-white sm:px-8">
                Search
              </button>
            </form>
          </EditableReveal>

          <EditableReveal index={2} className="grid gap-6">
            {featured ? (
              <Link href={postHref(primaryTask, featured, primaryRoute)} className="group relative block overflow-hidden rounded-[15px] border border-[var(--editable-border)]">
                <div className="aspect-[4/5] w-full overflow-hidden bg-[var(--slot4-media-bg)]">
                  <img src={getEditablePostImage(featured)} alt={featured.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,transparent,rgba(5,5,5,0.92))] p-6 sm:p-7">
                  <span className="editable-mono inline-block rounded-full bg-[var(--slot4-accent)] px-3 py-1 text-[9px] uppercase tracking-[0.28em] text-[var(--slot4-on-accent)]">
                    {pagesContent.home.hero.featureCardBadge}
                  </span>
                  <h3 className="editable-display mt-4 line-clamp-2 text-[26px] leading-[1.02] text-white sm:text-[30px]">
                    {featured.title}
                  </h3>
                </div>
              </Link>
            ) : null}

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-3 rounded-[10px] border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-5">
                <p className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">On the shelf</p>
                <p className="editable-display mt-3 text-[38px] leading-[0.95] text-white">
                  {String(Math.max(totalEntries, pool.length)).padStart(3, '0')}
                </p>
                <p className="mt-1 text-[13px] text-[var(--slot4-muted-text)]">entries reviewed & filed</p>
              </div>
              {strip.slice(0, 3).map((post) => (
                <Link key={post.id || post.slug} href={postHref(primaryTask, post, primaryRoute)} className="group overflow-hidden rounded-[8px] border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)]">
                  <div className="aspect-square w-full overflow-hidden bg-[var(--slot4-media-bg)]">
                    <img src={getEditablePostImage(post)} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.08]" />
                  </div>
                </Link>
              ))}
            </div>
          </EditableReveal>
        </div>
      </div>
    </section>
  )
}

/* ============================== SHELVES BAND ============================== */
export function EditableStoryRail({ primaryRoute }: HomeSectionProps) {
  const categories = SITE_CONFIG.tasks.filter((task) => task.enabled)
  if (!categories.length) return null
  return (
    <section className="border-b border-[var(--editable-border)] bg-[var(--slot4-page-bg)]">
      <div className={`${container} py-20 sm:py-24 lg:py-[100px]`}>
        <EditableReveal index={0} className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">— The shelves</span>
            <h2 className="editable-display mt-6 max-w-2xl text-[42px] leading-[0.95] sm:text-[56px] lg:text-[64px]">
              Two shelves.<br />One quiet index.
            </h2>
          </div>
          <Link href={primaryRoute} className="editable-mono inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-accent)]">
            Browse all shelves <ArrowUpRight className="h-4 w-4" />
          </Link>
        </EditableReveal>

        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {categories.map((task, i) => {
            const Icon = taskIcon[task.key] || FileText
            return (
              <EditableReveal key={task.key} index={i + 1}>
                <Link
                  href={task.route}
                  className="group flex h-full flex-col justify-between gap-8 rounded-[15px] border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] p-8 transition hover:border-[var(--slot4-accent)]"
                >
                  <div>
                    <span className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--slot4-soft-muted-text)]">
                      Shelf No.{String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 className="editable-display mt-6 text-[26px] leading-[1.02] text-white">
                      {displayLabel[task.key] || task.label}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--editable-border-strong)] text-[var(--slot4-muted-text)] transition group-hover:border-[var(--slot4-accent)] group-hover:text-[var(--slot4-accent)]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <ArrowUpRight className="h-5 w-5 text-[var(--slot4-muted-text)] transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[var(--slot4-accent)]" />
                  </div>
                </Link>
              </EditableReveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ============================== MAGAZINE SPLIT ============================== */
function FeatureRow({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const category = categoryOf(post)
  const image = getEditablePostImage(post)
  return (
    <EditableReveal index={index}>
      <Link href={href} className="group grid gap-8 border-t border-[var(--editable-border)] py-12 transition hover:bg-[var(--slot4-panel-bg)]/50 md:grid-cols-[80px_1fr_320px] md:items-center md:gap-10">
        <div className="editable-display text-[48px] leading-none text-[var(--slot4-soft-muted-text)] transition group-hover:text-[var(--slot4-accent)]">
          {String(index + 1).padStart(2, '0')}
        </div>
        <div className="min-w-0">
          <span className="editable-mono text-[10px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">{category}</span>
          <h3 className="editable-display mt-4 text-[28px] leading-[1.02] text-white sm:text-[36px]">{post.title}</h3>
          <p className="mt-4 line-clamp-2 max-w-xl text-[15px] leading-[1.7] text-[var(--slot4-muted-text)]">{getExcerpt(post, 160)}</p>
        </div>
        <div className="relative aspect-[16/10] overflow-hidden rounded-[10px] border border-[var(--editable-border)] bg-[var(--slot4-media-bg)] md:aspect-[4/3]">
          <img src={image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]" />
          <span className="editable-mono absolute right-4 top-4 rounded-full bg-black/80 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-white backdrop-blur">
            Open
          </span>
        </div>
      </Link>
    </EditableReveal>
  )
}

export function EditableMagazineSplit({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const activity = dedupePosts([...posts, ...timeSections.flatMap((section) => section.posts)]).slice(0, 6)
  if (!activity.length) return null
  return (
    <section className="border-b border-[var(--editable-border)] bg-[var(--slot4-page-bg)]">
      <div className={`${container} py-20 sm:py-24 lg:py-[120px]`}>
        <EditableReveal index={0} className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <span className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">— Freshly filed</span>
            <h2 className="editable-display mt-6 max-w-3xl text-[42px] leading-[0.95] sm:text-[56px] lg:text-[64px]">
              Latest additions<br />to the index.
            </h2>
          </div>
          <Link href={primaryRoute} className="editable-mono inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-accent)]">
            View entire archive <ArrowUpRight className="h-4 w-4" />
          </Link>
        </EditableReveal>

        <div className="mt-16">
          {activity.map((post, i) => (
            <FeatureRow
              key={post.id || post.slug}
              post={post}
              href={postHref(primaryTask, post, primaryRoute)}
              index={i}
            />
          ))}
          <div className="border-t border-[var(--editable-border)]" />
        </div>
      </div>
    </section>
  )
}

/* ============================== TIME COLLECTIONS ============================== */
function CompactCard({ post, href, index }: { post: SitePost; href: string; index: number }) {
  const category = categoryOf(post)
  const image = getEditablePostImage(post)
  return (
    <EditableReveal index={index}>
      <Link
        href={href}
        className="group block h-full overflow-hidden rounded-[10px] border border-[var(--editable-border)] bg-[var(--slot4-panel-bg)] transition hover:border-[var(--slot4-accent)]"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-[var(--slot4-media-bg)]">
          <img src={image} alt={post.title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" loading="lazy" />
          {category ? (
            <span className="editable-mono absolute left-4 top-4 rounded-full bg-black/85 px-3 py-1 text-[9px] uppercase tracking-[0.24em] text-white backdrop-blur">
              {category}
            </span>
          ) : null}
        </div>
        <div className="flex h-full flex-col p-6">
          <h3 className="editable-display line-clamp-2 text-[20px] leading-[1.05] text-white">{post.title}</h3>
          <p className="mt-3 line-clamp-2 flex-1 text-[13px] leading-6 text-[var(--slot4-muted-text)]">{getExcerpt(post, 110)}</p>
          <span className="editable-mono mt-5 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[var(--slot4-accent)]">
            Open entry <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </Link>
    </EditableReveal>
  )
}

const sectionCopy: Record<string, { eyebrow: string; title: string }> = {
  spotlight: { eyebrow: '— This week', title: 'New in the last seven days.' },
  browse: { eyebrow: '— This month', title: 'What the shelf is holding.' },
  index: { eyebrow: '— From the archive', title: 'Older entries worth revisiting.' },
}

export function EditableTimeCollections({ primaryTask, primaryRoute, posts, timeSections }: HomeSectionProps) {
  const sections =
    timeSections.length > 0
      ? timeSections
      : ([
          { key: 'spotlight', posts: posts.slice(0, 8), href: primaryRoute },
          { key: 'browse', posts: posts.slice(8, 16), href: primaryRoute },
          { key: 'index', posts: posts.slice(16, 24), href: primaryRoute },
        ] as Pick<HomeTimeSection, 'key' | 'posts' | 'href'>[])

  const visible = sections.filter((section) => section.posts.length)
  if (!visible.length) return null

  return (
    <>
      {visible.map((section, sIndex) => {
        const copy = sectionCopy[section.key] || { eyebrow: '— Discover', title: 'More to explore.' }
        return (
          <section key={section.key} className="border-b border-[var(--editable-border)] bg-[var(--slot4-page-bg)]">
            <div className={`${container} py-20 sm:py-24 lg:py-[100px]`}>
              <EditableReveal index={0} className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div>
                  <span className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">{copy.eyebrow}</span>
                  <h2 className="editable-display mt-6 max-w-2xl text-[36px] leading-[0.98] sm:text-[48px] lg:text-[56px]">{copy.title}</h2>
                </div>
                <Link href={section.href || primaryRoute} className="editable-mono inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[var(--slot4-accent)]">
                  See all <ArrowUpRight className="h-4 w-4" />
                </Link>
              </EditableReveal>
              <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {section.posts.slice(0, 8).map((post, i) => (
                  <CompactCard
                    key={post.id || post.slug}
                    post={post}
                    href={postHref(primaryTask, post, primaryRoute)}
                    index={i + sIndex}
                  />
                ))}
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}

/* ============================== CTA BAND ============================== */
export function EditableHomeCta() {
  return (
    <section id="get-app" className="relative scroll-mt-24 overflow-hidden bg-[var(--slot4-page-bg)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(255,97,24,0.18),transparent_70%)]" />
      <div className={`${container} relative flex flex-col items-center gap-10 py-24 text-center sm:py-28 lg:py-[150px]`}>
        <EditableReveal index={0}>
          <span className="editable-mono text-[11px] uppercase tracking-[0.28em] text-[var(--slot4-accent)]">— {pagesContent.home.cta.badge}</span>
        </EditableReveal>
        <EditableReveal index={1}>
          <h2 className="editable-display max-w-4xl text-[13vw] leading-[0.92] sm:text-[10vw] lg:text-[7.5vw] xl:text-[120px]">
            {pagesContent.home.cta.title}
          </h2>
        </EditableReveal>
        <EditableReveal index={2}>
          <p className="max-w-xl text-[15px] leading-[1.7] text-[var(--slot4-muted-text)] sm:text-base">
            {pagesContent.home.cta.description}
          </p>
        </EditableReveal>
        <EditableReveal index={3} className="flex flex-wrap justify-center gap-3">
          <Link href={pagesContent.home.cta.primaryCta.href} className="inline-flex items-center gap-2 rounded-full bg-[var(--slot4-accent)] px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-[var(--slot4-on-accent)] transition hover:bg-white">
            {pagesContent.home.cta.primaryCta.label} <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link href={pagesContent.home.cta.secondaryCta.href} className="inline-flex items-center gap-2 rounded-full border border-[var(--editable-border-strong)] px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-white transition hover:border-[var(--slot4-accent)] hover:text-[var(--slot4-accent)]">
            {pagesContent.home.cta.secondaryCta.label}
          </Link>
        </EditableReveal>
      </div>
    </section>
  )
}

void labelFor
