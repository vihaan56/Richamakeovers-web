import AmbientFloralLayer from '../components/AmbientFloralLayer';
import { ArticleContext } from '../lib/articleContext';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { usePageSeo } from '../hooks/usePageSeo';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Copy,
  Instagram,
  MessageCircle,
  Share2,
} from 'lucide-react';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { useStudioSettings } from '../hooks/useStudioSettings';
import {
  calculateReadingTime,
  extractHeadings,
  formatEditorialDate,
  resolveArticleImage,
} from '../lib/blogUtils';
import { getStaticBlogSnapshot } from '../lib/blogSnapshot';
import { loadBlogData } from '../lib/sanityClient';
import { SITE_URL } from '../seo/metadata';

// Send readers to the service their article is about.
function servicePageFor(slug = '') {
  if (/haldi|sangeet/.test(slug)) return { to: '/haldi-sangeet-makeup-agra/', label: 'Haldi and sangeet makeup in Agra' };
  if (slug.includes('engagement')) return { to: '/engagement-makeup-agra/', label: 'Engagement makeup artist in Agra' };
  if (slug.includes('party')) return { to: '/party-makeup-agra/', label: 'Party makeup artist in Agra' };
  return { to: '/bridal-makeup-agra/', label: 'Bridal makeup artist in Agra' };
}

