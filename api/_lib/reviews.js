import { getDb } from './db.js';
import { imageDescriptionError } from '../../src/lib/studioImages.js';

function invalid(message) {
  throw Object.assign(new Error(message), { statusCode: 400 });
}

export async function saveTestimonials(value, previous) {
  if (!Array.isArray(value) || !Array.isArray(previous)) invalid('Reload reviews before saving.');
  const ids = new Set();
  for (const review of value) {
    if (!review || typeof review.id !== 'string' || !review.id || ids.has(review.id)) invalid('Invalid review ID.');
    ids.add(review.id);
    for (const [field, limit] of Object.entries({ name: 100, quote: 4000, headline: 150, source: 80, date: 40, alt: 300 })) {
      const text = review[field] ?? '';
      if (typeof text !== 'string' || text.length > limit) invalid('Invalid review ' + field);
    }
    if (!review.name?.trim() || !review.quote?.trim()) invalid('Enter a name and review.');
    if (!Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5) invalid('Choose 1 to 5 stars.');
    if (review.isPublished !== undefined && typeof review.isPublished !== 'boolean') invalid('Invalid visibility.');
    if (review.tags && (!Array.isArray(review.tags) || review.tags.some(tag => typeof tag !== 'string'))) invalid('Invalid tags.');
    if (review.screenshot) {
      if (typeof review.screenshot !== 'string' || !/^\/(?:api\/media\?id=[a-f0-9-]{36}$|wp-content\/uploads\/|uploads\/)/.test(review.screenshot)) invalid('Upload the screenshot first.');
      const original = previous.find(r => r.id === review.id);
      if (review.screenshot !== original?.screenshot || review.alt !== original?.alt) {
        const problem = imageDescriptionError(review.alt);
        if (problem) invalid(problem);
      }
    }
  }
  // Do not overwrite another editor's changes with a stale copy of the list.
  const db = await getDb();
  const result = await db.execute({
    sql: "UPDATE site_settings SET value_json = ?, updated_at = ? WHERE key = 'testimonials' AND json(value_json) = json(?)",
    args: [JSON.stringify(value), new Date().toISOString(), JSON.stringify(previous)],
  });
  if (!result.rowsAffected) throw Object.assign(new Error('Reviews changed elsewhere. Refresh this page before editing again.'), { statusCode: 409 });
  return value;
}
