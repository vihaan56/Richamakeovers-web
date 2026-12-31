import { archiveNumber } from '../lib/blogPagination.js';
import { resolveArticleImage } from '../lib/blogUtils';

import { BUSINESS } from '../data/siteData.js';
import { SITE_ORIGIN as SITE_URL, articleCanonical } from '../lib/publicUrls.js';
export { SITE_URL };
export const BRAND_NAME = 'Richa Makeovers';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/wp-content/uploads/2025/12/DSC00361-copy-1-scaled.webp`;
export const LOGO_URL = `${SITE_URL}/wp-content/uploads/2026/01/Untitled-design.webp`;

const RICHA_ID = `${SITE_URL}/about/#richa-chhabra`;
const RICHA_ENTITY = {
  '@type': 'Person',
  '@id': RICHA_ID,
  name: 'Richa Chhabra',
  jobTitle: 'Makeup Artist',
  description: 'Makeup artist in Agra since 2010.',
  url: `${SITE_URL}/about/`,
  image: `${SITE_URL}/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-03-at-16.04.20.webp`,
  worksFor: { '@id': `${SITE_URL}/#organization` },
  sameAs: [BUSINESS.social.instagram],
};

const BEAUTY_SALON_ENTITY = {
  '@type': 'BeautySalon',
  '@id': `${SITE_URL}/#organization`,
  name: 'Richa Makeovers',
  alternateName: 'Richamakeovers',
  url: `${SITE_URL}/`,
  logo: {
    '@type': 'ImageObject',
    '@id': `${SITE_URL}/#logo`,
    url: LOGO_URL,
    contentUrl: LOGO_URL,
    width: 1200,
    height: 675,
    caption: 'Richamakeovers',
  },
  image: DEFAULT_OG_IMAGE,
  description:
    'Richa Chhabra offers bridal, engagement and party makeup in Agra, including HD and airbrush options.',
  telephone: '+91-8218754368',
  email: 'rsdchhabra1@gmail.com',
  priceRange: '₹4,000 - ₹18,000+',
  founder: { '@id': RICHA_ID },
  address: {
    '@type': 'PostalAddress',
    streetAddress: '138, Sikandra-Bodla Road, near Kargil Hospital, Dushyant Nagar, Sikandra',
    addressLocality: 'Agra',
    addressRegion: 'Uttar Pradesh',
    postalCode: '282007',
    addressCountry: 'IN',
  },
  geo: { '@type': 'GeoCoordinates', latitude: 27.1985149, longitude: 77.95319 },
  hasMap: 'https://www.google.com/search?kgmid=/g/11h3g3rjhb',
  areaServed: {
    '@type': 'City',
    name: 'Agra',
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      opens: '10:00',
      closes: '22:00',
    },
  ],
  sameAs: [
    'https://www.google.com/search?kgmid=/g/11h3g3rjhb',
    'https://www.facebook.com/richamakeover',
    'https://www.instagram.com/richa_makeovers_',
    'https://youtube.com/@richamakeovers2281',
    ...Object.values(BUSINESS.listings),
  ],
};

const WEBSITE_ENTITY = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: 'Richa Makeovers',
  description: 'Professional Makeup Artist in Agra',
  publisher: {
    '@id': `${SITE_URL}/#organization`,
  },
  inLanguage: 'en-US',
};

const INDEX_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

