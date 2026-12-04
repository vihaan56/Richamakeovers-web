import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.resolve(__dirname, '../seeds/initial-content.ndjson');

const blk = (style, text, key, marks = []) => ({
  _type: 'block',
  _key: key,
  style,
  markDefs: [],
  children: [{ _type: 'span', _key: `${key}-s`, text, marks }],
});

const p = (text, key) => blk('normal', text, key);
const h2 = (text, key) => blk('h2', text, key);
const h3 = (text, key) => blk('h3', text, key);
const li = (text, key, listItem = 'bullet') => ({
  _type: 'block',
  _key: key,
  style: 'normal',
  listItem,
  level: 1,
  markDefs: [],
  children: [{ _type: 'span', _key: `${key}-s`, text, marks: [] }],
});
const note = (title, body, key) => ({
  _type: 'studioNote',
  _key: key,
  title,
  body,
});
const linkBlock = (prefix, linkText, pathVal, suffix, key) => ({
  _type: 'block',
  _key: key,
  style: 'normal',
  markDefs: [{ _type: 'internalLink', _key: `${key}-lnk`, path: pathVal }],
  children: [
    { _type: 'span', _key: `${key}-1`, text: prefix, marks: [] },
    { _type: 'span', _key: `${key}-2`, text: linkText, marks: [`${key}-lnk`] },
    { _type: 'span', _key: `${key}-3`, text: suffix, marks: [] },
  ],
});

const authorDoc = {
  _id: 'author-richa-chhabra',
  _type: 'author',
  name: 'Richa Chhabra',
  slug: { _type: 'slug', current: 'richa-chhabra' },
  role: 'Founder & Bridal Makeup Artist · Richa Makeovers, Agra',
  bio: 'Richa Chhabra is a professional bridal, HD, airbrush, and party makeup artist based in Agra, known for skin-true transformations tailored to each bride.',
  instagram: 'https://www.instagram.com/richa_makeovers_',
};

const categories = [
  {
    _id: 'cat-bridal-makeup',
    _type: 'category',
    title: 'Bridal Makeup',
    slug: { _type: 'slug', current: 'bridal-makeup' },
    description: 'Signature wedding day beauty, HD finishes, and traditional to modern bridal styling.',
    order: 1,
  },
  {
    _id: 'cat-skincare',
    _type: 'category',
    title: 'Skincare',
    slug: { _type: 'slug', current: 'skincare' },
    description: 'Pre-bridal skin prep, barrier care, and glowing complexion routines before big events.',
    order: 2,
  },
  {
    _id: 'cat-wedding-preparation',
    _type: 'category',
    title: 'Wedding Preparation',
    slug: { _type: 'slug', current: 'wedding-preparation' },
    description: 'Timelines, trial checklists, and practical planning guides for brides and families.',
    order: 3,
  },
  {
    _id: 'cat-makeup-tips',
    _type: 'category',
    title: 'Makeup Tips',
    slug: { _type: 'slug', current: 'makeup-tips' },
    description: 'Pro techniques for long-lasting wear, touch-up planning, and humidity-proof bases.',
    order: 4,
  },
  {
    _id: 'cat-wedding-trends',
    _type: 'category',
    title: 'Wedding Trends',
    slug: { _type: 'slug', current: 'wedding-trends' },
    description: 'Upcoming bridal aesthetics, color palettes, and modern Indian wedding inspirations.',
    order: 5,
  },
  {
    _id: 'cat-makeup-education',
    _type: 'category',
    title: 'Makeup Education',
    slug: { _type: 'slug', current: 'makeup-education' },
    description: 'Understanding formulas, undertones, skin types, and artist selection.',
    order: 6,
  },
];

