import type { MetaDescriptor } from 'react-router';
import type { Page } from '../content/pages.ts';
import { site } from '../content/site.ts';

/** What search engines and shared links read about a page. */
export function pageMeta(page: Page): MetaDescriptor[] {
  const tags: MetaDescriptor[] = [{ title: page.title }];
  if (!page.description) return [...tags, { name: 'robots', content: 'noindex' }];

  const url = site.address + page.path;
  return [
    ...tags,
    { name: 'description', content: page.description },
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: site.name },
    { property: 'og:url', content: url },
    { property: 'og:title', content: page.title },
    { property: 'og:description', content: page.description },
    { property: 'og:image', content: `${site.address}/share/${page.share}.jpg` },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: page.title },
    { name: 'twitter:card', content: 'summary_large_image' },
  ];
}
