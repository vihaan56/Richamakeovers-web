import { Children, isValidElement } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  normalizeMarkdownContent,
  portableTextToMarkdown,
  slugifyHeading,
} from '../lib/blogUtils';

const INTERNAL_HOST_RE = /^https?:\/\/(?:www\.)?richamakeovers\.com(\/.*)?$/i;

function extractNodeText(node) {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractNodeText).join('');
  }
  if (isValidElement(node) && node.props?.children !== undefined) {
    return extractNodeText(node.props.children);
  }
  return '';
}

function sanitizeHref(rawHref) {
  const href = String(rawHref || '').trim();
  if (!href) return '';
  const lower = href.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:')
  ) {
    return '';
  }
  return href;
}

function resolveMarkdownSource(content) {
  if (typeof content === 'string') {
    return normalizeMarkdownContent(content);
  }
  if (Array.isArray(content)) {
    return portableTextToMarkdown(content);
  }
  return '';
}

export default function MarkdownRenderer({ content, className = '' }) {
  const markdown = resolveMarkdownSource(content);
  if (!markdown.trim()) return null;

  // Deterministic anchor IDs matching extractHeadings() in src/lib/blogUtils.js
  const seenHeadingIds = new Map();
  const nextHeadingId = (children) => {
    const raw = extractNodeText(children).trim();
    const base = slugifyHeading(raw) || 'section';
    const count = seenHeadingIds.get(base) || 0;
    seenHeadingIds.set(base, count + 1);
    return count > 0 ? `${base}-${count + 1}` : base;
  };

  return (
    <div
      className={`richa-markdown min-w-0 space-y-5 text-base leading-[1.82] text-[#3D2B22] break-words ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="pt-4 font-serif text-3xl font-medium leading-[1.15] tracking-tight text-[#2A1E17] sm:text-4xl">
              {children}
            </h1>
          ),
          h2: ({ children }) => {
            const id = nextHeadingId(children);
            return (
              <h2
                id={id}
                tabIndex={-1}
                className="scroll-mt-40 lg:scroll-mt-28 pt-6 font-serif text-3xl font-medium tracking-tight text-[#2A1E17] sm:text-4xl"
              >
                {children}
              </h2>
            );
          },
          h3: ({ children }) => {
            const id = nextHeadingId(children);
            return (
              <h3
                id={id}
                tabIndex={-1}
                className="scroll-mt-40 lg:scroll-mt-28 pt-3 font-serif text-2xl font-medium text-[#2A1E17]"
              >
                {children}
              </h3>
            );
          },
          h4: ({ children }) => (
            <h4 className="pt-2 font-serif text-xl font-medium text-[#2A1E17]">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="text-[15.5px] leading-[1.85] text-[#3D2B22] sm:text-base">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[#161412]">{children}</strong>
          ),
          em: ({ children }) => <em className="italic text-[#2A1E17]">{children}</em>,
          del: ({ children }) => <del className="line-through opacity-75">{children}</del>,
          a: ({ href, children }) => {
            const safeHref = sanitizeHref(href);
            if (!safeHref) {
              return <span>{children}</span>;
            }

            if (safeHref.startsWith('#')) {
              return (
                <a
                  href={safeHref}
                  className="font-medium text-[#8A6938] underline decoration-[#B08D57] underline-offset-4 transition-colors hover:text-[#2A1E17]"
                >
                  {children}
                </a>
              );
            }

            const internalMatch = safeHref.match(INTERNAL_HOST_RE);
            if (safeHref.startsWith('/') || internalMatch) {
              // Page addresses end in a slash. Without it every click is redirected.
              const targetPath = (safeHref.startsWith('/') ? safeHref : internalMatch[1] || '/')
                .replace(/^(\/[^?#.]*[^/?#.])(?=[?#]|$)/, '$1/');
              return (
                <Link
                  to={targetPath}
                  className="font-medium text-[#8A6938] underline decoration-[#B08D57] underline-offset-4 transition-colors hover:text-[#2A1E17]"
                >
                  {children}
                </Link>
              );
            }

            const isHttp = /^https?:\/\//i.test(safeHref);
            return (
              <a
                href={safeHref}
                target={isHttp ? '_blank' : undefined}
                rel={isHttp ? 'noopener noreferrer' : undefined}
                className="font-medium text-[#8A6938] underline decoration-[#B08D57] underline-offset-4 transition-colors hover:text-[#2A1E17]"
              >
                {children}
              </a>
            );
          },
          ul: ({ children }) => (
            <ul className="list-disc space-y-2.5 pl-6 marker:text-[#8A6938]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-2.5 pl-6 marker:font-medium marker:text-[#8A6938]">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="pl-1 leading-[1.78] text-[#3D2B22]">{children}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-6 border-l-2 border-[#B08D57] bg-[#F3ECE1]/65 px-5 py-4 font-serif text-lg italic leading-relaxed text-[#2A1E17] sm:px-6 sm:text-xl">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-8 border-0 border-t border-[#E6DACB]" />,
          table: ({ children }) => (
            <div className="my-7 w-full overflow-x-auto border border-[#E6DACB] bg-[#FAF7F2]">
              <table className="w-full min-w-[420px] border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="border-b border-[#E6DACB] bg-[#F3ECE1] text-[#2A1E17]">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-[#E6DACB]/75">{children}</tbody>
          ),
          tr: ({ children }) => <tr className="align-top">{children}</tr>,
          th: ({ children }) => (
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6938]">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-3 text-sm leading-relaxed text-[#3D2B22]">{children}</td>
          ),
          pre: ({ children }) => (
            <pre className="my-6 overflow-x-auto border border-[#E6DACB] bg-[#161412] p-4 font-mono text-xs leading-relaxed text-[#FAF7F2] sm:text-[13px]">
              {children}
            </pre>
          ),
          code: ({ className: codeClassName, children }) => {
            const isBlock = Boolean(codeClassName) || Children.toArray(children).some((c) => String(c).includes('\n'));
            if (isBlock) {
              return <code className="font-mono text-inherit">{children}</code>;
            }
            return (
              <code className="border border-[#E6DACB] bg-[#F3ECE1] px-1.5 py-0.5 font-mono text-[0.875em] text-[#2A1E17]">
                {children}
              </code>
            );
          },
          img: ({ src, alt }) => {
            const safeSrc = sanitizeHref(src);
            if (!safeSrc) return null;
            return (
              <figure className="my-8 border border-[#E6DACB] bg-[#F3ECE1]/60 p-3">
                <img
                  src={safeSrc}
                  alt={alt || 'Bridal beauty editorial photo by Richa Makeovers'}
                  loading="lazy"
                  className="h-auto w-full object-cover"
                />
                {alt && (
                  <figcaption className="mt-2.5 px-1 text-xs italic text-[#4E4842]">
                    {alt}
                  </figcaption>
                )}
              </figure>
            );
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
