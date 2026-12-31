export const BUSINESS = {
  brandName: 'Richa Makeovers',
  legalName: 'Richamakeovers',
  artistName: 'Richa Chhabra',
  city: 'Agra',
  state: 'Uttar Pradesh',
  country: 'India',
  address: '138 Sikandra-Bodla Road, near Kargil Hospital, Dushyant Nagar, Sikandra, Agra 282007',
  phoneDisplay: '+91 8218754368',
  phoneHref: 'tel:+918218754368',
  whatsappNumber: '919927200552',
  whatsappDisplay: '+91 99272 00552',
  whatsappUrl:
    'https://wa.me/919927200552?text=Hello%20Richa%20Makeovers%2C%20I%20would%20like%20to%20inquire%20about%20a%20makeup%20appointment.',
  email: 'rsdchhabra1@gmail.com',
  emailHref: 'mailto:rsdchhabra1@gmail.com',
  hours: 'All days, 10 AM - 10 PM',
  promoBanner: 'Book Your Appointment Now and get 5% off',
  mapEmbedHome:
    'https://maps.google.com/maps?q=Richamakeovers%20Makeup%20Studio%20in%20Agra&t=m&z=14&output=embed&iwloc=near',
  mapEmbedContact:
    'https://maps.google.com/maps?q=richamakeovers%20agra&t=m&z=16&output=embed&iwloc=near',
  social: {
    instagram: 'https://www.instagram.com/richa_makeovers_',
    facebook: 'https://www.facebook.com/richamakeover',
    youtube: 'https://youtube.com/@richamakeovers2281',
  },
  listings: {
    wedmegood: 'https://www.wedmegood.com/profile/Richa-Makeover-493110',
    weddingbazaar: 'https://www.weddingbazaar.com/bridal-makeup-artists/agra/richa-makeover',
  },
  logo: {
    src: '/wp-content/uploads/2025/12/cropped-cropped-cropped-send-removebg-preview-90x90.webp',
    highRes: '/wp-content/uploads/2025/12/cropped-cropped-send-removebg-preview.webp',
    alt: 'Richa Makeovers bridal studio logo',
  },
};

// Shown beside prices. Counts read from each listing on 30 December 2026; update all
// the figures and the month together. Text only: Google does not allow a business to
// mark up reviews of itself.
export const REVIEW_PROOF = {
  checked: 'December 2026',
  sources: [
    { name: 'WedMeGood', rating: '4.9', count: 131, url: BUSINESS.listings.wedmegood },
    { name: 'Google', rating: '4.7', count: 108, url: 'https://www.google.com/search?kgmid=/g/11h3g3rjhb' },
  ],
};

// Add a new service page here and it appears in the menu and the footer.
export const SERVICE_LINKS = [
  { label: 'Bridal Makeup', to: '/bridal-makeup-agra/', priceId: 'bridal-studio' },
  { label: 'Engagement Makeup', to: '/engagement-makeup-agra/', priceId: 'engagement-studio' },
  { label: 'Haldi & Sangeet Makeup', to: '/haldi-sangeet-makeup-agra/', priceId: 'engagement-studio' },
  { label: 'Party Makeup', to: '/party-makeup-agra/', priceId: 'party-guest' },
];

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Services', children: SERVICE_LINKS },
  { label: 'Portfolio', to: '/portfolio/' },
  { label: 'About', to: '/about/' },
  { label: 'Prices', to: '/prices/' },
  { label: 'Blog', to: '/blog/' },
  { label: 'Contact', to: '/contact/' },
];

export const INITIAL_BLOG_CATEGORIES = [
  { title: 'Bridal Makeup', slug: 'bridal-makeup' },
  { title: 'Skincare', slug: 'skincare' },
  { title: 'Wedding Preparation', slug: 'wedding-preparation' },
  { title: 'Makeup Tips', slug: 'makeup-tips' },
  { title: 'Wedding Trends', slug: 'wedding-trends' },
  { title: 'Makeup Education', slug: 'makeup-education' },
];