const SERVICE_ENTITIES = [
  {
    '@type': 'Service',
    '@id': `${SITE_URL}/#service-bridal-makeup`,
    name: 'Bridal Makeup in Agra',
    url: `${SITE_URL}/bridal-makeup-agra/`,
    serviceType: 'Bridal Makeup',
    description:
      'Personalized traditional and contemporary bridal makeup in Agra tailored to skin type, attire, and ceremony lighting.',
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: { '@type': 'City', name: 'Agra' },
    offers: {
      '@type': 'Offer',
      priceSpecification: {
        '@type': 'PriceSpecification',
        priceCurrency: 'INR',
        minPrice: 18000,
      },
      url: `${SITE_URL}/prices/`,
    },
  },
  {
    '@type': 'Service',
    '@id': `${SITE_URL}/#service-engagement-makeup`,
    name: 'Engagement Makeup in Agra',
    url: `${SITE_URL}/engagement-makeup-agra/`,
    serviceType: 'Engagement Makeup',
    description: 'Engagement, ring ceremony and cocktail makeup at the Agra studio.',
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: { '@type': 'City', name: 'Agra' },
    offers: {
      '@type': 'Offer',
      priceSpecification: {
        '@type': 'PriceSpecification',
        priceCurrency: 'INR',
        minPrice: 11000,
      },
      url: `${SITE_URL}/prices/`,
    },
  },
  {
    '@type': 'Service',
    '@id': `${SITE_URL}/#service-haldi-sangeet-makeup`,
    name: 'Haldi and Sangeet Makeup in Agra',
    url: `${SITE_URL}/haldi-sangeet-makeup-agra/`,
    serviceType: 'Haldi and Sangeet Makeup',
    description: 'Makeup for haldi and sangeet functions at the Agra studio.',
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: { '@type': 'City', name: 'Agra' },
    offers: {
      '@type': 'Offer',
      priceSpecification: {
        '@type': 'PriceSpecification',
        priceCurrency: 'INR',
        minPrice: 11000,
      },
      url: `${SITE_URL}/prices/`,
    },
  },
  {
    '@type': 'Service',
    '@id': `${SITE_URL}/#service-party-makeup`,
    name: 'Party Makeup in Agra',
    url: `${SITE_URL}/party-makeup-agra/`,
    serviceType: 'Party Makeup',
    description:
      'Long-wearing, camera-ready party makeup services in Agra for wedding guests and evening events.',
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: { '@type': 'City', name: 'Agra' },
    offers: {
      '@type': 'Offer',
      priceSpecification: {
        '@type': 'PriceSpecification',
        priceCurrency: 'INR',
        minPrice: 4000,
      },
      url: `${SITE_URL}/prices/`,
    },
  },
  {
    '@type': 'Service',
    '@id': `${SITE_URL}/#service-hd-makeup`,
    name: 'H.D. Makeup in Agra',
    serviceType: 'HD Makeup',
    description:
      'Light-diffusing, skin-true high-definition makeup formulated for natural daylight and studio flash photography.',
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: { '@type': 'City', name: 'Agra' },
  },
  {
    '@type': 'Service',
    '@id': `${SITE_URL}/#service-airbrush-makeup`,
    name: 'Air-Brush Makeup in Agra',
    serviceType: 'Airbrush Makeup',
    description:
      'Weightless, breathable airbrush application engineered for long-lasting wear throughout extended wedding celebrations.',
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: { '@type': 'City', name: 'Agra' },
  },
];

