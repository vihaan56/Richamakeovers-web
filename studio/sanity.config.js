import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './schemaTypes';
import { studioStructure } from './structure';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || 'YOUR_SANITY_PROJECT_ID';
const dataset = process.env.SANITY_STUDIO_DATASET || 'production';

export default defineConfig({
  name: 'richa-makeovers-editorial',
  title: 'Richa Makeovers · Editorial Studio',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: studioStructure,
    }),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
  },
});