const draftArticles = [
  {
    _id: 'drafts.article-best-bridal-makeup-looks-agra',
    _type: 'post',
    title: 'Best Bridal Makeup Looks for Brides in Agra',
    slug: { _type: 'slug', current: 'best-bridal-makeup-looks-for-brides-in-agra' },
    excerpt:
      'From heritage crimson lehengas to soft-glam winter receptions, discover bridal makeup looks tailored to Agra wedding venues, lighting, and seasonal weather.',
    mainImage: {
      _type: 'image',
      alt: 'Indian bride with luminous HD bridal makeup, kundan matha patti, and crimson embroidered lehenga in Agra',
      fallbackPath: '/wp-content/uploads/2025/12/DSC00361-copy-683x1024.jpg',
    },
    category: { _type: 'reference', _ref: 'cat-bridal-makeup' },
    author: { _type: 'reference', _ref: 'author-richa-chhabra' },
    isFeatured: true,
    isPopular: true,
    seo: {
      seoTitle: 'Best Bridal Makeup Looks for Brides in Agra | Richa Makeovers',
      seoDescription:
        'Explore timeless traditional, soft-glam, and reception bridal makeup looks designed for Agra weddings, outdoor mandaps, and heritage venues.',
    },
    body: [
      p(
        'Agra weddings carry a distinct sense of grandeur—from sun-drenched afternoon pheras in heritage courtyards to candlelit evening receptions. Choosing your bridal makeup look is about harmonizing your outfit, jewellery, skin undertone, and venue lighting so you look luminous in person and effortless on camera.',
        'a1-p1'
      ),
      h2('1. Classic Crimson & Champagne Radiance', 'a1-h1'),
      p(
        'When wearing a richly embroidered red, maroon, or vermilion lehenga, balance is everything. Instead of competing heavy eye colors, a softly diffused bronze-champagne shimmer lid paired with fluttery lashes keeps the eyes open and expressive, while a warm terracotta or rose-wood lip anchors the traditional kundan nath and matha patti.',
        'a1-p2'
      ),
      h3('Why It Photographs So Well', 'a1-h2'),
      p(
        'Warm gold and neutral-taupe eye tones reflect flash and mandap lighting softly without casting dark shadows under the brow bone, ensuring close-up veil portraits feel timeless years later.',
        'a1-p3'
      ),
      h2('2. Pastel & Rose-Gold Soft Bridal Glam', 'a1-h3'),
      p(
        'For brides choosing blush pink, ivory, champagne, or mint ensembles—especially for daytime ceremonies—a dewy skin-first HD base with mauve-rose shimmer and feathered brows brings fresh elegance without overpowering delicate embroidery.',
        'a1-p4'
      ),
      h2('3. Sculpted Reception & Cocktail Glamour', 'a1-h4'),
      p(
        'Evening receptions invite bolder dimension: smoked kohl liners, softly diffused silver or espresso shimmer, sculpted cheek warmth, and sleek hair styling or cascading waves.',
        'a1-p5'
      ),
      note(
        'Studio Guidance for Agra Weather',
        'Agra swings from crisp winter evenings to warm, humid wedding seasons. Always match your primer and setting technique to your ceremony time and whether your venue is open-air or air-conditioned.',
        'a1-n1'
      ),
      linkBlock(
        'Explore real transformations in our ',
        'Agra Bridal Portfolio',
        '/portfolio/',
        ' or ',
        'a1-l1'
      ),
      linkBlock(
        'Review our studio rates on the ',
        'Bridal Packages & Prices page',
        '/prices/',
        ' before booking your wedding dates.',
        'a1-l2'
      ),
    ],
  },
  {
    _id: 'drafts.article-hd-vs-airbrush-bridal-makeup',
    _type: 'post',
    title: 'HD vs Airbrush Bridal Makeup: Which Should You Choose?',
    slug: { _type: 'slug', current: 'hd-vs-airbrush-bridal-makeup' },
    excerpt:
      'Compare HD and Airbrush bridal makeup finishes, skin compatibility, longevity, and touch-up behavior so you can choose the right base for your wedding day.',
    mainImage: {
      _type: 'image',
      alt: 'Close-up of seamless HD bridal foundation and soft smokey eye makeup at Richa Makeovers',
      fallbackPath: '/wp-content/uploads/2025/12/DSC00387-copy-683x1024.jpg',
    },
    category: { _type: 'reference', _ref: 'cat-makeup-education' },
    author: { _type: 'reference', _ref: 'author-richa-chhabra' },
    isFeatured: false,
    isPopular: true,
    seo: {
      seoTitle: 'HD vs Airbrush Bridal Makeup: Complete Comparison | Richa Makeovers',
      seoDescription:
        'Understand the real difference between HD and Airbrush bridal makeup for dry, oily, or textured skin before your wedding in Agra.',
    },
    body: [
      p(
        'One of the first decisions brides face during a studio consultation is choosing between High-Definition (HD) makeup and Airbrush makeup. Both techniques photograph beautifully—but they behave differently depending on your skin type and wedding schedule.',
        'a2-p1'
      ),
      h2('What Is HD Bridal Makeup?', 'a2-h1'),
      p(
        'HD makeup uses finely milled, light-diffusing cream and liquid formulas applied by hand with brushes and damp sponges. Because the artist can layer coverage selectively, HD makeup adapts seamlessly to areas needing extra radiance or targeted concealing.',
        'a2-p2'
      ),
      li('Ideal for normal, dry, combination, or textured skin', 'a2-li1'),
      li('Allows effortless touch-ups and layering around smile lines or under-eyes', 'a2-li2'),
      li('Natural skin-like luminosity under 4K wedding cameras', 'a2-li3'),
      h2('What Is Airbrush Bridal Makeup?', 'a2-h2'),
      p(
        'Airbrush makeup sprays an ultra-fine mist of silicone- or water-based pigment through an airgun compressor, creating an even, thin film that sets to a transfer-resistant matte-satin finish.',
        'a2-p3'
      ),
      li('Best suited for oily or sweat-prone skin in warm, humid ceremonies', 'a2-li4'),
      li('Feels weightless with high resistance to smudging or tears', 'a2-li5'),
      li('Requires thoroughly hydrated, flake-free skin prep—dry patches can show if skipped', 'a2-li6'),
      h2('How to Decide During Consultation', 'a2-h3'),
      p(
        'Rather than picking based on trend names alone, share your skin behavior (oily T-zone, dryness around the nose, acne marks) and ceremony hours with your artist.',
        'a2-p4'
      ),
      linkBlock(
        'Have questions about which finish suits your skin? ',
        'Book a consultation with Richa Makeovers',
        '/contact/',
        ' or view starting studio rates on our ',
        'a2-l1'
      ),
      linkBlock('', 'Makeup Pricing page', '/prices/', '.', 'a2-l2'),
    ],
  },
  {
    _id: 'drafts.article-pre-bridal-skincare-routine',
    _type: 'post',
    title: 'Pre-Bridal Skincare Routine: A Complete Guide',
    slug: { _type: 'slug', current: 'pre-bridal-skincare-routine-complete-guide' },
    excerpt:
      'A calm, month-by-month pre-bridal skincare timeline focused on hydration, barrier repair, and sun protection—with zero last-minute irritation.',
    mainImage: {
      _type: 'image',
      alt: 'Radiant bride with hydrated glowing complexion and natural bridal makeup',
      fallbackPath: '/wp-content/uploads/2025/12/IMG_7090-2.jpg',
    },
    category: { _type: 'reference', _ref: 'cat-skincare' },
    author: { _type: 'reference', _ref: 'author-richa-chhabra' },
    isFeatured: false,
    isPopular: true,
    seo: {
      seoTitle: 'Pre-Bridal Skincare Routine: Complete Timeline | Richa Makeovers',
      seoDescription:
        'Follow a gentle 3-month pre-bridal skincare guide for smooth, hydrated, makeup-ready skin without last-minute breakouts.',
    },
    body: [
      p(
        'Flawless bridal makeup always starts beneath the foundation. When your skin barrier is calm, hydrated, and smooth, makeup blends effortlessly and stays luminous all night without clinging to dry patches.',
        'a3-p1'
      ),
      h2('3 Months Before the Wedding: Build Consistency', 'a3-h1'),
      li('Use a gentle, non-stripping cleanser morning and night', 'a3-li1'),
      li('Apply broad-spectrum SPF 50 every morning—even indoors or on cloudy Agra days', 'a3-li2'),
      li('Lock in hydration with a ceramide or hyaluronic acid moisturizer', 'a3-li3'),
      h2('4 to 6 Weeks Before: Targeted Care (No Harsh Experiments)', 'a3-h2'),
      p(
        'If you plan to consult a dermatologist for pigmentation or texture, start well ahead of wedding month. Avoid introducing unfamiliar active acids or harsh scrubs close to your pheras.',
        'a3-p2'
      ),
      h2('The Final 7 Days: Soothe, Hydrate & Rest', 'a3-h3'),
      li('Stop all new facials, chemical exfoliants, or waxing at least 5–7 days prior', 'a3-li4'),
      li('Focus on sheet masks, gentle moisturizing, water intake, and lip balm overnight', 'a3-li5'),
      li('Keep facial hair removal (threading/brow shaping) 4–5 days before the event', 'a3-li6'),
      note(
        'Morning-of-Wedding Skin Prep',
        'Arrive for your bridal appointment with clean, freshly washed skin and a light moisturizer—skip heavy oils or silicone primers so your makeup artist can prep for your exact base.',
        'a3-n1'
      ),
      linkBlock(
        'Planning your wedding schedule? Read more ',
        'About Richa Chhabra’s skin-first philosophy',
        '/about/',
        ' or reserve your bridal slot via our ',
        'a3-l1'
      ),
      linkBlock('', 'Contact page', '/contact/', '.', 'a3-l2'),
    ],
  },
  {
    _id: 'drafts.article-bridal-makeup-checklist',
    _type: 'post',
    title: 'Bridal Makeup Checklist Before Your Wedding',
    slug: { _type: 'slug', current: 'bridal-makeup-checklist-before-your-wedding' },
    excerpt:
      'Everything a bride should pack, confirm, and prepare before sitting in the makeup chair—from lehenga draping pins to your touch-up pouch.',
    mainImage: {
      _type: 'image',
      alt: 'Bride preparing in bridal suite with red embroidered lehenga and traditional jewelry',
      fallbackPath: '/wp-content/uploads/2025/12/IMG_7098.jpg',
    },
    category: { _type: 'reference', _ref: 'cat-wedding-preparation' },
    author: { _type: 'reference', _ref: 'author-richa-chhabra' },
    isFeatured: false,
    isPopular: false,
    seo: {
      seoTitle: 'Bridal Makeup Checklist Before Your Wedding | Richa Makeovers',
      seoDescription:
        'A practical bridal makeup preparation checklist covering outfit prep, jewelry readiness, hair flowers, and essential wedding-day touch-up items.',
    },
    body: [
      p(
        'Wedding mornings move quickly. Having your outfit, jewelry, hair accessories, and touch-up essentials organized the night before keeps your getting-ready session peaceful and unhurried.',
        'a4-p1'
      ),
      h2('One Week Before Your Wedding', 'a4-h1'),
      li('Confirm your exact arrival time, ceremony muhurat, and studio vs. venue plan', 'a4-li1'),
      li('Share clear daylight photos of your bridal lehenga, blouse neckline, and jewelry set', 'a4-li2'),
      li('Order fresh flowers (baby’s breath, roses, or mogra gajra) if planned for your bridal bun', 'a4-li3'),
      h2('What to Wear to Your Makeup Session', 'a4-h2'),
      p(
        'Always wear a front-open button-down shirt or zip-front robe so you never have to pull clothing over finished hair and makeup.',
        'a4-p2'
      ),
      h2('Your Bridal Touch-Up Pouch', 'a4-h3'),
      li('Blotting papers (to absorb shine without disturbing foundation)', 'a4-li4'),
      li('Your lipstick shade or a moisturizing balm for long rituals', 'a4-li5'),
      li('Extra bobby pins, safety pins, and soft tissues', 'a4-li6'),
      linkBlock(
        'Ready to lock in your wedding calendar? Visit our ',
        'Appointment Booking page',
        '/contact/',
        ' or view ',
        'a4-l1'
      ),
      linkBlock('', 'Bridal & Engagement Pricing', '/prices/', '.', 'a4-l2'),
    ],
  },
  {
    _id: 'drafts.article-choose-best-bridal-makeup-artist-agra',
    _type: 'post',
    title: 'How to Choose the Best Bridal Makeup Artist in Agra',
    slug: { _type: 'slug', current: 'how-to-choose-best-bridal-makeup-artist-agra' },
    excerpt:
      'Learn what actually matters when comparing bridal makeup artists in Agra: real unedited client photos, skin-tone versatility, hygiene, and calm communication.',
    mainImage: {
      _type: 'image',
      alt: 'Indian bride in royal velvet lehenga styled by Richa Makeovers in Agra',
      fallbackPath: '/wp-content/uploads/2025/12/IMG_8043.jpg',
    },
    category: { _type: 'reference', _ref: 'cat-wedding-preparation' },
    author: { _type: 'reference', _ref: 'author-richa-chhabra' },
    isFeatured: false,
    isPopular: false,
    seo: {
      seoTitle: 'How to Choose the Best Bridal Makeup Artist in Agra | Richa Makeovers',
      seoDescription:
        'A practical guide for Agra brides on evaluating portfolios, before-and-after results, hygiene standards, and transparent bridal packages.',
    },
    body: [
      p(
        'Searching for a bridal makeup artist in Agra brings dozens of portfolios to your feed. Looking beyond heavy photo filters helps you choose an artist whose work holds up in real daylight, under stage spotlights, and across long wedding ceremonies.',
        'a5-p1'
      ),
      h2('1. Inspect Unretouched Texture & Before-and-After Work', 'a5-h1'),
      p(
        'Look closely at real client galleries—especially close-ups around the eyes, forehead, and jawline. Skin should still look like healthy, luminous skin rather than a flat, chalky mask.',
        'a5-p2'
      ),
      h2('2. Check Shade Matching Across Skin Tones', 'a5-h2'),
      p(
        'Every bride has a unique undertone—warm golden, olive, neutral, or cool. A skilled artist matches your face to your neck and chest so flash photography never leaves a mismatched cast.',
        'a5-p3'
      ),
      h2('3. Prioritize Listening & Hygiene', 'a5-h3'),
      li('Ask how brushes, sponges, and mascaras are sanitized between brides', 'a5-li1'),
      li('Ensure your comfort level—subtle vs. bold glam—is genuinely respected', 'a5-li2'),
      li('Clarify studio vs. venue logistics, timings, and starting rates upfront', 'a5-li3'),
      linkBlock(
        'Inspect our unfiltered ',
        'Before & After Bridal Portfolio',
        '/portfolio/',
        ' and learn more ',
        'a5-l1'
      ),
      linkBlock('', 'About Richa Chhabra', '/about/', '.', 'a5-l2'),
    ],
  },
  {
    _id: 'drafts.article-make-bridal-makeup-last-all-day',
    _type: 'post',
    title: 'How to Make Your Bridal Makeup Last All Day',
    slug: { _type: 'slug', current: 'how-to-make-bridal-makeup-last-all-day' },
    excerpt:
      'Discover the layering, skin-prep, and setting techniques that keep Indian bridal makeup fresh from Jaimala through morning Vidaai.',
    mainImage: {
      _type: 'image',
      alt: 'Long-lasting crimson bridal makeup look holding luminous finish throughout wedding festivities',
      fallbackPath: '/wp-content/uploads/2025/12/IMG_4241.jpg',
    },
    category: { _type: 'reference', _ref: 'cat-makeup-tips' },
    author: { _type: 'reference', _ref: 'author-richa-chhabra' },
    isFeatured: false,
    isPopular: false,
    seo: {
      seoTitle: 'How to Make Your Bridal Makeup Last All Day | Richa Makeovers',
      seoDescription:
        'Pro bridal makeup longevity tips: thin cream-to-powder layering, tear-resistant lash placement, and smart blotting without caking.',
    },
    body: [
      p(
        'An Indian wedding spans hours of dancing, bright halogens, emotional hugs, and early-morning pheras. Long-lasting makeup is rarely about piling on more product—it is about smart, lightweight layering.',
        'a6-p1'
      ),
      h2('1. Thin Layers Beat Heavy Coverage', 'a6-h1'),
      p(
        'Applying foundation in sheer, well-pressed layers allows it to bond with prepped skin rather than sitting on top where expression lines can crease.',
        'a6-p2'
      ),
      h2('2. Cream + Powder Synergy', 'a6-h2'),
      p(
        'Setting cream blush and contour delicately with finely milled translucent powder and tonal blush locks color in place for 12+ hours while preserving natural dimension.',
        'a6-p3'
      ),
      h2('3. Smart Blotting During Ceremonies', 'a6-h3'),
      li('Press blotting paper gently instead of rubbing with a handkerchief', 'a6-li1'),
      li('Avoid touching your cheeks or chin during family photos', 'a6-li2'),
      li('Keep waterproof mascara and tear-safe inner-corner setting around the eyes', 'a6-li3'),
      linkBlock(
        'Looking for long-wear HD or Airbrush bridal bookings in Agra? ',
        'Contact Richa Makeovers',
        '/contact/',
        ' to reserve your ceremony dates.',
        'a6-l1'
      ),
    ],
  },
  {
    _id: 'drafts.article-trending-indian-bridal-looks-2027',
    _type: 'post',
    title: 'Trending Indian Bridal Makeup Looks for 2027',
    slug: { _type: 'slug', current: 'trending-indian-bridal-makeup-looks-2027' },
    excerpt:
      'From satin-skin minimalism and rose-taupe eyes to sculpted velvet-matte lips, preview the refined Indian bridal beauty trends shaping 2027.',
    mainImage: {
      _type: 'image',
      alt: 'Modern bridal look in deep emerald and crimson attire with soft shimmer lids',
      fallbackPath: '/wp-content/uploads/2025/12/IMG_4122.jpg',
    },
    category: { _type: 'reference', _ref: 'cat-wedding-trends' },
    author: { _type: 'reference', _ref: 'author-richa-chhabra' },
    isFeatured: false,
    isPopular: false,
    seo: {
      seoTitle: 'Trending Indian Bridal Makeup Looks for 2027 | Richa Makeovers',
      seoDescription:
        'Explore 2027 Indian bridal makeup trends: breathable satin skin, monochromatic mauve-rose palettes, micro-glitter accents, and effortless hair.',
    },
    body: [
      p(
        'Modern brides are moving decisively away from heavy, over-contoured templates toward refined individuality—looks that celebrate real skin texture, expressive eyes, and effortless movement.',
        'a7-p1'
      ),
      h2('1. Satin-Skin Editorial Radiance', 'a7-h1'),
      p(
        'Neither ultra-matte nor overly dewy, the 2027 bridal complexion mimics lit-from-within satin skin—focused on strategic brightness under the eyes and natural warmth on the cheeks.',
        'a7-p2'
      ),
      h2('2. Soft Mauve, Espresso & Micro-Champagne Eyes', 'a7-h2'),
      p(
        'Chunky glitter is giving way to sheer, light-catching micro-shimmers layered over soft espresso or dusty mauve shading, paired with wispy, natural-looking lashes.',
        'a7-p3'
      ),
      h2('3. Undone Romantic Buns & Statement Veils', 'a7-h3'),
      p(
        'Alongside sleek traditional gajra buns, face-framing tendrils and softly textured low chignons let sheer embroidered dupattas drape gracefully.',
        'a7-p4'
      ),
      linkBlock(
        'See how we tailor modern trends to real brides in our ',
        'Portfolio Gallery',
        '/portfolio/',
        ' or inquire via ',
        'a7-l1'
      ),
      linkBlock('', 'our Contact page', '/contact/', '.', 'a7-l2'),
    ],
  },
  {
    _id: 'drafts.article-choose-right-foundation-skin-type',
    _type: 'post',
    title: 'How to Choose the Right Foundation for Your Skin Type',
    slug: { _type: 'slug', current: 'how-to-choose-right-foundation-skin-type' },
    excerpt:
      'A practical guide to matching foundation finish and undertone for dry, oily, combination, and sensitive Indian skin.',
    mainImage: {
      _type: 'image',
      alt: 'Smooth, tone-matched bridal complexion and engagement makeup portrait',
      fallbackPath: '/wp-content/uploads/2025/12/IMG_4246.jpg',
    },
    category: { _type: 'reference', _ref: 'cat-makeup-education' },
    author: { _type: 'reference', _ref: 'author-richa-chhabra' },
    isFeatured: false,
    isPopular: false,
    seo: {
      seoTitle: 'How to Choose the Right Foundation for Your Skin Type | Richa Makeovers',
      seoDescription:
        'Learn how dry, oily, and combination skin types react to different foundation formulas and how to find your true Indian undertone.',
    },
    body: [
      p(
        'Foundation is never one-formula-fits-all. Even the highest-priced luxury bottle can oxidize, separate, or accentuate texture if its finish works against your skin’s natural oil and hydration balance.',
        'a8-p1'
      ),
      h2('Matching Formula to Your Skin Type', 'a8-h1'),
      h3('Dry or Dehydrated Skin', 'a8-h2'),
      p(
        'Look for hydrating serum or satin-finish foundations enriched with humectants, and avoid heavy baking with loose powder across the cheeks.',
        'a8-p2'
      ),
      h3('Oily & Humid-Climate Skin', 'a8-h3'),
      p(
        'Opt for oil-free, soft-matte, long-wear foundations paired with targeted mattifying prep in the T-zone so shine stays balanced for hours.',
        'a8-p3'
      ),
      h3('Combination Skin', 'a8-h4'),
      p(
        'Zone-prep is key: hydrate dry outer cheeks first, use a gripping or pore-blurring primer strictly on the center of the face, and choose a buildable natural-satin foundation.',
        'a8-p4'
      ),
      h2('Finding Your Undertone (Warm, Olive, Neutral, Cool)', 'a8-h5'),
      p(
        'Always swatch three shades along your jawline—not the back of your hand—and observe them in natural daylight after 10 minutes to check for oxidation.',
        'a8-p5'
      ),
      linkBlock(
        'Book a personalized session at ',
        'Richa Makeovers Agra',
        '/contact/',
        ' or explore our ',
        'a8-l1'
      ),
      linkBlock('', 'Makeup Services & Pricing', '/prices/', '.', 'a8-l2'),
    ],
  },
];

const allDocs = [authorDoc, ...categories, ...draftArticles];
const ndjson = allDocs.map((doc) => JSON.stringify(doc)).join('\n') + '\n';

await fs.mkdir(path.dirname(outPath), { recursive: true });
await fs.writeFile(outPath, ndjson, 'utf-8');
console.log(`Generated ${allDocs.length} Sanity seed docs (1 author, ${categories.length} categories, ${draftArticles.length} drafts) -> ${outPath}`);