export const PAGE_SEO = {
  '/': {
    title: 'Best Makeup Artist in Agra | Richa Makeovers',
    description:
      'Looking for the best makeup artist in Agra? Richa Chhabra has been a bridal makeup artist since 2010. Bridal from ₹18,000, party from ₹4,000. Check your date.',
    canonical: `${SITE_URL}/`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_URL}/wp-content/uploads/2025/12/DSC00361-copy-1-scaled.webp`,
    keywords:
      'richamakeovers, best makeup artist in agra, makeup artist agra, bridal makeup artist in agra, professional makeup artist',
    breadcrumbs: [{ name: 'Home', url: `${SITE_URL}/` }],
    pageType: 'WebPage',
    includeServices: true,
  },
  '/bridal-makeup-agra/': {
    title: 'Best Bridal Makeup Artist in Agra | Richa Makeovers',
    description:
      'Bridal makeup by Richa Chhabra, a makeup artist in Agra since 2010. From ₹18,000 at her Sikandra studio. See bridal looks, reviews and prices.',
    canonical: `${SITE_URL}/bridal-makeup-agra/`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_URL}/wp-content/uploads/2025/12/DSC00372-copy-683x1024.jpg`,
    keywords: 'bridal makeup artist in Agra, wedding makeup in Agra, bridal makeup studio',
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Bridal Makeup', url: `${SITE_URL}/bridal-makeup-agra/` },
    ],
    pageType: 'WebPage',
  },
  '/engagement-makeup-agra/': {
    title: 'Engagement Makeup Artist in Agra | Richa Makeovers',
    description:
      'Engagement and ring ceremony makeup in Agra from ₹11,000 at the Sikandra studio. See looks by Richa Chhabra, compare prices and check your date.',
    canonical: `${SITE_URL}/engagement-makeup-agra/`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_URL}/wp-content/uploads/2025/12/IMG_8048.webp`,
    keywords: 'engagement makeup artist in Agra, ring ceremony makeup Agra',
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Engagement Makeup', url: `${SITE_URL}/engagement-makeup-agra/` },
    ],
    pageType: 'WebPage',
  },
  '/haldi-sangeet-makeup-agra/': {
    title: 'Haldi & Sangeet Makeup in Agra | Richa Makeovers',
    description:
      'Haldi and sangeet makeup in Agra from ₹11,000 at the Sikandra studio. Plan a light haldi look and a sangeet look for dancing with Richa Chhabra.',
    canonical: `${SITE_URL}/haldi-sangeet-makeup-agra/`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_URL}/wp-content/uploads/2025/12/IMG_4249.jpg`,
    keywords: 'haldi makeup Agra, sangeet makeup artist in Agra',
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Haldi & Sangeet Makeup', url: `${SITE_URL}/haldi-sangeet-makeup-agra/` },
    ],
    pageType: 'WebPage',
  },
  '/party-makeup-agra/': {
    title: 'Party Makeup Artist in Agra from ₹4,000 | Richa Makeovers',
    description:
      'Party and wedding guest makeup in Agra from ₹4,000 per person. See party looks by Richa Chhabra, plan for a group and check your date.',
    canonical: `${SITE_URL}/party-makeup-agra/`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_URL}/wp-content/uploads/2025/12/IMG_4252.jpg`,
    keywords: 'party makeup artist in Agra, wedding guest makeup Agra',
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Party Makeup', url: `${SITE_URL}/party-makeup-agra/` },
    ],
    pageType: 'WebPage',
  },
  '/about/': {
    title: 'Richa Chhabra | Makeup Artist in Agra Since 2010',
    description:
      'Meet Richa Chhabra of Richa Makeovers, a makeup artist in Agra since 2010. See how she plans bridal, engagement and party looks at her Sikandra studio.',
    canonical: `${SITE_URL}/about/`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_URL}/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-03-at-16.04.20.webp`,
    keywords:
      'Richa Chhabra, about Richa Makeovers, bridal makeup artist in Agra, professional makeup artist Agra',
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'About', url: `${SITE_URL}/about/` },
    ],
    pageType: 'AboutPage',
  },
  '/portfolio/': {
    title: 'Bridal & Party Makeup Photos in Agra | Richa Makeovers',
    description:
      'See bridal, engagement, reception and party makeup photos by Richa Chhabra in Agra, with before and after looks. Pick a reference and check your date.',
    canonical: `${SITE_URL}/portfolio/`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_URL}/wp-content/uploads/2025/12/DSC00361-copy-scaled.jpg`,
    keywords:
      'bridal makeup portfolio Agra, Richa Makeovers gallery, Indian bridal makeup Agra, engagement makeup look',
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Portfolio', url: `${SITE_URL}/portfolio/` },
    ],
    pageType: 'CollectionPage',
  },
  '/prices/': {
    title: 'Bridal & Party Makeup Prices in Agra | Richa Makeovers',
    description:
      'Makeup prices in Agra at Richa Makeovers: bridal from ₹18,000, engagement, haldi and sangeet from ₹11,000, party from ₹4,000. Ask for a full quote.',
    canonical: `${SITE_URL}/prices/`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_URL}/wp-content/uploads/2025/12/DSC00372-copy-scaled.jpg`,
    keywords:
      'bridal makeup prices in Agra, makeup artist charges Agra, engagement makeup cost Agra, Richa Makeovers prices',
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Prices', url: `${SITE_URL}/prices/` },
    ],
    pageType: 'WebPage',
    includeServices: true,
  },
  '/blog/': {
    title: 'Bridal Beauty & Makeup Blog | Richa Makeovers Agra',
    description:
      'Read expert bridal makeup guides, pre-bridal skincare tips, HD vs airbrush advice, and wedding beauty trends from Richa Makeovers in Agra.',
    canonical: `${SITE_URL}/blog/`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    ogImage: `${SITE_URL}/wp-content/uploads/2025/12/DSC00361-copy-683x1024.jpg`,
    keywords:
      'bridal makeup blog Agra, Indian bridal beauty tips, pre-bridal skincare guide, HD vs airbrush makeup, Richa Makeovers blog',
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Blog', url: `${SITE_URL}/blog/` },
    ],
    pageType: 'CollectionPage',
  },
  '/contact/': {
    title: 'Makeup Artist in Sikandra, Agra | Richa Makeovers',
    description:
      'Visit Richa Makeovers on Sikandra-Bodla Road, near Kargil Hospital. Get directions, check your bridal or party makeup date, or call +91 8218754368.',
    canonical: `${SITE_URL}/contact/`,
    robots: INDEX_ROBOTS,
    ogType: 'website',
    ogImage: LOGO_URL,
    keywords:
      'makeup artist in Sikandra Agra, book makeup artist Agra, contact Richa Makeovers, Richa Makeovers studio Dushyant Nagar Agra',
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Contact', url: `${SITE_URL}/contact/` },
    ],
    pageType: 'ContactPage',
  },
};

