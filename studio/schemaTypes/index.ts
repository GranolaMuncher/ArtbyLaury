import { artwork } from './artwork';
import { collection, gallerySpace, walkthroughScene } from './collection';
import { exhibition } from './exhibition';
import { artistProfile } from './artistProfile';
import { siteSettings } from './siteSettings';

export const schemaTypes = [artwork, collection, gallerySpace, walkthroughScene, exhibition, artistProfile, siteSettings];

/** Single documents: hidden from "Create new", edited from the sidebar. */
export const SINGLETONS = ['siteSettings', 'artistProfile'];