export const SERVICES = [
  {
    id: 'bridal',
    title: 'Bridal Makeup',
    subtitle: 'Traditional, Contemporary & Customized Bridal Looks',
    startingPrice: 'Starting From ₹18,000/- (Studio)',
    icon: '/wp-content/uploads/2020/05/Cosmetics-free-img.png',
    description:
      'Your wedding day deserves a calm, personalized luxury experience. As a dedicated bridal makeup artist in Agra, Richa crafts traditional and contemporary bridal transformations tailored to your skin type, attire, and personal vision—built to stay radiant from rituals through reception.',
  },
  {
    id: 'engagement',
    title: 'Engagement Makeup',
    subtitle: 'Engagement, Cocktail, Haldi & Sangeet',
    startingPrice: 'Starting from ₹11,000/- (Studio)',
    icon: '/wp-content/uploads/2020/05/Relax-free-img.png',
    description:
      'Step into your pre-wedding celebrations looking effortless and luminous. Whether it is an intimate ring ceremony, Haldi, Sangeet, or evening cocktail, our Agra studio designs soft-glam and editorial looks that accentuate your features in person and on camera.',
  },
  {
    id: 'party',
    title: 'Party Makeup',
    subtitle: 'Party & Wedding Guest Makeup',
    startingPrice: 'Starting from ₹4,000/-',
    icon: '/wp-content/uploads/2020/05/Hot-stones-free-img.png',
    description:
      'For wedding guests, family members, and evening celebrations across Agra, our party makeup services blend current beauty trends with your outfit and comfort so you look polished, camera-ready, and confident all evening.',
  },
  {
    id: 'hd',
    title: 'H.D. Makeup',
    subtitle: 'High-Definition Camera-Ready Finish',
    startingPrice: 'Available in Bridal & Occasion Packages',
    icon: '/wp-content/uploads/2020/05/Cosmetics-free-img.png',
    description:
      'Light-diffusing, skin-true HD makeup formulated to appear seamless under natural daylight and studio flash photography, with careful shade matching and skin prep for all skin types.',
  },
  {
    id: 'airbrush',
    title: 'Air-Brush Makeup',
    subtitle: 'Weightless Long-Wear Coverage',
    startingPrice: 'Available on Request — Custom Quote',
    icon: '/wp-content/uploads/2020/05/Relax-free-img.png',
    description:
      'Fine, breathable airbrush application engineered for long-lasting, smudge-resistant wear throughout extended wedding ceremonies and humid celebrations.',
  },
  {
    id: 'hair',
    title: 'Hair Styling',
    subtitle: 'Bridal Buns, Floral Adornments & Waves',
    startingPrice: 'Available on Request — Custom Quote',
    icon: '/wp-content/uploads/2020/05/Hot-stones-free-img.png',
    description:
      'Structured bridal chignons, fresh-flower floral buns, sculpted waves, and dupatta or veil pinning tailored to complement your jewellery, matha patti, and outfit.',
  },
];

export const PRICING_PACKAGES = [
  {
    id: 'bridal-studio',
    category: 'Signature Wedding',
    name: 'Bridal Makeup',
    price: '₹18,000/-',
    priceNote: 'Starting From · Studio',
    summary:
      'Personalized bridal transformation in Agra featuring customized shade matching, skin-friendly high-end products, and HD finish.',
    verifiedFacts: [
      'Starting from ₹18,000/- at the Agra studio',
      'Customized to your skin type, face structure, and bridal outfit',
      'High-end, skin-friendly products for long-lasting wear',
      'Available in HD and Airbrush variants (inquire for exact quote)',
    ],
    featured: true,
  },
  {
    id: 'engagement-studio',
    category: 'Pre-Wedding & Sangeet',
    name: 'Engagement / Cocktail / Haldi / Sangeet',
    price: '₹11,000/-',
    priceNote: 'Starting From · Studio',
    summary:
      'Radiant, refined looks crafted for engagement ceremonies, Haldi, Sangeet, and evening cocktail events.',
    verifiedFacts: [
      'Starting from ₹11,000/- at the Agra studio',
      'Subtle daytime glow or bold evening glam options',
      'Tailored to ceremony lighting and outfit palette',
      'Eligible for 5% off when you book now',
    ],
    featured: false,
  },
  {
    id: 'party-guest',
    category: 'Celebrations & Family',
    name: 'Party / Guest Makeup',
    price: '₹4,000/-',
    priceNote: 'Starting From',
    summary:
      'Polished, contemporary makeup for wedding guests, bridesmaids, and festive occasions.',
    verifiedFacts: [
      'Starting from ₹4,000/-',
      'Trend-aware styling matched to your ensemble',
      'Long-wear finish suited for multi-hour events',
      'Studio appointments available all days, 10 AM – 10 PM',
    ],
    featured: false,
  },
];

export const startingPrice = id =>
  PRICING_PACKAGES.find(pkg => pkg.id === id).price.replace('/-', '');

export const CONSULTATION_SERVICES = [
  {
    name: 'H.D. Makeup',
    note: 'Available across bridal, engagement, and party bookings. Final pricing depends on occasion and venue.',
  },
  {
    name: 'Air-Brush Makeup',
    note: 'Offered as an upgrade or standalone bridal finish. Contact our Agra studio for current package rates.',
  },
  {
    name: 'Hair Styling',
    note: 'Custom bridal updos, floral setting, and sculpted curls available with makeup bookings or by consultation.',
  },
];

