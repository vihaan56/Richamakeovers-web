import publishedSnapshot from '../data/publishedPosts.json';

const PROJECT_ID = import.meta.env?.VITE_SANITY_PROJECT_ID || '';
const DATASET = import.meta.env?.VITE_SANITY_DATASET || 'production';
const API_VERSION = import.meta.env?.VITE_SANITY_API_VERSION || '2025-01-01';

export const SANITY_CONFIG = {
  projectId: PROJECT_ID,
  dataset: DATASET,
  apiVersion: API_VERSION,
  isConfigured: Boolean(PROJECT_ID && PROJECT_ID !== 'YOUR_SANITY_PROJECT_ID'),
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

export function getStaticBlogSnapshot() {
  return {
    posts: Array.isArray(publishedSnapshot?.posts) ? publishedSnapshot.posts : [],
    categories: Array.isArray(publishedSnapshot?.categories) ? publishedSnapshot.categories : [],
  };
}

export async function loadBlogData() {
  const fallback = getStaticBlogSnapshot();
  if (!SANITY_CONFIG.isConfigured) {
    return fallback;
  }

  try {
    const [posts, categories] = await Promise.all([
      fetchSanityGroq(PUBLISHED_POSTS_QUERY),
      fetchSanityGroq(CATEGORIES_QUERY),
    ]);
    return {
      posts: Array.isArray(posts) ? posts : fallback.posts,
      categories: Array.isArray(categories) ? categories : fallback.categories,
    };
  } catch {
    return fallback;
  }
}
