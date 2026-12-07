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
  const assetUrl = imageObj?.asset?.url;
  if (assetUrl) {
    if (assetUrl.includes('cdn.sanity.io')) {
      const separator = assetUrl.includes('?') ? '&' : '?';
      return `${assetUrl}${separator}auto=format&fit=max&w=${width}`;
    }
    return assetUrl;
  }
  if (imageObj?.fallbackPath) {
    return imageObj.fallbackPath;
  }
  return '/wp-content/uploads/2025/12/DSC00361-copy-683x1024.jpg';
}

/**
 * Convert human-readable markdown-like text into Portable Text blocks.
 * If text already looks like a JSON array, parse it directly.
 */
export function textToPortableText(input) {
  const trimmed = String(input || '').trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Fall through to plain-text conversion
    }
  }

  const lines = trimmed.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let paragraphLines = [];
  let blockIdx = 1;

  const flushParagraph = () => {
    const text = paragraphLines.join(' ').trim();
    paragraphLines = [];
    if (!text) return;
    blocks.push({
      _type: 'block',
      _key: `b-${blockIdx}`,
      style: 'normal',
      children: [{ _type: 'span', _key: `s-${blockIdx}`, text }],
    });
    blockIdx += 1;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      continue;
    }

    if (line.startsWith('## ')) {
      flushParagraph();
      blocks.push({
        _type: 'block',
        _key: `b-${blockIdx}`,
        style: 'h2',
        children: [{ _type: 'span', _key: `s-${blockIdx}`, text: line.slice(3).trim() }],
      });
      blockIdx += 1;
    } else if (line.startsWith('### ')) {
      flushParagraph();
      blocks.push({
        _type: 'block',
        _key: `b-${blockIdx}`,
        style: 'h3',
        children: [{ _type: 'span', _key: `s-${blockIdx}`, text: line.slice(4).trim() }],
      });
      blockIdx += 1;
    } else if (line.startsWith('> ')) {
      flushParagraph();
      blocks.push({
        _type: 'block',
        _key: `b-${blockIdx}`,
        style: 'blockquote',
        children: [{ _type: 'span', _key: `s-${blockIdx}`, text: line.slice(2).trim() }],
      });
      blockIdx += 1;
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      flushParagraph();
      blocks.push({
        _type: 'block',
        _key: `b-${blockIdx}`,
        style: 'normal',
        listItem: 'bullet',
        children: [{ _type: 'span', _key: `s-${blockIdx}`, text: line.slice(2).trim() }],
      });
      blockIdx += 1;
    } else {
      paragraphLines.push(line);
    }
  }

  flushParagraph();
  return blocks;
}

/**
 * Convert Portable Text blocks back into clean editable text for the dashboard editor.
 */
export function portableTextToPlain(blocks = []) {
  if (!Array.isArray(blocks) || blocks.length === 0) return '';
  return blocks
    .map((block) => {
      if (block?._type === 'studioNote') {
        return `> ${block.title ? `${block.title}: ` : ''}${block.body || ''}`;
      }
      if (block?._type !== 'block') return '';
      const text = (block.children || []).map((c) => c.text || '').join('').trim();
      if (!text) return '';
      if (block.style === 'h2') return `## ${text}`;
      if (block.style === 'h3') return `### ${text}`;
      if (block.style === 'blockquote') return `> ${text}`;
      if (block.listItem === 'bullet' || block.listItem === 'number') return `- ${text}`;
      return text;
    })
    .filter(Boolean)
    .join('\n\n');
}
