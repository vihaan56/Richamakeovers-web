import { BUSINESS, TESTIMONIALS } from '../data/siteData.js';

// Values saved before they were checked against the review screenshots and the
// Google Business Profile. An edit made in the studio dashboard always wins.
const OLD_ADDRESS = '138-Dushyant Nagar, Near Kargil Hospital, Agra';
const OLD_QUOTES = {
  sonia: 'I had the most magical experience at Richa Makeovers in Agra! From the moment I walked in, the team made me feel like royalty. Richa listened patiently to all my preferences — her makeup was flawless, natural, glowing, and long-lasting, and the products she used were of premium quality.',
  kalpana: 'You are incredibly talented! The makeup looks amazing. You have a great eye for detail and are an integral part of making this wedding day perfect — thank you!',
  poonam: 'You are truly an incredible artist and individual. Not only did you make me feel the most gorgeous I have ever felt, you kept me calm and coached me for the whole day. Highly recommended!',
  laurish: 'The makeup artist was incredibly professional, skilled, and really listened to what I wanted. They chose shades that matched my skin tone perfectly and created a flawless, natural look that lasted all day without any touch-ups.',
};

export function publicTestimonials(reviews) {
  return reviews.filter(review => review.isPublished !== false).map(review => {
    if (!OLD_QUOTES[review.id] || review.quote !== OLD_QUOTES[review.id]) return review;
    return { ...review, quote: TESTIMONIALS.find(item => item.id === review.id).quote };
  });
}

export function publicSettings(settings) {
  const result = { ...settings };
  if (Array.isArray(result.testimonials)) result.testimonials = publicTestimonials(result.testimonials);
  if (result.business?.address === OLD_ADDRESS) {
    result.business = { ...result.business, address: BUSINESS.address };
  }
  return result;
}
