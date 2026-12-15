import { publicPosts } from './publicUrls.js';
import publishedSnapshot from '../data/publishedPosts.json';
import localPostsData from '../data/posts.json';
import localCategoriesData from '../data/categories.json';
import { PORTFOLIO_ITEMS } from '../data/portfolioData';

const PROJECT_ID = import.meta.env?.VITE_SANITY_PROJECT_ID || '';
const DATASET = import.meta.env?.VITE_SANITY_DATASET || 'production';
const API_VERSION = import.meta.env?.VITE_SANITY_API_VERSION || '2025-01-01';

export const SANITY_CONFIG = {
  projectId: PROJECT_ID,
  dataset: DATASET,
  apiVersion: API_VERSION,
  isConfigured: Boolean(
    PROJECT_ID &&
      PROJECT_ID !== 'YOUR_SANITY_PROJECT_ID' &&
      PROJECT_ID !== 'richa-makeovers' &&
      PROJECT_ID !== 'test-project-123'
  ),
};

export const PUBLISHED_POSTS_QUERY = `*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current)] | order(coalesce(publishedAt, _createdAt) desc) {
  _id,
  title,
  "slug": slug.current,
  excerpt,
  isFeatured,
  isPopular,
  publishedAt,
  "updatedAt": coalesce(updatedAt, _updatedAt),
  mainImage {
    alt,
    fallbackPath,
    asset->{
      _id,
      url,
      metadata { dimensions { width, height } }
    }
  },
  category->{
    _id,
    title,
    "slug": slug.current,
    description
  },
  author->{
    _id,
    name,
    role,
    bio,
    instagram,
    image {
      alt,
      asset->{ url }
    }
  },
  body[] {
    ...,
    _type == "image" => {
      ...,
      asset->{
        _id,
        url,
        metadata { dimensions { width, height } }
      }
    }
  },
  seo {
    seoTitle,
    seoDescription,
    canonicalUrl
  },
  relatedArticles[]-> {
    _id,
    title,
    "slug": slug.current,
    excerpt,
    publishedAt,
    mainImage {
      alt,
      fallbackPath,
      asset->{ url, metadata { dimensions { width, height } } }
    },
    category->{
      title,
      "slug": slug.current
    }
  }
}`;

export const CATEGORIES_QUERY = `*[_type == "category"] | order(coalesce(order, 99) asc, title asc) {
  _id,
  title,
  "slug": slug.current,
  description
}`;

export const PORTFOLIO_QUERY = `*[_type == "portfolio" && isPublished == true] | order(order asc, _createdAt asc) {
  _id,
  title,
  "slug": slug.current,
  category,
  order,
  image {
    alt,
    asset->{
      _id,
      url,
      metadata { dimensions { width, height } }
    }
  }
}`;

export async function fetchSanityGroq(query, options = {}) {
  const projectId = options.projectId || PROJECT_ID;
  const dataset = options.dataset || DATASET;
  const apiVersion = options.apiVersion || API_VERSION;
  const baseUrl = options.baseUrl;

  if (!baseUrl && (!projectId || projectId === 'YOUR_SANITY_PROJECT_ID')) {
    return null;
  }

  const endpoint = baseUrl
    ? `${baseUrl.replace(/\/$/, '')}/v${apiVersion}/data/query/${dataset}?query=${encodeURIComponent(query)}`
    : `https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}?query=${encodeURIComponent(query)}`;

  const res = await fetch(endpoint, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`Sanity query failed (${res.status})`);
  }
  const data = await res.json();
  return data.result;
}

export const STATIC_PORTFOLIO_ITEMS = PORTFOLIO_ITEMS.map((item) => ({
  _id: item.id,
  title: item.title,
  slug: { current: item.id },
  category: item.category,
  image: {
    alt: item.alt,
    asset: {
      _id: item.id,
      url: item.src,
      fullUrl: item.fullSrc || item.src,
      metadata: { dimensions: { width: item.width, height: item.height } },
    },
  },
}));

export async function loadPortfolioData() {
  const fallback = STATIC_PORTFOLIO_ITEMS;

  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/portfolio', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.ok && Array.isArray(json.items)) {
          return json.items;
        }
      }
    } catch {
      // Fall through to Sanity/static fallback
    }
  }

  if (SANITY_CONFIG.isConfigured) {
    try {
      const items = await fetchSanityGroq(PORTFOLIO_QUERY);
      if (Array.isArray(items) && items.length > 0) {
        return items.map((item) => ({
          _id: item._id,
          title: item.title,
          slug: item.slug,
          category: item.category,
          image: {
            alt: item.image?.alt || item.title,
            asset: {
              _id: item.image?.asset?._id,
              url: item.image?.asset?.url,
              metadata: item.image?.asset?.metadata,
            },
          },
        }));
      }
    } catch {
      return fallback;
    }
  }

  return fallback;
}

export function getStaticBlogSnapshot() {
  const snapPosts = Array.isArray(publishedSnapshot?.posts) ? publishedSnapshot.posts : [];
  const rawPosts = snapPosts.length > 0
    ? snapPosts
    : Array.isArray(localPostsData?.posts)
      ? localPostsData.posts
      : [];

  const posts = rawPosts.filter(
    (p) => p && p.slug && p.isPublished !== false && !String(p._id || '').startsWith('drafts.')
  );

  const snapCategories = Array.isArray(publishedSnapshot?.categories)
    ? publishedSnapshot.categories
    : [];
  const categories =
    snapCategories.length > 0
      ? snapCategories
      : Array.isArray(localCategoriesData?.categories)
        ? localCategoriesData.categories
        : [];

  return { posts: publicPosts(posts), categories };
}

export async function loadBlogData() {
  const fallback = getStaticBlogSnapshot();

  if (typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/blog', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.ok && Array.isArray(json.posts)) {
          return {
            posts: publicPosts(json.posts),
            categories: Array.isArray(json.categories) ? json.categories : fallback.categories,
          };
        }
      }
    } catch {
      // Fall through to Sanity/static fallback
    }
  }

  if (SANITY_CONFIG.isConfigured) {
    try {
      const [posts, categories] = await Promise.all([
        fetchSanityGroq(PUBLISHED_POSTS_QUERY),
        fetchSanityGroq(CATEGORIES_QUERY),
      ]);
      return {
        posts: Array.isArray(posts) ? publicPosts(posts) : fallback.posts,
        categories: Array.isArray(categories) ? categories : fallback.categories,
      };
    } catch {
      return fallback;
    }
  }

  return fallback;
}

export async function loadSiteSettings() {
  if (typeof window === 'undefined') return null;
  try {
    const res = await fetch('/api/site', {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.ok ? json.settings : null;
  } catch {
    return null;
  }
}