export default function BlogArticlePage() {
  const { business } = useStudioSettings();
  const { slug } = useParams();
  const servicePage = servicePageFor(slug);
  const initial = useContext(ArticleContext);
  const [posts, setPosts] = useState(() => initial?.slug === slug ? [initial] : getStaticBlogSnapshot().posts);
  const [resolvedSlug, setResolvedSlug] = useState(null);
  const loaded = resolvedSlug === slug;
  const guideRef = useRef(null);
  const [activeHeadingId, setActiveHeadingId] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    loadBlogData(getStaticBlogSnapshot()).then((data) => {
      if (!active) return;
      // A stale build snapshot cannot establish that a newer article is missing.
      if (data.live || data.posts.some(post => post.slug === slug)) {
        setPosts(data.posts);
        setResolvedSlug(slug);
      }
    });
    return () => {
      active = false;
    };
  }, [slug]);

  const article = useMemo(
    () => posts.find((item) => item.slug === slug) || null,
    [posts, slug]
  );

  // Never emit a temporary noindex while the public feed is still loading.
  usePageSeo(`/blog/${slug}/`, article || loaded ? posts : null);

  const headings = useMemo(() => extractHeadings(article?.body || []), [article]);
  const articleBody = useMemo(() => <MarkdownRenderer content={article?.body} />, [article?.body]);
  const readingTime = useMemo(
    () => calculateReadingTime(article?.body || [], article?.excerpt || ''),
    [article]
  );

  // Track the last heading above the reading line, even after large scroll jumps.
  useEffect(() => {
    if (headings.length < 2) return;
    // The live article can arrive after the browser first resolves the fragment.
    const target = window.location.hash.slice(1);
    if (headings.some(h => h.id === target)) {
      document.getElementById(target)?.scrollIntoView({ behavior: 'instant' });
    }
    let frame = 0;
    function update() {
      frame = 0;
      const line = window.innerWidth < 1024 ? 168 : 124;
      // Markdown can replace heading nodes when the live article rerenders.
      let current = headings[0];
      for (const { id } of headings) {
        const heading = document.getElementById(id);
        if (!heading) continue;
        if (heading.getBoundingClientRect().top > line) break;
        current = heading;
      }
      setActiveHeadingId(current.id);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [headings]);

  useEffect(() => {
    const panel = guideRef.current;
    const link = panel?.querySelector('[aria-current]');
    if (!link || !panel.clientHeight || window.innerWidth < 1024) return;
    const bounds = panel.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    // Scroll only the guide, never move the reader's position in the article.
    if (item.top < bounds.top || item.bottom > bounds.bottom) {
      panel.scrollTop += item.top - bounds.top - panel.clientHeight / 3;
    }
  }, [activeHeadingId]);

  const relatedArticles = useMemo(() => {
    if (!article) return [];
    if (Array.isArray(article.relatedArticles) && article.relatedArticles.length > 0) {
      return article.relatedArticles.filter((r) => r?.slug && r.slug !== article.slug).slice(0, 3);
    }
    return posts
      .filter(
        (p) =>
          p.slug !== article.slug &&
          (!article.category?.slug || p.category?.slug === article.category.slug)
      )
      .slice(0, 3);
  }, [article, posts]);

  if (!article) {
    return (
      <section className="bg-[#FAF7F2] py-24">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#8A6938]">
            Richa Makeovers Blog
          </p>
          <h1 className="mt-4 font-serif text-4xl font-medium text-[#2A1E17]">
            {loaded ? 'Article Not Found' : 'Loading Editorial Story...'}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#4E4842]">
            {loaded
              ? 'This article may still be an unpublished draft or its link may have moved.'
              : 'Fetching the latest published story from Richa Makeovers.'}
          </p>
          <div className="mt-8">
            <Link
              to="/blog/"
              className="inline-flex min-h-11 items-center gap-2 bg-[#2A1E17] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#8A6938]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Blog
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const canonicalArticleUrl =
    article.seo?.canonicalUrl || `${SITE_URL}/blog/${article.slug}/`;
  const shareText = `${article.title} — Richa Makeovers`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${shareText} ${canonicalArticleUrl}`
  )}`;
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    canonicalArticleUrl
  )}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(canonicalArticleUrl)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(canonicalArticleUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const imgDims = article.mainImage?.asset?.metadata?.dimensions;

  return (
    <article className="bg-[#FAF7F2]">
      {/* Breadcrumb + Article Hero Header */}
      <header className="relative isolate overflow-hidden border-b border-[#E6DACB] bg-[#F3ECE1]/55 py-12 lg:py-18">
        <AmbientFloralLayer variant="light" />
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#787068]">
            <Link to="/" className="hover:text-[#2A1E17]">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/blog/" className="hover:text-[#2A1E17]">
              Blog
            </Link>
            {article.category?.title && (
              <>
                <span aria-hidden="true">/</span>
                <span className="text-[#8A6938]">{article.category.title}</span>
              </>
            )}
          </nav>

          {article.category?.title && (
            <span className="inline-block border border-[#B08D57]/40 bg-[#FAF7F2] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-[#8A6938]">
              {article.category.title}
            </span>
          )}

          <h1 className="mt-4 font-serif text-3xl leading-[1.1] font-medium tracking-tight text-[#2A1E17] sm:text-5xl">
            {article.title}
          </h1>

          <p className="mt-5 text-base leading-relaxed text-[#4E4842] sm:text-lg">
            {article.excerpt}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#E6DACB] pt-5 text-xs text-[#4E4842]">
            <div className="flex items-center gap-2.5">
              <img
                src={
                  article.author?.image?.asset?.url ||
                  '/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-03-at-16.04.20.webp'
                }
                alt={article.author?.image?.alt || article.author?.name || 'Richa Chhabra'}
                width={36}
                height={36}
                className="h-9 w-9 rounded-full object-cover object-top"
              />
              <div>
                <p className="font-semibold text-[#2A1E17]">
                  {article.author?.name || 'Richa Chhabra'}
                </p>
                <p className="text-[11px] text-[#787068]">
                  {article.author?.role || 'Bridal Makeup Artist · Agra'}
                </p>
              </div>
            </div>

            {article.publishedAt && (
              <div className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#8A6938]" aria-hidden="true" />
                <span>
                  Published <time dateTime={article.publishedAt}>{formatEditorialDate(article.publishedAt)}</time>
                </span>
              </div>
            )}

            {article.updatedAt && (
              <div className="inline-flex items-center gap-1.5">
                <span>
                  Updated <time dateTime={article.updatedAt}>{formatEditorialDate(article.updatedAt)}</time>
                </span>
              </div>
            )}

            <div className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#8A6938]" aria-hidden="true" />
              <span>{readingTime} min read</span>
            </div>
          </div>
        </div>
      </header>

      {/* Featured Image */}
      <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 lg:px-10">
        <div className="overflow-hidden border border-[#E6DACB] bg-[#F3ECE1] p-2.5 sm:p-3.5">
          <img
            src={resolveArticleImage(article.mainImage, 1400)}
            alt={article.mainImage?.alt || article.title}
            width={imgDims?.width || 1200}
            height={imgDims?.height || 1500}
            fetchPriority="high"
            loading="eager"
            className="max-h-[78dvh] w-full object-cover object-top"
          />
        </div>
      </div>

      {/* Article Body + Sticky Table of Contents */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-20">
        {headings.length >= 2 && (
          <aside className="lg:col-span-4 lg:order-2">
            <div ref={guideRef} className="space-y-6 lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto">
              <nav
                aria-label="Table of contents"
                className="hidden border border-[#E6DACB] bg-[#F3ECE1]/60 p-6 lg:block"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6938]">
                  In This Guide
                </p>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {headings.map((h) => {
                    const isActive = activeHeadingId === h.id;
                    return (
                      <li key={h.key} className={h.level === 'h3' ? 'pl-4' : ''}>
                        <a
                          href={`#${h.id}`}
                          aria-current={isActive ? 'true' : undefined}
                          className={`block border-l-2 py-1 pl-3 transition-colors ${
                            isActive
                              ? 'border-[#B08D57] font-semibold text-[#2A1E17]'
                              : 'border-transparent text-[#4E4842] hover:border-[#C8B49E] hover:text-[#2A1E17]'
                          }`}
                        >
                          {h.text}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* WhatsApp Appointment Card */}
              <div className="border border-[#B08D57]/40 bg-[#2A1E17] p-6 text-[#FAF7F2]">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#D9B982]">
                  Book Your Date
                </p>
                <h2 className="mt-2 font-serif text-2xl font-medium">
                  Consult With Richa
                </h2>
                <p className="mt-2.5 text-xs leading-relaxed text-[#E6DACB]">
                  Planning a wedding or engagement in Agra? Message our studio on WhatsApp for
                  availability and customized package quotes.
                </p>
                <div className="mt-5 flex flex-col gap-2.5">
                  <a
                    href={`https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(
                      `Hello Richa Makeovers, I just read "${article.title}" and would like to inquire about booking an appointment.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#B08D57] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#161412] hover:bg-[#D9B982]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    WhatsApp Appointment
                  </a>
                  <Link
                    to="/prices/"
                    className="inline-flex min-h-10 items-center justify-center border border-[#FAF7F2]/30 px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#FAF7F2] hover:border-[#D9B982]"
                  >
                    View Studio Pricing
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        )}

        <div className={headings.length >= 2 ? 'min-w-0 lg:col-span-8 lg:order-1' : 'lg:col-span-8 lg:col-start-3'}>
          {headings.length >= 2 && (
            <label className="sticky top-24 z-20 mb-5 block bg-[#FAF7F2] py-2 lg:hidden">
              <span className="sr-only">In this guide</span>
              <select
                className="block min-h-11 w-full max-w-full truncate border border-[#C8B49E] bg-[#F3ECE1] px-3 text-base"
                value={activeHeadingId || headings[0].id}
                onChange={event => {
                  const id = event.target.value;
                  window.location.hash = id;
                  document.getElementById(id)?.scrollIntoView();
                }}
              >
                {headings.map(h => <option key={h.key} value={h.id}>{h.text}</option>)}
              </select>
            </label>
          )}
          {articleBody}

          {/* Social Share Bar */}
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-y border-[#E6DACB] py-5">
            <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[#2A1E17]">
              <Share2 className="h-4 w-4 text-[#8A6938]" aria-hidden="true" />
              Share This Guide
            </span>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center border border-[#E6DACB] px-3.5 py-2 text-xs uppercase tracking-[0.14em] text-[#2A1E17] hover:border-[#2A1E17]"
              >
                WhatsApp
              </a>
              <a
                href={facebookShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center border border-[#E6DACB] px-3.5 py-2 text-xs uppercase tracking-[0.14em] text-[#2A1E17] hover:border-[#2A1E17]"
              >
                Facebook
              </a>
              <a
                href={xShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center border border-[#E6DACB] px-3.5 py-2 text-xs uppercase tracking-[0.14em] text-[#2A1E17] hover:border-[#2A1E17]"
              >
                X
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex min-h-11 items-center gap-1.5 border border-[#E6DACB] px-3.5 py-2 text-xs uppercase tracking-[0.14em] text-[#2A1E17] hover:border-[#2A1E17]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#188038]" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Link
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Author Bio Box */}
          <div className="mt-10 flex flex-col gap-5 border border-[#E6DACB] bg-[#F3ECE1]/55 p-6 sm:flex-row sm:items-center">
            <img
              src={
                article.author?.image?.asset?.url ||
                '/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-03-at-16.04.20.webp'
              }
              alt={article.author?.image?.alt || article.author?.name || 'Richa Chhabra'}
              width={80}
              height={80}
              loading="lazy"
              className="h-20 w-20 shrink-0 rounded-full object-cover object-top"
            />
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A6938]">About the Author</p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-[#2A1E17]">
                {article.author?.name || 'Richa Chhabra'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4E4842]">
                {article.author?.bio ||
                  'Founder of Richa Makeovers in Agra, specializing in personalized bridal, HD, airbrush, and party makeup.'}
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium uppercase tracking-[0.16em]">
                <Link to="/about/" className="text-[#8A6938] hover:underline">
                  Read Full Story
                </Link>
                <a
                  href={article.author?.instagram || business.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#2A1E17] hover:text-[#8A6938]"
                >
                  <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                  Instagram
                </a>
              </div>
            </div>
          </div>

          {/* Inline WhatsApp CTA (also visible on mobile where sidebar is tucked) */}
          <div className="mt-10 flex flex-col items-start justify-between gap-5 border border-[#B08D57]/40 bg-[#2A1E17] p-7 text-[#FAF7F2] sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#D9B982]">
                {business.promoBanner}
              </p>
              <p className="mt-1 font-serif text-2xl font-medium">
                Ready to Book Your Bridal or Event Look in Agra?
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/portfolio/"
                className="inline-flex min-h-11 items-center gap-2 border border-[#FAF7F2]/35 px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F2] hover:border-[#D9B982] hover:text-[#D9B982]"
              >
                Explore Portfolio
              </Link>
              <Link to={servicePage.to} className="inline-flex min-h-11 items-center px-3 text-sm text-[#D9B982] underline underline-offset-4">
                {servicePage.label}
              </Link>
              <Link
                to="/contact/"
                className="inline-flex min-h-11 items-center gap-2 bg-[#B08D57] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#161412] hover:bg-[#D9B982]"
              >
                Book Appointment
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <section className="border-t border-[#E6DACB] bg-[#F3ECE1]/55 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif text-3xl font-medium text-[#2A1E17]">Related Guides</h2>
              <Link
                to="/blog/"
                className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[#8A6938] hover:text-[#2A1E17]"
              >
                All Articles
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {relatedArticles.map((rel) => (
                <article
                  key={rel._id || rel.slug}
                  className="flex flex-col justify-between border border-[#E6DACB] bg-[#FAF7F2]"
                >
                  <div>
                    <Link
                      to={`/blog/${rel.slug}/`}
                      className="editorial-photo-wrap block aspect-[4/3] overflow-hidden bg-[#F3ECE1]"
                    >
                      <img
                        src={resolveArticleImage(rel.mainImage, 700)}
                        alt={rel.mainImage?.alt || rel.title}
                        width={rel.mainImage?.asset?.metadata?.dimensions?.width || 700}
                        height={rel.mainImage?.asset?.metadata?.dimensions?.height || 525}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    </Link>
                    <div className="p-6">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A6938]">
                        {rel.category?.title || 'Editorial'}
                      </p>
                      <h3 className="mt-2 font-serif text-xl font-medium text-[#2A1E17]">
                        <Link to={`/blog/${rel.slug}/`} className="hover:text-[#8A6938]">
                          {rel.title}
                        </Link>
                      </h3>
                    </div>
                  </div>
                  <div className="border-t border-[#E6DACB]/70 px-6 py-3.5 text-xs">
                    <Link
                      to={`/blog/${rel.slug}/`}
                      className="inline-flex items-center gap-1.5 font-medium uppercase tracking-[0.16em] text-[#2A1E17] hover:text-[#8A6938]"
                    >
                      Read More
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
