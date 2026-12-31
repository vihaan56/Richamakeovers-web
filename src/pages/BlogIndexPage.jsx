import AmbientFloralLayer from '../components/AmbientFloralLayer';
import ServiceLinks from '../components/ServiceLinks';
import { useContext, useEffect, useMemo, useState } from 'react';
import { BlogContext } from '../lib/articleContext';
import { Link, useSearchParams, useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MessageCircle,
  Search,
  Sparkles,
} from 'lucide-react';
import { fadeUp } from '../animations/variants';
import SectionHeading from '../components/SectionHeading';
import { INITIAL_BLOG_CATEGORIES } from '../data/siteData';
import { useStudioSettings } from '../hooks/useStudioSettings';
import {
  calculateReadingTime,
  formatEditorialDate,
  resolveArticleImage,
} from '../lib/blogUtils';
import { getStaticBlogSnapshot } from '../lib/blogSnapshot';
import { loadBlogData } from '../lib/sanityClient';

import { archivePath, POSTS_PER_PAGE } from '../lib/blogPagination';

function PageLink({ disabled, to, ...props }) {
  if (disabled) return <button type="button" disabled {...props} />;
  return <Link to={to} state={{ blogPagination: true }} {...props} />;
}

export default function BlogIndexPage() {
  const { business } = useStudioSettings();
  const serverPosts = useContext(BlogContext);
  const initialSnapshot = serverPosts || getStaticBlogSnapshot();
  const [posts, setPosts] = useState(initialSnapshot.posts);
  const [cmsCategories, setCmsCategories] = useState(initialSnapshot.categories);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { state } = useLocation();
  const [params] = useSearchParams();
  const { page } = useParams();
  const navigate = useNavigate();
  // Keep older bookmarks using /blog/?page=2 working.
  const currentPage = Math.max(1, parseInt(page || params.get('page'), 10) || 1);

  function pageUrl(number) {
    const next = new URLSearchParams(params);
    next.delete('page');
    return { pathname: archivePath(number), search: next.toString() };
  }

  function resetPage() {
    if (page || params.has('page')) navigate(pageUrl(1), { replace: true });
  }

  useEffect(() => {
    if (!state?.blogPagination) return;
    const heading = document.getElementById('latest-articles');
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView();
  }, [currentPage, state]);

  useEffect(() => {
    let active = true;
    loadBlogData(getStaticBlogSnapshot()).then((data) => {
      if (!active) return;
      if (Array.isArray(data.posts)) setPosts(data.posts);
      if (Array.isArray(data.categories)) setCmsCategories(data.categories);
    });
    return () => {
      active = false;
    };
  }, []);

  const categories = cmsCategories.length > 0 ? cmsCategories : INITIAL_BLOG_CATEGORIES;

  const featuredPost = useMemo(() => {
    if (posts.length === 0) return null;
    return posts.find((p) => p.isFeatured) || posts[0];
  }, [posts]);

  const popularPosts = useMemo(() => {
    const flagged = posts.filter((p) => p.isPopular);
    if (flagged.length > 0) return flagged.slice(0, 4);
    return posts.slice(0, 4);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const catSlug = post.category?.slug;
      const matchesCat = selectedCategory === 'all' || catSlug === selectedCategory;
      if (!matchesCat) return false;
      if (!query) return true;
      const haystack = `${post.title || ''} ${post.excerpt || ''} ${post.category?.title || ''}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [posts, selectedCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const firstPage = Math.max(1, Math.min(safePage - 1, totalPages - 2));
  const start = (safePage - 1) * POSTS_PER_PAGE;
  const pagePosts = filteredPosts.slice(start, start + POSTS_PER_PAGE);

  const handleCategorySelect = (slug) => {
    setSelectedCategory(slug);
    resetPage();
  };

  return (
    <>
      {/* Editorial Magazine Header */}
      <section className="relative isolate overflow-hidden border-b border-[#E6DACB] bg-[#201914] py-10 text-[#FAF7F2] lg:py-14">
        <AmbientFloralLayer variant="hero" />
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-10">
          <motion.div variants={fadeUp} initial={false} animate="visible" className="mx-auto max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.26em] text-[#D9B982]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              The Bridal Beauty Journal
            </span>
            <h1 className="mt-5 font-serif text-4xl font-medium tracking-tight text-[#FAF7F2] sm:text-5xl lg:text-6xl">
              Bridal Makeup Guides for Agra Weddings
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#E6DACB] sm:text-base">
              Bridal makeup insights, pre-bridal skincare preparation, HD vs. airbrush guidance,
              and seasonal Indian wedding inspiration from our Agra studio.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Featured Article Hero (when published articles exist) */}
      {featuredPost && (
        <section className="border-b border-[#E6DACB] bg-[#FAF7F2] pt-8 pb-6 lg:pt-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="grid overflow-hidden border border-[#E6DACB] bg-[#F5EFE6] md:grid-cols-2">
              <Link
                to={`/blog/${featuredPost.slug}/`}
                className="editorial-photo-wrap relative block self-center overflow-hidden bg-[#E6DACB]"
              >
                <div className="aspect-[4/5] w-full">
                  <img
                    src={resolveArticleImage(featuredPost.mainImage, 1200)}
                    alt={featuredPost.mainImage?.alt || featuredPost.title}
                    width={featuredPost.mainImage?.asset?.metadata?.dimensions?.width || 1000}
                    height={featuredPost.mainImage?.asset?.metadata?.dimensions?.height || 1250}
                    fetchPriority="high"
                    loading="eager"
                    className="h-full w-full object-cover object-[50%_25%]"
                  />
                </div>
                <span className="absolute top-4 left-4 bg-[#211914] px-4 py-2 text-[10px] uppercase tracking-[.2em] text-white">Featured Story</span>
              </Link>

              <div className="self-center p-6 lg:p-10">
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#8A6938]">
                  {featuredPost.category?.title}
                </div>

                <h2 className="mt-4 font-serif text-3xl leading-[1.12] font-medium text-[#2A1E17] sm:text-4xl lg:text-5xl">
                  <Link
                    to={`/blog/${featuredPost.slug}/`}
                    className="transition-colors hover:text-[#8A6938]"
                  >
                    {featuredPost.title}
                  </Link>
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-[#4E4842] sm:text-base">
                  {featuredPost.excerpt}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-5 border-y border-[#E6DACB] py-4 text-xs text-[#4E4842]">
                  {featuredPost.author?.name && (
                    <span className="font-medium text-[#2A1E17]">By {featuredPost.author.name}</span>
                  )}
                  {featuredPost.publishedAt && (
                    <time dateTime={featuredPost.publishedAt} className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#8A6938]" aria-hidden="true" />
                      {formatEditorialDate(featuredPost.publishedAt)}
                    </time>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#8A6938]" aria-hidden="true" />
                    {featuredPost.readingTime ?? calculateReadingTime(featuredPost.body, featuredPost.excerpt)} min read
                  </span>
                </div>

                <div className="mt-8">
                  <Link
                    to={`/blog/${featuredPost.slug}/`}
                    className="inline-flex min-h-12 items-center gap-2.5 bg-[#2A1E17] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF7F2] transition-colors hover:bg-[#8A6938]"
                  >
                    Read Full Story
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Search & Category Filter Bar */}
      <section className="border-b border-[#E6DACB] bg-[#FAF7F2] py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter articles by category"
            >
              <button
                type="button"
                onClick={() => handleCategorySelect('all')}
                aria-pressed={selectedCategory === 'all'}
                className={`min-h-11 rounded-full px-3 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-[#2A1E17] text-[#FAF7F2]'
                    : 'border border-[#E6DACB] bg-[#FAF7F2] text-[#3D2B22] hover:border-[#2A1E17]'
                }`}
              >
                All Topics
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleCategorySelect(cat.slug)}
                  aria-pressed={selectedCategory === cat.slug}
                  className={`min-h-11 rounded-full px-3 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                    selectedCategory === cat.slug
                      ? 'bg-[#2A1E17] text-[#FAF7F2]'
                      : 'border border-[#E6DACB] bg-[#FAF7F2] text-[#3D2B22] hover:border-[#2A1E17]'
                  }`}
                >
                  {cat.title}
                </button>
              ))}
            </div>

            <search className="w-full xl:w-72 xl:shrink-0">
              <form onSubmit={(e) => e.preventDefault()} className="relative">
                <label htmlFor="blog-search" className="visually-hidden">
                  Search bridal and beauty articles
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#787068]"
                  aria-hidden="true"
                />
                <input
                  id="blog-search"
                  type="search"
                  placeholder="Search guides, tips, skincare..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    resetPage();
                  }}
                  className="min-h-11 w-full border border-[#C8B49E] bg-[#FAF7F2] py-2.5 pr-4 pl-10 text-sm text-[#161412] placeholder:text-[#787068]"
                />
              </form>
            </search>
          </div>
        </div>
      </section>

      {/* Latest Articles + Popular Sidebar */}
      <section className="bg-[#FAF7F2] pt-8 pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          {posts.length === 0 ? (
            <div className="mx-auto max-w-3xl border border-[#E6DACB] bg-[#F3ECE1]/55 p-10 text-center sm:p-14">
              <BookOpen className="mx-auto h-8 w-8 text-[#8A6938]" aria-hidden="true" />
              <h2 className="mt-5 font-serif text-3xl font-medium text-[#2A1E17]">
                Editorial Stories Coming Soon
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#4E4842] sm:text-base">
                Our curated bridal beauty, skincare, and Agra wedding guides are currently in
                editorial review in our studio and will appear here as soon as they are published.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link
                  to="/portfolio/"
                  className="inline-flex min-h-11 items-center gap-2 border border-[#2A1E17] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#2A1E17] hover:bg-[#2A1E17] hover:text-[#FAF7F2]"
                >
                  Explore Bridal Portfolio
                </Link>
                <Link
                  to="/contact/"
                  className="inline-flex min-h-11 items-center gap-2 bg-[#2A1E17] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#8A6938]"
                >
                  Book a Studio Consultation
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-12">
              <div id="latest-articles" tabIndex={-1} className="scroll-mt-28 outline-none">
                <div className="flex items-baseline justify-between border-b border-[#E6DACB] pb-4">
                  <h2 className="font-serif text-3xl font-medium text-[#2A1E17]">
                    Latest Articles
                  </h2>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#787068]">
                    {filteredPosts.length} {filteredPosts.length === 1 ? 'Article' : 'Articles'}
                  </p>
                </div>

                {pagePosts.length === 0 ? (
                  <div className="mt-8 border border-[#E6DACB] bg-[#F3ECE1]/50 p-8 text-center">
                    <p className="font-serif text-2xl text-[#2A1E17]">
                      No articles match your filter
                    </p>
                    <p className="mt-2 text-sm text-[#4E4842]">
                      Try clearing your search term or switching back to All Topics.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('all');
                        setSearchQuery('');
                        resetPage();
                      }}
                      className="mt-5 border border-[#2A1E17] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#2A1E17] hover:bg-[#2A1E17] hover:text-[#FAF7F2]"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {pagePosts.map((post) => (
                      <article
                        key={post._id || post.slug}
                        className="flex flex-col justify-between border border-[#E6DACB] bg-white transition-colors hover:border-[#B08D57]"
                      >
                        <div>
                          <Link
                            to={`/blog/${post.slug}/`}
                            className="editorial-photo-wrap block aspect-[4/5] overflow-hidden bg-[#F3ECE1]"
                          >
                            <img
                              src={resolveArticleImage(post.mainImage, 800)}
                              alt={post.mainImage?.alt || post.title}
                              width={post.mainImage?.asset?.metadata?.dimensions?.width || 800}
                              height={post.mainImage?.asset?.metadata?.dimensions?.height || 600}
                              loading="lazy"
                              className="h-full w-full object-cover object-[50%_25%]"
                            />
                          </Link>

                          <div className="p-6">
                            <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.18em] text-[#8A6938]">
                              <span>{post.category?.title || 'Editorial'}</span>
                              <span>{post.readingTime ?? calculateReadingTime(post.body, post.excerpt)} min read</span>
                            </div>

                            <h3 className="mt-3 font-serif text-[1.7rem] leading-tight font-medium text-[#2A1E17]">
                              <Link
                                to={`/blog/${post.slug}/`}
                                className="transition-colors hover:text-[#8A6938]"
                              >
                                {post.title}
                              </Link>
                            </h3>

                            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#4E4842]">
                              {post.excerpt}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-[#E6DACB]/70 px-6 py-4 text-xs text-[#4E4842]">
                          <span>
                            {post.publishedAt ? formatEditorialDate(post.publishedAt) : 'Editorial'}
                          </span>
                          <Link
                            to={`/blog/${post.slug}/`}
                            className="inline-flex items-center gap-1.5 font-medium uppercase tracking-[0.16em] text-[#2A1E17] hover:text-[#8A6938]"
                          >
                            Read
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav
                    aria-label="Blog pagination"
                    className="mt-8 flex flex-wrap items-center justify-between gap-1 border-t border-[#E6DACB] pt-5"
                  >
                    <PageLink
                      aria-label="Previous page"
                      disabled={safePage === 1}
                      to={pageUrl(safePage - 1)}
                      className="inline-flex min-h-11 items-center gap-1 px-1 py-2 text-xs uppercase tracking-[0.16em] text-[#2A1E17] disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      Prev
                    </PageLink>

                    <div className="flex gap-1">
                    {Array.from({ length: Math.min(3, totalPages) }).map((_, idx) => {
                      const pageNum = idx + firstPage;
                      return (
                        <PageLink
                          key={pageNum}
                          to={pageUrl(pageNum)}
                          aria-current={safePage === pageNum ? 'page' : undefined}
                          className={`inline-flex items-center justify-center min-h-11 min-w-11 px-3 py-2 text-xs font-medium ${
                            safePage === pageNum
                              ? 'bg-[#2A1E17] text-[#FAF7F2]'
                              : 'border border-[#E6DACB] text-[#2A1E17] hover:border-[#2A1E17]'
                          }`}
                        >
                          {pageNum}
                        </PageLink>
                      );
                    })}
                    </div>

                    <PageLink
                      aria-label="Next page"
                      disabled={safePage === totalPages}
                      to={pageUrl(safePage + 1)}
                      className="inline-flex min-h-11 items-center gap-1 px-1 py-2 text-xs uppercase tracking-[0.16em] text-[#2A1E17] disabled:opacity-40"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </PageLink>
                  </nav>
                )}
              </div>

              {/* Popular & Appointment Sidebar */}
              <aside className="grid gap-6 lg:grid-cols-[2fr_1fr]">
                <div className="border border-[#E6DACB] bg-[#F3ECE1]/65 p-7">
                  <h2 className="font-serif text-2xl font-medium text-[#2A1E17]">
                    Popular Guides
                  </h2>
                  <div aria-hidden="true" className="mt-3 h-px w-12 bg-[#B08D57]" />

                  <ul className="mt-6 grid gap-5 sm:grid-cols-2">
                    {popularPosts.map((post, i) => (
                      <li
                        key={post._id || post.slug}
                        className="border-b border-[#E6DACB]/80 pb-4"
                      >
                        <Link
                          to={`/blog/${post.slug}/`}
                          className="group flex items-start gap-3.5"
                        >
                          <span className="font-serif text-2xl text-[#B08D57]">0{i + 1}</span>
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A6938]">
                              {post.category?.title || 'Editorial'}
                            </p>
                            <p className="mt-1 font-serif text-lg leading-snug font-medium text-[#2A1E17] transition-colors group-hover:text-[#8A6938]">
                              {post.title}
                            </p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border border-[#B08D57]/40 bg-[#2A1E17] p-7 text-[#FAF7F2]">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#D9B982]">
                    Agra Bridal Studio
                  </p>
                  <h2 className="mt-2 font-serif text-2xl font-medium">
                    Reserve Your Wedding Dates
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#E6DACB]">
                    {business.promoBanner}. Connect directly with Richa Chhabra to discuss HD,
                    airbrush, or bridal packages.
                  </p>
                  <div className="mt-6 flex flex-col gap-3">
                    <Link
                      to="/contact/"
                      className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#B08D57] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#161412] hover:bg-[#D9B982]"
                    >
                      Book Consultation
                    </Link>
                    <a
                      href={business.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center justify-center gap-2 border border-[#FAF7F2]/30 px-5 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F2] hover:border-[#D9B982] hover:text-[#D9B982]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      WhatsApp Studio
                    </a>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>

      {/* Editorial CTA Band */}
      <section className="border-t border-[#E6DACB] bg-[#F3ECE1] py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-10">
          <SectionHeading
            eyebrow="Bridal & Occasion Studio"
            title="Experience Bespoke Bridal Makeup in Agra"
            subtitle="Explore our curated bridal portfolio and transparent studio pricing before your wedding consultation."
          />
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/portfolio/"
              className="inline-flex min-h-12 items-center gap-2 bg-[#2A1E17] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#FAF7F2] hover:bg-[#8A6938]"
            >
              View Portfolio
            </Link>
            <Link
              to="/prices/"
              className="inline-flex min-h-12 items-center gap-2 border border-[#2A1E17] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#2A1E17] hover:bg-[#2A1E17] hover:text-[#FAF7F2]"
            >
              View Studio Prices
            </Link>
          </div>
        </div>
      </section>

      <ServiceLinks />
    </>
  );
}
