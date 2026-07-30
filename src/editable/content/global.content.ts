import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const globalContent = {
  site: {
    name: slot4BrandConfig.siteName,
    tagline: slot4BrandConfig.tagline || 'The Directory & Reference Library',
    domain: slot4BrandConfig.domain,
    baseUrl: slot4BrandConfig.baseUrl,
  },
  nav: {
    tagline: 'The Directory & Reference Library',
    primaryLinks: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
    actions: {
      primary: { label: 'Submit an entry', href: '/create' },
      secondary: { label: 'Search', href: '/search' },
    },
  },
  footer: {
    tagline: 'The Directory & Reference Library',
    description: 'An independent index of verified places and downloadable reference material — curated in the open, updated as the community adds to it.',
    columns: [
      {
        title: 'Discover',
        links: [
          { label: 'The Directory', href: '/listing' },
          { label: 'Reference Library', href: '/pdf' },
          { label: 'Field notes', href: '/article' },
          { label: 'Visual index', href: '/image' },
        ],
      },
      {
        title: 'Site',
        links: [
          { label: 'About', href: '/about' },
          { label: 'Contact', href: '/contact' },
          { label: 'Search', href: '/search' },
        ],
      },
    ],
    bottomNote: 'Built for calm discovery. No trackers, no sponsored placements.',
  },
  commonLabels: {
    readMore: 'Read on',
    viewAll: 'View all',
    explore: 'Explore',
    latest: 'Latest',
    related: 'Adjacent',
    published: 'Filed',
  },
} as const
