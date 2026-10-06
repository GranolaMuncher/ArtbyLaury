import type { StructureResolver } from 'sanity/structure';

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Studio')
    .items([
      S.listItem()
        .title('Available originals')
        .child(S.documentList().title('Available originals').filter('_type == "artwork" && category == "original" && !isSold')),
      S.listItem()
        .title('Prints')
        .child(S.documentList().title('Prints').filter('_type == "artwork" && category == "print"')),
      S.listItem()
        .title('Sold / Archive')
        .child(S.documentList().title('Sold').filter('_type == "artwork" && isSold == true')),
      S.documentTypeListItem('artwork').title('All artworks'),
      S.divider(),
      S.documentTypeListItem('exhibition').title('Exhibition CV'),
      S.listItem()
        .title('Site settings')
        .id('siteSettings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
    ]);
