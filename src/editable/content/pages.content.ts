import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const pagesContent = {
  home: {
    metadata: {
      title: 'The Directory & Reference Library',
      description: 'An independent index of verified places, plus a growing library of downloadable reference material.',
      openGraphTitle: 'The Directory & Reference Library',
      openGraphDescription: 'Verified places, downloadable references, and the field notes that connect them.',
      keywords: ['directory', 'reference library', 'business directory', 'downloadable guides', 'reference material'],
    },
    hero: {
      badge: 'Est. Independent index',
      title: ['The Directory', '& Reference Library'],
      description: 'A calmly-maintained index of verified places and downloadable reference material. Nothing sponsored, nothing padded — just the entries worth keeping.',
      primaryCta: { label: 'Enter the Directory', href: '/listing' },
      secondaryCta: { label: 'Open the Library', href: '/pdf' },
      searchPlaceholder: 'Search places, references, topics',
      focusLabel: 'This week',
      featureCardBadge: 'Latest additions',
      featureCardTitle: 'The freshest entries move to the front of the shelf.',
      featureCardDescription: 'Recently filed places and references shape what surfaces on the home page.',
    },
    intro: {
      badge: 'What lives here',
      title: 'Two shelves. One quiet interface.',
      paragraphs: [
        'The Directory is a hand-checked index of independent places and operators — the sort of listings that usually get buried under sponsored noise.',
        'The Reference Library is the reading side: downloadable guides, reports, and reference material anyone can grab as a file.',
        'Both shelves stay connected. Open a place, find the reference sheet next to it. Open a reference, jump to the places it maps against.',
      ],
      sideBadge: 'At a glance',
      sidePoints: [
        'Verified entries only — every place gets a manual pass.',
        'Downloadable references stay free and unlocked.',
        'No trackers, no sponsored placements, no dark patterns.',
        'Open to community submissions through Create.',
      ],
      primaryLink: { label: 'Browse the Directory', href: '/listing' },
      secondaryLink: { label: 'Open the Library', href: '/pdf' },
    },
    cta: {
      badge: 'Contribute',
      title: 'Know a place or a reference worth adding?',
      description: 'Community submissions go through a light manual pass and land on the shelf within the week.',
      primaryCta: { label: 'Submit an entry', href: '/create' },
      secondaryCta: { label: 'Get in touch', href: '/contact' },
    },
    taskSection: {
      heading: 'Latest {label}',
      descriptionSuffix: 'Fresh from the shelf.',
    },
  },
  about: {
    badge: 'About the project',
    title: 'A quiet index, kept honest.',
    description: `${slot4BrandConfig.siteName} is an independent, calmly-maintained index — half directory, half library — built for readers who prefer signal over noise.`,
    paragraphs: [
      'The project runs on one rule: nothing goes on the shelf without a manual pass. That keeps the index small enough to be useful and honest enough to be trusted.',
      'Everything stays free, unlocked, and free of trackers. Community submissions are welcome and reviewed by hand — the site is only as good as the entries filed to it.',
    ],
    values: [
      {
        title: 'Manually reviewed',
        description: 'Every entry — whether a place or a reference sheet — is checked by a person before it lands on the shelf.',
      },
      {
        title: 'Open by default',
        description: 'Downloads are free, sources are cited, and the index is easy to navigate without an account.',
      },
      {
        title: 'Quiet by design',
        description: 'No sponsored placements, no ad networks, no engagement tricks. Just an index that stays out of the way.',
      },
    ],
  },
  contact: {
    eyebrow: `Get in touch`,
    title: 'A short form for real questions.',
    description: 'Corrections, submissions, partnership queries, or anything the shelf should know about. Read by a human, replied to in under 48 hours.',
    formTitle: 'Send a message',
  },

  search: {
    metadata: {
      title: 'Search the index',
      description: 'Search places from the Directory and references from the Library.',
    },
    hero: {
      badge: 'Search',
      title: 'Find the entry you need.',
      description: 'Search across the whole index — places, references, notes, and profiles all in one lookup.',
      placeholder: 'Search places, references, topics',
    },
    resultsTitle: 'Fresh from the index',
  },
  create: {
    metadata: {
      title: 'Submit an entry',
      description: 'Add a place or reference to the index.',
    },
    locked: {
      badge: 'Contributor access',
      title: 'Sign in to submit an entry.',
      description: 'Contributor accounts keep submissions traceable so the manual review pass stays quick.',
    },
    hero: {
      badge: 'Contributor workspace',
      title: 'File a new entry.',
      description: 'Pick the shelf, add the details, and send it through the review pass. Approved entries land on the front page within a week.',
    },
    formTitle: 'Entry details',
    submitLabel: 'Send for review',
    successTitle: 'Entry received. Review pass queued.',
  },
  auth: {
    login: {
      metadataDescription: 'Sign in to file entries.',
      badge: 'Contributor access',
      title: 'Welcome back to the workshop.',
      description: 'Sign in to file entries, track submissions, and manage your contributor profile.',
      formTitle: 'Sign in',
      submitLabel: 'Continue',
      noAccount: 'No account matched those details. Create one first.',
      success: 'Signed in. One moment…',
      createCta: 'Create an account',
    },
    signup: {
      metadataDescription: 'Create a contributor account.',
      badge: 'New contributor',
      title: 'Open a contributor account.',
      description: 'Contributor accounts let you file new entries and track them through the manual review pass.',
      formTitle: 'Create account',
      submitLabel: 'Create account',
      passwordShort: 'Password should be at least 4 characters.',
      success: 'Account ready. One moment…',
      loginCta: 'Sign in',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'Adjacent field notes',
      fallbackTitle: 'Field note',
    },
    listing: {
      relatedTitle: 'More from the Directory',
      fallbackTitle: 'Directory entry',
    },
    image: {
      relatedTitle: 'Related visuals',
      fallbackTitle: 'Visual entry',
    },
    profile: {
      relatedTitle: 'Recent field notes',
      fallbackDescription: 'Profile details will appear once filed.',
      visitButton: 'Visit official site',
    },
  },
} as const
