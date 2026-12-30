import { calculateReadingTime } from './blogUtils';

// The blog list needs everything except the article text.
export function summarizePosts(posts) {
  return posts.map(({ _id, slug, title, excerpt, category, mainImage, publishedAt, isFeatured, isPopular, author, body }) => ({
    _id, slug, title, excerpt, category, mainImage, publishedAt, isFeatured, isPopular,
    author: author && { name: author.name },
    readingTime: calculateReadingTime(body, excerpt),
  }));
}
