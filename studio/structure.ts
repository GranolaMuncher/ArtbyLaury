import type { StructureResolver } from 'sanity/structure';

const singleton = (S: Parameters<StructureResolver>[0], type: string, title: string) =>
  S.listItem().title(title).id(type).child(S.document().schemaType(type).documentId(type));

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Studio')
    .items([
      S.documentTypeListItem('collection').title('Collections'),
      S.divider(),
      S.listItem()
        .title('Available originals')
        .child(S.documentList().title('Available originals').filter('_type == "artwork" && status == "available"')),
      S.listItem()
        .title('Sold')
        .child(S.documentList().title('Sold').filter('_type == "artwork" && status == "sold"')),
      S.listItem()
        .title('With prints')
        .child(S.documentList().title('With prints').filter('_type == "artwork" && hasPrints == true')),
      S.documentTypeListItem('artwork').title('All artworks'),
      S.divider(),
      S.documentTypeListItem('exhibition').title('Exhibition CV'),
      singleton(S, 'artistProfile', 'Artist profile'),
      singleton(S, 'siteSettings', 'Site settings'),
    ]);
