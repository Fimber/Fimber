import type { PostSummary } from '../types';
import { WRITING } from '../data/writing';
import {
  BLOG_PAGE_DESCRIPTION,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
  SOCIAL_LINKS,
  WRITING_PAGE_DESCRIPTION,
  absoluteUrl,
  postPath,
  postShareImage,
} from '../siteConfig';

/** Shared by the homepage Person schema and every article's author */
const AUTHOR = {
  '@type': 'Person',
  name: SITE_NAME,
  url: SITE_URL,
  jobTitle: 'Technical Content Specialist & Strategist',
  sameAs: [SOCIAL_LINKS.linkedin, SOCIAL_LINKS.logrocket],
};

export function personJsonLd() {
  return {
    '@context': 'https://schema.org',
    ...AUTHOR,
    description:
      'Technical content specialist and strategist for developer tools, focused on content strategy, technical SEO, tutorials and documentation.',
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: `${SITE_NAME} — Portfolio`,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    author: { '@type': 'Person', name: SITE_NAME },
  };
}

export function blogIndexJsonLd(posts: PostSummary[]) {
  const published = posts.filter((post) => post.status === 'published');
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${SITE_NAME} — Technical Blog`,
    url: absoluteUrl('/blog'),
    description: BLOG_PAGE_DESCRIPTION,
    author: { '@type': 'Person', name: SITE_NAME, url: SITE_URL },
    blogPost: published.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      url: absoluteUrl(postPath(post.id)),
      datePublished: post.date,
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function toSchemaDate(iso: string): string {
  return iso.slice(0, 10);
}

/** Article schema for individual posts (Google rich results / E-E-A-T) */
export function articleJsonLd(post: PostSummary) {
  const url = absoluteUrl(postPath(post.id));
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    image: postShareImage(post),
    author: AUTHOR,
    publisher: {
      '@type': 'Person',
      name: SITE_NAME,
      url: SITE_URL,
    },
    datePublished: toSchemaDate(post.date),
    dateModified: toSchemaDate(post.updatedAt || post.date),
    url,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  };
}

export function blogPostingJsonLd(post: PostSummary) {
  return articleJsonLd(post);
}

export function professionalServiceJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: `${SITE_NAME} — Technical Content Writing`,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    provider: { '@type': 'Person', name: SITE_NAME },
    areaServed: 'Worldwide',
    serviceType: [
      'Technical Content Writing',
      'B2B SaaS Content Strategy',
      'SEO Content',
      'Developer Documentation',
    ],
  };
}

/** /writing: the list of published client articles */
export function writingPageJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Published writing by ${SITE_NAME}`,
    url: absoluteUrl('/writing'),
    description: WRITING_PAGE_DESCRIPTION,
    author: { '@type': 'Person', name: SITE_NAME, url: SITE_URL },
    hasPart: WRITING.map((entry) => ({
      '@type': 'Article',
      headline: entry.title,
      url: entry.url,
      datePublished: entry.date,
      author: { '@type': 'Person', name: SITE_NAME, url: SITE_URL },
      publisher: { '@type': 'Organization', name: entry.client },
    })),
  };
}
