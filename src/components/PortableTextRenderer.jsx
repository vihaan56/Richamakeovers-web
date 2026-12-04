import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { extractHeadings, resolveArticleImage } from '../lib/blogUtils';

function renderSpans(children = [], markDefs = []) {
  const defsMap = new Map((markDefs || []).map((d) => [d._key, d]));

  return (children || []).map((child, idx) => {
    if (child._type !== 'span') return null;
    let node = <Fragment key={child._key || idx}>{child.text}</Fragment>;

    const marks = child.marks || [];
    for (const mark of marks) {
      if (mark === 'strong') {
        node = <strong className="font-semibold text-[#161412]">{node}</strong>;
      } else if (mark === 'em') {
        node = <em className="italic">{node}</em>;
      } else if (defsMap.has(mark)) {
        const def = defsMap.get(mark);
        if (def._type === 'internalLink' && def.path) {
          node = (
            <Link
              to={def.path}
              className="font-medium text-[#8A6938] underline decoration-[#B08D57] underline-offset-4 transition-colors hover:text-[#2A1E17]"
            >
              {node}
            </Link>
          );
        } else if (def._type === 'link' && def.href) {
          const isExternal = def.href.startsWith('http');
          node = (
            <a
              href={def.href}
              target={isExternal && def.blank !== false ? '_blank' : undefined}
              rel={isExternal && def.blank !== false ? 'noopener noreferrer' : undefined}
              className="font-medium text-[#8A6938] underline decoration-[#B08D57] underline-offset-4 transition-colors hover:text-[#2A1E17]"
            >
              {node}
            </a>
          );
        }
      }
    }

    return <Fragment key={child._key || idx}>{node}</Fragment>;
  });
}

export default function PortableTextRenderer({ body = [] }) {
  if (!Array.isArray(body) || body.length === 0) return null;

  const headings = extractHeadings(body);
  let headingCursor = 0;

  // Group consecutive list items into <ul> or <ol>
  const grouped = [];
  let currentList = null;

  for (const block of body) {
    if (block?._type === 'block' && block.listItem) {
      const listType = block.listItem === 'number' ? 'ol' : 'ul';
      if (!currentList || currentList.type !== listType) {
        currentList = { _type: 'listGroup', type: listType, items: [block], key: block._key };
        grouped.push(currentList);
      } else {
        currentList.items.push(block);
      }
    } else {
      currentList = null;
      grouped.push(block);
    }
  }

  return (
    <div className="space-y-6 text-base leading-[1.82] text-[#3D2B22]">
      {grouped.map((item, idx) => {
        if (item._type === 'listGroup') {
          const ListTag = item.type;
          return (
            <ListTag
              key={item.key || idx}
              className={`space-y-2.5 pl-6 ${
                item.type === 'ol' ? 'list-decimal' : 'list-disc'
              } marker:text-[#8A6938]`}
            >
              {item.items.map((li) => (
                <li key={li._key} className="pl-1">
                  {renderSpans(li.children, li.markDefs)}
                </li>
              ))}
            </ListTag>
          );
        }

        if (item._type === 'image') {
          const dims = item.asset?.metadata?.dimensions;
          return (
            <figure key={item._key || idx} className="my-8 border border-[#E6DACB] bg-[#F3ECE1]/60 p-3">
              <img
                src={resolveArticleImage(item, 1200)}
                alt={item.alt || 'Bridal beauty editorial photo by Richa Makeovers'}
                width={dims?.width || 1000}
                height={dims?.height || 1250}
                loading="lazy"
                className="w-full object-cover"
              />
              {item.caption && (
                <figcaption className="mt-2.5 px-1 text-xs italic text-[#4E4842]">
                  {item.caption}
                </figcaption>
              )}
            </figure>
          );
        }

        if (item._type === 'studioNote') {
          return (
            <aside
              key={item._key || idx}
              className="my-8 border-l-2 border-[#B08D57] bg-[#F3ECE1] px-6 py-5"
            >
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6938]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {item.title || "Artist's Note"}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#2A1E17]">{item.body}</p>
            </aside>
          );
        }

        if (item._type !== 'block') return null;

        if (item.style === 'h2') {
          const meta = headings[headingCursor++];
          const headingId = meta?.id;
          return (
            <h2
              key={item._key || idx}
              id={headingId}
              tabIndex={-1}
              className="scroll-mt-24 pt-6 font-serif text-3xl font-medium tracking-tight text-[#2A1E17] sm:text-4xl"
            >
              {renderSpans(item.children, item.markDefs)}
            </h2>
          );
        }

        if (item.style === 'h3') {
          const meta = headings[headingCursor++];
          const headingId = meta?.id;
          return (
            <h3
              key={item._key || idx}
              id={headingId}
              tabIndex={-1}
              className="scroll-mt-24 pt-3 font-serif text-2xl font-medium text-[#2A1E17]"
            >
              {renderSpans(item.children, item.markDefs)}
            </h3>
          );
        }

        if (item.style === 'blockquote') {
          return (
            <blockquote
              key={item._key || idx}
              className="my-6 border-l-2 border-[#B08D57] pl-6 font-serif text-xl italic leading-relaxed text-[#2A1E17]"
            >
              {renderSpans(item.children, item.markDefs)}
            </blockquote>
          );
        }

        return <p key={item._key || idx}>{renderSpans(item.children, item.markDefs)}</p>;
      })}
    </div>
  );
}
