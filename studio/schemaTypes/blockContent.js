import { defineArrayMember, defineField, defineType } from 'sanity';

export default defineType({
  title: 'Article Body',
  name: 'blockContent',
  type: 'array',
  of: [
    defineArrayMember({
      title: 'Block',
      type: 'block',
      styles: [
        { title: 'Normal', value: 'normal' },
        { title: 'Heading 2 (TOC Section)', value: 'h2' },
        { title: 'Heading 3 (Sub-section)', value: 'h3' },
        { title: 'Editorial Quote', value: 'blockquote' },
      ],
      lists: [
        { title: 'Bullet List', value: 'bullet' },
        { title: 'Numbered List', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Strong', value: 'strong' },
          { title: 'Emphasis', value: 'em' },
        ],
        annotations: [
          {
            title: 'External Link',
            name: 'link',
            type: 'object',
            fields: [
              defineField({
                title: 'URL',
                name: 'href',
                type: 'url',
                validation: (Rule) =>
                  Rule.uri({ allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel'] }),
              }),
              defineField({
                title: 'Open in new tab',
                name: 'blank',
                type: 'boolean',
                initialValue: true,
              }),
            ],
          },
          {
            title: 'Internal Studio Page Link',
            name: 'internalLink',
            type: 'object',
            fields: [
              defineField({
                name: 'path',
                title: 'Target Page',
                type: 'string',
                options: {
                  list: [
                    { title: 'Homepage (/)', value: '/' },
                    { title: 'About Richa (/about/)', value: '/about/' },
                    { title: 'Bridal Portfolio (/portfolio/)', value: '/portfolio/' },
                    { title: 'Makeup Prices (/prices/)', value: '/prices/' },
                    { title: 'Book Appointment (/contact/)', value: '/contact/' },
                    { title: 'Blog Index (/blog/)', value: '/blog/' },
                  ],
                },
                validation: (Rule) => Rule.required(),
              }),
            ],
          },
        ],
      },
    }),
    defineArrayMember({
      type: 'image',
      title: 'Editorial Photo',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Descriptive Alt Text',
          type: 'string',
          description: 'Required for SEO and screen readers.',
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: 'caption',
          title: 'Caption (Optional)',
          type: 'string',
        }),
      ],
    }),
    defineArrayMember({
      type: 'object',
      name: 'studioNote',
      title: 'Studio Tip / Editorial Callout',
      fields: [
        defineField({
          name: 'title',
          title: 'Callout Heading',
          type: 'string',
          initialValue: "Artist's Note",
        }),
        defineField({
          name: 'body',
          title: 'Guidance Text',
          type: 'text',
          rows: 3,
          validation: (Rule) => Rule.required(),
        }),
      ],
      preview: {
        select: {
          title: 'title',
          subtitle: 'body',
        },
      },
    }),
  ],
});
