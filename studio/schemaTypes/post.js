import { defineArrayMember, defineField, defineType } from 'sanity';

export default defineType({
  name: 'post',
  title: 'Blog Article',
  type: 'document',
  groups: [
    { name: 'content', title: 'Article Content', default: true },
    { name: 'meta', title: 'Publishing & Placement' },
    { name: 'seo', title: 'SEO Settings' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Article Title (H1)',
      type: 'string',
      group: 'content',
      validation: (Rule) => Rule.required().min(10).max(120),
    }),
    defineField({
      name: 'slug',
      title: 'Custom URL Slug',
      type: 'slug',
      group: 'content',
      description: 'Becomes https://www.richamakeovers.com/blog/<slug>/',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'excerpt',
      title: 'Short Introduction / Excerpt',
      type: 'text',
      rows: 3,
      group: 'content',
      description: 'Appears on the blog homepage cards and at the top of the article.',
      validation: (Rule) => Rule.required().min(40).max(320),
    }),
    defineField({
      name: 'mainImage',
      title: 'Featured Image',
      type: 'image',
      group: 'content',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Featured Image Alt Text',
          type: 'string',
          description: 'Describe the bridal or beauty look shown in this image.',
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: 'fallbackPath',
          title: 'Optional Local Asset Path (For Seeded Previews)',
          type: 'string',
          hidden: true,
        }),
      ],
      validation: (Rule) =>
        Rule.custom((value) => {
          if (!value) return 'Please upload a featured image before publishing.';
          if (!value.alt) return 'Featured image alt text is required for SEO.';
          return true;
        }),
    }),
    defineField({
      name: 'body',
      title: 'Main Content',
      type: 'blockContent',
      group: 'content',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'reference',
      to: [{ type: 'category' }],
      group: 'meta',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'reference',
      to: [{ type: 'author' }],
      group: 'meta',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Publication Date',
      type: 'datetime',
      group: 'meta',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'updatedAt',
      title: 'Last Updated Date',
      type: 'datetime',
      group: 'meta',
      description: 'Update this whenever you refresh an existing article.',
    }),
    defineField({
      name: 'isFeatured',
      title: 'Feature in Blog Hero',
      type: 'boolean',
      group: 'meta',
      initialValue: false,
    }),
    defineField({
      name: 'isPopular',
      title: 'Show in Popular Articles',
      type: 'boolean',
      group: 'meta',
      initialValue: false,
    }),
    defineField({
      name: 'relatedArticles',
      title: 'Related Articles (Up to 3)',
      type: 'array',
      group: 'meta',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'post' }] })],
      validation: (Rule) => Rule.max(3),
    }),
    defineField({
      name: 'seo',
      title: 'SEO Metadata',
      type: 'seoFields',
      group: 'seo',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      author: 'author.name',
      category: 'category.title',
      media: 'mainImage',
    },
    prepare({ title, author, category, media }) {
      return {
        title,
        subtitle: [category, author].filter(Boolean).join(' · '),
        media,
      };
    },
  },
});
