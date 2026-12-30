import { archiveNumber } from '../lib/blogPagination.js';
import { useEffect } from 'react';
import { buildStructuredData, getPageSeo, normalizeRoute } from '../seo/metadata';

function upsertMeta(attrName, attrValue, content) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function applySeoToDocument(pathname, customPosts = null) {
  const seo = getPageSeo(pathname, customPosts);
  document.title = seo.title;

  upsertMeta('name', 'description', seo.description);
  upsertMeta('name', 'keywords', seo.keywords);
  upsertMeta(
    'name',
    'robots',
    seo.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  );
  upsertMeta('property', 'og:type', seo.ogType);
  upsertMeta('property', 'og:title', seo.title);
  upsertMeta('property', 'og:description', seo.description);
  upsertMeta('property', 'og:url', seo.canonical);
  upsertMeta('property', 'og:image', seo.ogImage);
  upsertMeta('name', 'twitter:title', seo.title);
  upsertMeta('name', 'twitter:description', seo.description);
  upsertMeta('name', 'twitter:image', seo.ogImage);
  upsertLink('canonical', seo.canonical);

  const jsonLd = buildStructuredData(pathname, customPosts);
  let script = document.getElementById('structured-data');
  if (!script) {
    script = document.createElement('script');
    script.id = 'structured-data';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(jsonLd);
}

export function usePageSeo(pathname, posts = null) {
  useEffect(() => {
    // The article route provides its own posts so metadata shares the page request.
    const normalized = normalizeRoute(pathname);
    if (!posts && !archiveNumber(normalized) && normalized.startsWith('/blog/') && normalized !== '/blog/') return;
    applySeoToDocument(pathname, posts);
  }, [pathname, posts]);
}
