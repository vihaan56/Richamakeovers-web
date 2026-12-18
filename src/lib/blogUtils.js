export function slugifyHeading(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/**
 * Cleanly repair escaped Markdown syntax and malformed nested links
 * such as `\*\*Bold\*\*` or `[Text]\([URL](URL))` outside code blocks.
 */
export function normalizeMarkdownContent(input) {
  if (input === null || input === undefined) return '';
  const source = String(input).replace(/\r\n/g, '\n');
  if (!source.trim()) return '';

  // Preserve fenced code blocks and inline code verbatim
  const segments = source.split(/(```[\s\S]*?```|`[^`\n]+`)/g);
  return segments
    .map((segment, index) => {
      if (index % 2 === 1) return segment;

      let cleaned = segment;

      // Fix malformed links like [Text]\([URL](URL)) or [Text]([URL](URL))
      cleaned = cleaned.replace(
        /\\?\[([^\]]+)\]\s*\\?\(\s*\\?\[([^\]]+)\\?\]\((https?:\/\/[^)\s]+)\)\s*\\?\)/gi,
        '[$1]($3)'
      );

      // Fix escaped Markdown link syntax like \[Text\]\(https://...\)
      cleaned = cleaned.replace(
        /\\\[([^\]]+)\\\]\\\(([^)\s]+)\\\)/g,
        '[$1]($2)'
      );

      // Unescape accidentally backslash-escaped Markdown markers outside code
      cleaned = cleaned.replace(/\\([*_~`>#|[\]()-])/g, '$1');

      return cleaned;
    })
    .join('');
}

function serializePortableTextChildren(children = [], markDefs = []) {
  const defsMap = new Map((markDefs || []).map((d) => [d._key, d]));

  return (children || [])
    .map((child) => {
      // Older articles store text children without an explicit span type.
      if (typeof child?.text !== 'string' || (child._type && child._type !== 'span')) return '';
      let text = String(child.text || '');
      if (!text) return '';

      for (const mark of child.marks || []) {
        if (mark === 'strong') {
          text = `**${text}**`;
        } else if (mark === 'em') {
          text = `*${text}*`;
        } else if (mark === 'code') {
          text = `\`${text}\``;
        } else if (defsMap.has(mark)) {
          const def = defsMap.get(mark);
          const url = def.path || def.href;
          if (url) {
            text = `[${text}](${url})`;
          }
        }
      }
      return text;
    })
    .join('');
}

/**
 * Convert stored article body (Markdown string OR Portable Text array)
 * into clean, normalized Markdown for both editing and rendering.
 */
export function portableTextToMarkdown(body = []) {
  if (typeof body === 'string') {
    return normalizeMarkdownContent(body);
  }
  if (!Array.isArray(body) || body.length === 0) return '';

  const output = [];
  let orderedCounter = 0;

  for (const block of body) {
    if (!block) continue;

    if (block._type === 'studioNote') {
      orderedCounter = 0;
      const prefix = block.title ? `**${block.title}:** ` : '';
      output.push(`> ${prefix}${block.body || ''}`.trim());
      continue;
    }

    if (block._type === 'image') {
      orderedCounter = 0;
      const url = resolveArticleImage(block, 1200);
      const alt = block.alt || 'Bridal beauty editorial photo by Richa Makeovers';
      output.push(`![${alt}](${url})`);
      continue;
    }

    if (block._type !== 'block') {
      orderedCounter = 0;
      continue;
    }

    const text = serializePortableTextChildren(block.children, block.markDefs).trim();
    if (!text) {
      orderedCounter = 0;
      continue;
    }

    if (block.listItem === 'number') {
      orderedCounter += 1;
      output.push(`${orderedCounter}. ${text}`);
      continue;
    }

    orderedCounter = 0;

    if (block.listItem === 'bullet') {
      output.push(`- ${text}`);
    } else if (block.style === 'h1') {
      output.push(`# ${text}`);
    } else if (block.style === 'h2') {
      output.push(`## ${text}`);
    } else if (block.style === 'h3') {
      output.push(`### ${text}`);
    } else if (block.style === 'h4') {
      output.push(`#### ${text}`);
    } else if (block.style === 'blockquote') {
      output.push(`> ${text}`);
    } else {
      output.push(text);
    }
  }

  return normalizeMarkdownContent(output.join('\n\n'));
}

export const portableTextToPlain = portableTextToMarkdown;

export function extractHeadings(body = []) {
  const seen = new Map();
  const headings = [];

  const pushHeading = (level, rawText, key) => {
    const cleanText = String(rawText || '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`~]/g, '')
      .trim();
    if (!cleanText) return;
    let id = slugifyHeading(cleanText) || 'section';
    const count = seen.get(id) || 0;
    seen.set(id, count + 1);
    if (count > 0) id = `${id}-${count + 1}`;
    headings.push({
      id,
      text: cleanText,
      level,
      key: key || id,
    });
  };

  if (typeof body === 'string') {
    const normalized = normalizeMarkdownContent(body);
    let inFence = false;
    let idx = 0;
    for (const rawLine of normalized.split('\n')) {
      const trimmed = rawLine.trim();
      if (trimmed.startsWith('```')) {
        inFence = !inFence;
        continue;
      }
      if (inFence) continue;
      const match = trimmed.match(/^(#{2,3})\s+(.+)$/);
      if (match) {
        idx += 1;
        pushHeading(match[1].length === 2 ? 'h2' : 'h3', match[2], `md-h-${idx}`);
      }
    }
    return headings;
  }

  if (!Array.isArray(body)) return [];

  for (const block of body) {
    if (block?._type === 'block' && (block.style === 'h2' || block.style === 'h3')) {
      const text = (block.children || []).map((c) => c.text || '').join('').trim();
      pushHeading(block.style, text, block._key);
    }
  }
  return headings;
}

export function calculateReadingTime(body = [], excerpt = '') {
  const wordsFromExcerpt = String(excerpt || '').trim().split(/\s+/).filter(Boolean).length;
  const markdownText = typeof body === 'string' ? body : portableTextToMarkdown(body);
  const wordsFromBody = markdownText
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*`_|[\]()-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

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
 * Convert human-readable markdown-like text into Portable Text blocks when JSON mode is toggled.
 */
export function textToPortableText(input) {
  const trimmed = normalizeMarkdownContent(input).trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Fall through to plain-text conversion
    }
  }

  const lines = trimmed.split('\n');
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

    if (line.startsWith('# ')) {
      flushParagraph();
      blocks.push({
        _type: 'block',
        _key: `b-${blockIdx}`,
        style: 'h1',
        children: [{ _type: 'span', _key: `s-${blockIdx}`, text: line.slice(2).trim() }],
      });
      blockIdx += 1;
    } else if (line.startsWith('## ')) {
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
    } else if (line.startsWith('#### ')) {
      flushParagraph();
      blocks.push({
        _type: 'block',
        _key: `b-${blockIdx}`,
        style: 'h4',
        children: [{ _type: 'span', _key: `s-${blockIdx}`, text: line.slice(5).trim() }],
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
    } else if (/^\d+\.\s+/.test(line)) {
      flushParagraph();
      blocks.push({
        _type: 'block',
        _key: `b-${blockIdx}`,
        style: 'normal',
        listItem: 'number',
        children: [{ _type: 'span', _key: `s-${blockIdx}`, text: line.replace(/^\d+\.\s+/, '').trim() }],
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
