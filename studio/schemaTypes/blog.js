import { defineType } from 'sanity';
import { GalleryHorizontalIcon } from '@sanity/icons';

export default defineType({
  name: 'blog',
  title: 'Blog Post',
  type: 'document',
  icon: GalleryHorizontalIcon,
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'meta', title: 'Publishing & Placement' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Article Title',
      type: 'string',
      group: 'content',
      validation: (Rule) => Rule.required().min(2).max(90),
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      group: 'content',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'body',
      title: 'Main Content',
      type: 'text',
      group: 'content',
      rows: 5,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'image',
      title: 'Featured Image',
      type: 'image',
      group: 'content',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
          description: 'Describe the bridal or beauty look for accessibility and SEO.',
          validation: (Rule) => Rule.required(),
        }),
      ],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      group: 'meta',
      options: {
        list: [
          { title: 'Bridal', value: 'Bridal' },
          { title: 'Engagement & Reception', value: 'Engagement & Reception' },
          { title: 'Party & Glam', value: 'Party & Glam' },
        ],
        layout: 'radio',
      },
      initialValue: 'Bridal',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      group: 'meta',
      description: 'Lower numbers appear first.',
      initialValue: 10,
    }),
    defineField({
      name: 'isPublished',
      title: 'Published on Website',
      type: 'boolean',
      group: 'meta',
      initialValue: true,
      description: 'Uncheck to hide this post from the public blog page.',
    }),
  ],
  orderings: [
    {
      title: 'Display Order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      category: 'category',
      media: 'image',
    },
    prepare({ title, category, media }) {
      return {
        title,
        subtitle: category,
        media,
      };
    },
  },
});