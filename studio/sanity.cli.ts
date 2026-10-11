import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'kzaaolu7',
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // Deploys to https://artbylaury.sanity.studio (free hosting).
  studioHost: 'artbylaury',
  deployment: {
    appId: 'eq3zn5wqa224tqdrwtsl3208',
  },
});
