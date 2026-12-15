import { defineField, defineType } from 'sanity';

export default defineType({
  name: 'seoFields',
  title: 'SEO & Social Metadata',
  type: 'object',
  fields: [
    defineField({
      name: 'seoTitle',
      title: 'SEO Title',
      type: 'string',
      description: 'Recommended 50–65 characters. Falls back to the article title if left blank.',
      validation: (Rule) => Rule.max(85),
    }),
    defineField({
      name: 'seoDescription',
      title: 'Meta Description',
      type: 'text',
      rows: 3,
      description: 'Recommended 120–160 characters summarizing the article for Google search.',
      validation: (Rule) => Rule.max(200),
    }),
    defineField({
      name: 'canonicalUrl',
      title: 'Custom Canonical URL (Optional)',
      type: 'url',
      description:
        'Leave blank to automatically use https://www.richamakeovers.com/blog/<slug>/. Only override for syndicated content.',
    }),
  ],
});