export function normalizeRoute(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

export function getArticleSeo(article) {
  const canonical = articleCanonical(article);
  const rawImg = resolveArticleImage(article.mainImage, 1200);
  const ogImage = rawImg.startsWith('http') ? rawImg : `${SITE_URL}${rawImg}`;

  return {
    title: article.seo?.seoTitle || `${article.title} | Richa Makeovers`,
    description: article.seo?.seoDescription || article.excerpt || '',
    canonical,
    robots: INDEX_ROBOTS,
    ogType: 'article',
    ogImage,
    keywords: [
      article.category?.title,
      'Richa Makeovers',
      'bridal makeup Agra',
      'makeup guide',
    ]
      .filter(Boolean)
      .join(', '),
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt || article.publishedAt,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Blog', url: `${SITE_URL}/blog/` },
      { name: article.title, url: canonical },
    ],
    pageType: 'WebPage',
    article,
  };
}

export function getPageSeo(pathname, customPosts = null) {
  const key = normalizeRoute(pathname);
  const page = archiveNumber(key);
  if (page) {
    const blog = PAGE_SEO['/blog/'];
    return { ...blog, title: blog.title + ' – Page ' + page, canonical: SITE_URL + key };
  }
  if (PAGE_SEO[key]) return PAGE_SEO[key];

  if (key.startsWith('/admin/')) {
    return {
      title: 'Studio Admin | Richa Makeovers',
      description: 'Owner studio dashboard for Richa Makeovers.',
      canonical: `${SITE_URL}/admin/`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      keywords: 'Richa Makeovers studio',
      breadcrumbs: [{ name: 'Home', url: `${SITE_URL}/` }],
      pageType: 'WebPage',
    };
  }

  if (key.startsWith('/blog/') && key !== '/blog/') {
    const slug = key.replace(/^\/blog\/|\/$/g, '');
    const posts = customPosts || [];
    const found = posts.find((p) => p.slug === slug);
    if (found) {
      return getArticleSeo(found);
    }
    return {
      title: 'Article | Richa Makeovers Blog',
      description: 'Bridal beauty and makeup editorial articles by Richa Makeovers in Agra.',
      canonical: `${SITE_URL}${key}`,
      robots: 'noindex, nofollow',
      ogType: 'article',
      ogImage: DEFAULT_OG_IMAGE,
      keywords: 'Richa Makeovers blog, bridal makeup Agra',
      breadcrumbs: [
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Blog', url: `${SITE_URL}/blog/` },
      ],
      pageType: 'WebPage',
    };
  }

  return PAGE_SEO['/'];
}