export const WHY_CHOOSE = [
  {
    title: 'Personalized Skin-First Prep',
    detail:
      'Every appointment starts with listening to your preferences and assessing your skin type, tone, and facial structure so the base feels light and breathable.',
  },
  {
    title: 'High-End, Skin-Friendly Products',
    detail:
      'Richa Makeovers uses authentic, high-performance makeup formulations selected for longevity in Indian wedding climates without caking or flash-back.',
  },
  {
    title: 'Real-Life & Camera Perfection',
    detail:
      'Whether soft, natural elegance or statement bridal glam, every look is balanced to look luminous both in person and under professional photography.',
  },
  {
    title: 'Trusted by Agra Brides',
    detail:
      'Consistently praised in verified 5-star client reviews for warmth, calm coaching on wedding mornings, punctuality, and attention to detail.',
  },
];

export const TESTIMONIALS = [
  {
    id: 'sonia',
    name: 'Sonia',
    date: '5 Jul 2025',
    rating: 5,
    source: 'Client Review',
    headline: "Agra's Beauty Gem",
    quote:
      'I had the most magical experience at Richa Makeovers in Agra! From the moment I walked in, the team made me feel like royalty. Richa is not only incredibly talented, but she also has the sweetest and most professional nature. She listened patiently to all my preferences and transformed me into an absolute diva. Her makeup was flawless — natural, glowing, and long-lasting. The detailing was perfect, and the products she used were of premium quality.',
    screenshot: '/wp-content/uploads/2025/12/PHOTO-2025-12-28-15-53-59-e1766922480103.webp',
  },
  {
    id: 'ishani',
    name: 'Ishani Chaudhary',
    date: '22 Mar 2025',
    rating: 5,
    source: 'Client Review',
    tags: ['Quality of Work', 'Professionalism', 'Natural Makeup'],
    quote:
      'It was my good luck to choose Richa as my makeup artist for my big day. She is just amazing. I was looking like a princess just because of her.',
    screenshot: '/wp-content/uploads/2025/12/PHOTO-2025-12-28-15-55-08.webp',
  },
  {
    id: 'kalpana',
    name: 'Kalpana Sharma',
    date: '24 Nov 2024',
    rating: 5,
    source: 'Client Review',
    tags: ['Value for Money', 'Quality of Work', 'Natural Makeup'],
    quote:
      'You’re incredibly talented! The makeup looks amazing. I love your work – you have a great eye for detail. You’re a magician with makeup – the transformation is stunning! You’re an integral part of making this wedding day perfect – thank you!',
    screenshot: '/wp-content/uploads/2025/12/PHOTO-2025-12-28-15-52-46.webp',
  },
  {
    id: 'poonam',
    name: 'Poonam Mishra',
    date: '17 Nov 2024',
    rating: 5,
    source: 'Client Review',
    tags: ['Value for Money', 'Professionalism', 'Natural Makeup'],
    quote:
      'You are truly an incredible artist and individual. Not only did you make me feel the most gorgeous I have ever felt, you kept me calm and really coached me for the whole day. I am beyond honored and am so blessed to have you in my life. Thank you so much Richa for your lovely makeup. Highly recommended!',
    screenshot: '/wp-content/uploads/2025/12/PHOTO-2025-12-28-17-14-03.webp',
  },
  {
    id: 'prinee',
    name: 'Prinee Rajput',
    date: '17 Sep 2024',
    rating: 5,
    source: 'Client Review',
    tags: ['Quality of Work', 'Professionalism', 'Glam Makeup'],
    quote:
      'Just wanted to say thank you for my wedding makeup. I was very happy with the makeup and it lasted throughout the day, which was great. Thank you so much Richa!',
    screenshot: '/wp-content/uploads/2025/12/PHOTO-2025-12-28-15-54-48.webp',
  },
  {
    id: 'laurish',
    name: 'Laurish Laurish',
    date: 'Google Review',
    rating: 5,
    source: 'Google Review',
    quote:
      'The makeup artist was incredibly professional, skilled, and really listened to what I wanted. They chose shades that matched my skin tone perfectly and created a flawless, natural look that still felt glamorous. The products used were of high quality, and my makeup lasted all day without any touch-ups!',
    screenshot: '/wp-content/uploads/2025/12/52f6e6db-cb4d-4c50-b32c-c538dff509bd.webp',
  },
  {
    id: 'khushi',
    name: 'Khushi Jain',
    date: 'Google Review',
    rating: 5,
    source: 'Google Review',
    quote:
      'My personal experience was the best with Richamakeovers! Truly loved how the final look came out to be. Definitely recommendable to friends and family!',
    screenshot: '/wp-content/uploads/2025/12/PHOTO-2025-12-28-17-18-08.webp',
  },
];

export const FORM_SERVICES = [
  'Bridal Makeup',
  'Hair Styling',
  'H.D. Makeup',
  'Party Makeup',
  'Engagement Makeup',
  'Haldi & Sangeet Makeup',
  'Air-Brush Makeup',
];
