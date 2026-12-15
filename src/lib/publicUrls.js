export const SITE_ORIGIN = 'https://www.richamakeovers.com';

const legacySlug = 'hd-vs-airbrush-makeup';
const currentSlug = 'hd-vs-airbrush-makeup-agra';

export function articleCanonical(post) {
  const slug = post.slug === legacySlug ? currentSlug : post.slug;
  const fallback = SITE_ORIGIN + '/blog/' + encodeURIComponent(slug) + '/';
  const override = post.seo?.canonicalUrl?.trim();
  if (!override) return fallback;
  try {
    const url = new URL(override);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return fallback;
    // Preserve external syndication canonicals. Internal articles follow their published slug.
    return ['richamakeovers.com', 'www.richamakeovers.com'].includes(url.hostname)
      ? fallback : url.href;
  } catch {
    return fallback;
  }
}

// Older snapshots and the live CMS can have different versions of this slug.
export function publicPosts(posts) {
  const hasCurrent = posts.some(post => post.slug === currentSlug);
  return posts.filter(post => !hasCurrent || post.slug !== legacySlug).map(post => ({
    ...post,
    slug: post.slug === legacySlug ? currentSlug : post.slug,
    seo: { ...post.seo, canonicalUrl: articleCanonical(post) },
    relatedArticles: post.relatedArticles?.map(item =>
      item?.slug === legacySlug ? { ...item, slug: currentSlug } : item
    ),
  }));
}
