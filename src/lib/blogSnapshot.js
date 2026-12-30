import { publicPosts } from './publicUrls.js';
import publishedSnapshot from '../data/publishedPosts.json';
import localPostsData from '../data/posts.json';
import localCategoriesData from '../data/categories.json';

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
