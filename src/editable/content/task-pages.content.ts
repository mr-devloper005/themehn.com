import type { TaskKey } from '@/lib/site-config'

export type TaskPageVoice = {
  eyebrow: string
  headline: string
  description: string
  filterLabel: string
  secondaryNote: string
  chips: string[]
}

export const taskPageVoices = {
  article: {
    eyebrow: 'Field notes',
    headline: 'Long-form dispatches from the index.',
    description: 'Essays, explainers, and story-led entries that give the Directory and the Library their context.',
    filterLabel: 'Filter by topic',
    secondaryNote: 'Reading surfaces need space, hierarchy, and fewer distractions.',
    chips: ['Editorial', 'Deep reads', 'Guides'],
  },
  classified: {
    eyebrow: 'Notice board',
    headline: 'Fast-moving posts and time-sensitive notices.',
    description: 'Practical, action-oriented posts kept in a rhythm that stays easy to scan.',
    filterLabel: 'Filter category',
    secondaryNote: 'Prioritize urgency, short summaries, and direct actions.',
    chips: ['Fast scan', 'Offers', 'Notices'],
  },
  sbm: {
    eyebrow: 'Saved shelves',
    headline: 'Curated shelves of resources, links, and references.',
    description: 'Small collections of links worth keeping — grouped by topic, updated slowly.',
    filterLabel: 'Filter shelf',
    secondaryNote: 'Curated links need grouping and quiet metadata.',
    chips: ['Curated', 'Reference', 'Slow shelves'],
  },
  profile: {
    eyebrow: 'People index',
    headline: 'The contributors, operators, and profiles behind the index.',
    description: 'Profiles for the humans, brands, and outfits that add to and maintain the shelves.',
    filterLabel: 'Filter profile type',
    secondaryNote: 'Identity and credibility come first.',
    chips: ['Identity', 'Trust cues', 'Attribution'],
  },
  pdf: {
    eyebrow: 'Reference Library',
    headline: 'Downloadable references, one file at a time.',
    description: 'Guides, reports, and reference sheets — every file free to open, download, and keep.',
    filterLabel: 'Filter reference type',
    secondaryNote: 'The Library reads like a shelf: title, format, and a clear open button.',
    chips: ['Free downloads', 'Guides', 'Reports'],
  },
  listing: {
    eyebrow: 'The Directory',
    headline: 'Verified places, hand-checked.',
    description: 'Independent places and operators — the sort of entries that usually get buried under sponsored noise.',
    filterLabel: 'Filter category',
    secondaryNote: 'Directory entries lead with location, contact, and trust cues.',
    chips: ['Verified', 'Independent', 'Locally sourced'],
  },
  image: {
    eyebrow: 'Visual index',
    headline: 'A running feed of standout photography.',
    description: 'Image-led entries with a gallery-first browsing rhythm.',
    filterLabel: 'Filter visual category',
    secondaryNote: 'Let the image carry the entry before the words do.',
    chips: ['Gallery', 'Visual-first', 'Portfolio'],
  },
} satisfies Record<TaskKey, TaskPageVoice>