export function buildStructuredData(pathname, customPosts = null) {
  const seo = getPageSeo(pathname, customPosts);
  const breadcrumbId = `${seo.canonical}#breadcrumb`;

  const breadcrumbList = {
    '@type': 'BreadcrumbList',
    '@id': breadcrumbId,
    itemListElement: seo.breadcrumbs.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: crumb.name,
      ...(idx < seo.breadcrumbs.length - 1 || seo.breadcrumbs.length === 1
        ? { item: crumb.url }
        : {}),
    })),
  };

  const webPage = {
    '@type': seo.pageType,
    '@id': seo.canonical,
    url: seo.canonical,
    name: seo.title,
    description: seo.description,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#organization` },
    breadcrumb: { '@id': breadcrumbId },
    inLanguage: 'en-US',
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: seo.ogImage,
      contentUrl: seo.ogImage,
    },
  };

  const graph = [webPage, breadcrumbList, WEBSITE_ENTITY, BEAUTY_SALON_ENTITY, RICHA_ENTITY];
  if (seo.canonical === `${SITE_URL}/about/`) webPage.mainEntity = { '@id': RICHA_ID };

  const service = SERVICE_ENTITIES.find(item => item.url === seo.canonical);
  if (service) {
    webPage.mainEntity = { '@id': service['@id'] };
    graph.push(service);
  } else if (seo.includeServices) {
    graph.push(...SERVICE_ENTITIES);
  }

  if (seo.article) {
    const a = seo.article;
    graph.push({
      '@type': 'BlogPosting',
      '@id': `${seo.canonical}#article`,
      mainEntityOfPage: { '@id': seo.canonical },
      headline: a.title,
      description: seo.description,
      image: [seo.ogImage],
      datePublished: a.publishedAt || undefined,
      dateModified: a.updatedAt || a.publishedAt || undefined,
      articleSection: a.category?.title || 'Bridal Makeup',
      author: {
        ...(!a.author?.name || a.author.name === RICHA_ENTITY.name
          ? { '@id': RICHA_ID } : {}),
        '@type': 'Person',
        name: a.author?.name || RICHA_ENTITY.name,
      },
      publisher: {
        '@id': `${SITE_URL}/#organization`,
      },
      inLanguage: 'en-US',
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function renderHeadTags(pathname, customPosts = null) {
  const key = normalizeRoute(pathname);
  const seo = getPageSeo(pathname, customPosts);
  const jsonLd = buildStructuredData(pathname, customPosts);
  const esc = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');


  const articleTimeTags = seo.article
    ? [
        seo.publishedAt
          ? `<meta property="article:published_time" content="${esc(seo.publishedAt)}" />`
          : '',
        seo.updatedAt
          ? `<meta property="article:modified_time" content="${esc(seo.updatedAt)}" />`
          : '',
      ].filter(Boolean)
    : [];

  return [
    `<title>${esc(seo.title)}</title>`,
    `<meta name="description" content="${esc(seo.description)}" />`,
    `<meta name="keywords" content="${esc(seo.keywords)}" />`,
    `<meta name="robots" content="${esc(seo.robots || INDEX_ROBOTS)}" />`,
    `<link rel="canonical" href="${esc(seo.canonical)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:type" content="${esc(seo.ogType)}" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    `<meta property="og:url" content="${esc(seo.canonical)}" />`,
    `<meta property="og:site_name" content="Richa Makeovers" />`,
    `<meta property="og:image" content="${esc(seo.ogImage)}" />`,
    ...articleTimeTags,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(seo.title)}" />`,
    `<meta name="twitter:description" content="${esc(seo.description)}" />`,
    `<meta name="twitter:image" content="${esc(seo.ogImage)}" />`,
    `<script id="structured-data" type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ');
}
