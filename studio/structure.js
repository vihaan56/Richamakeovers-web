import { DocumentTextIcon, EditIcon, CheckmarkCircleIcon, TagIcon, UserIcon, GalleryHorizontalIcon } from '@sanity/icons';

export const studioStructure = (S) =>
  S.list()
    .title('Richa Makeovers Editorial')
    .items([
      S.listItem()
        .title('Draft Articles')
        .icon(EditIcon)
        .child(
          S.documentList()
            .title('Unpublished Drafts')
            .filter('_type == "post" && _id in path("drafts.**")')
            .defaultOrdering([{ field: '_updatedAt', direction: 'desc' }])
        ),
      S.listItem()
        .title('Published Articles')
        .icon(CheckmarkCircleIcon)
        .child(
          S.documentList()
            .title('Live on Website & Sitemap')
            .filter('_type == "post" && !(_id in path("drafts.**"))')
            .defaultOrdering([{ field: 'publishedAt', direction: 'desc' }])
        ),
      S.listItem()
        .title('All Articles')
        .icon(DocumentTextIcon)
        .child(S.documentTypeList('post').title('All Articles')),
      S.divider(),
      S.listItem()
        .title('Blog Categories')
        .icon(TagIcon)
        .child(S.documentTypeList('category').title('Blog Categories')),
      S.listItem()
        .title('Authors')
        .icon(UserIcon)
        .child(S.documentTypeList('author').title('Authors')),
      S.divider(),
      S.listItem()
        .title('Portfolio Images')
        .icon(GalleryHorizontalIcon)
        .child(
          S.documentTypeList('portfolio')
            .title('Portfolio Images')
            .defaultOrdering([{ field: 'order', direction: 'asc' }])
        ),
    ]);
