export function slugifyHeading(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function extractHeadings(body = []) {
  if (!Array.isArray(body)) return [];
  const seen = new Map();
  const headings = [];

  for (const block of body) {
    if (block?._type === 'block' && (block.style === 'h2' || block.style === 'h3')) {
      const text = (block.children || []).map((c) => c.text || '').join('').trim();
      if (!text) continue;
      let id = slugifyHeading(text) || 'section';
      const count = seen.get(id) || 0;
      seen.set(id, count + 1);
      if (count > 0) id = `${id}-${count + 1}`;
      headings.push({
        id,
        text,
        level: block.style,
        key: block._key || id,
      });
    }
  }
  return headings;
}

export function calculateReadingTime(body = [], excerpt = '') {
  const wordsFromExcerpt = String(excerpt || '').trim().split(/\s+/).filter(Boolean).length;
  const wordsFromBody = (Array.isArray(body) ? body : []).reduce((acc, block) => {
    if (block?._type === 'block' && Array.isArray(block.children)) {
      const text = block.children.map((c) => c.text || '').join(' ');
      return acc + text.trim().split(/\s+/).filter(Boolean).length;
    }
    if (block?._type === 'studioNote') {
      const text = `${block.title || ''} ${block.body || ''}`;
      return acc + text.trim().split(/\s+/).filter(Boolean).length;
    }
    return acc;
  }, 0);

  const totalWords = wordsFromExcerpt + wordsFromBody;
  return Math.max(1, Math.ceil(totalWords / 200));
}

export function formatEditorialDate(isoDate) {
  if (!isoDate) return '';
  const dt = new Date(isoDate);
  if (Number.isNaN(dt.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

export function resolveArticleImage(imageObj, width = 1200) {
  const cdnUrl = imageObj?.asset?.url;
  if (cdnUrl) {
    const separator = cdnUrl.includes('?') ? '&' : '?';
    return `${cdnUrl}${separator}auto=format&fit=max&w=${width}`;
  }
  if (imageObj?.fallbackPath) {
    return imageObj.fallbackPath;
  }
  return '/wp-content/uploads/2025/12/DSC00361-copy-683x1024.jpg';
}
