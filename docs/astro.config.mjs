import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import mermaid from 'astro-mermaid';

export default defineConfig({
  integrations: [
    mermaid(),
    starlight({
      title: 'Weather Starter Docs',
      sidebar: [
        {
          label: 'Overview',
          items: [{ label: 'Introduction', slug: '' }],
        },
        {
          label: 'Guides',
          items: [
            { label: 'Architecture', slug: 'guides/architecture' },
            { label: 'Development', slug: 'guides/development' },
          ],
        },
        {
          label: 'Reference',
          items: [
            { label: 'HTTP API', slug: 'reference/http-api' },
            { label: 'Weather data', slug: 'reference/weather-data' },
          ],
        },
      ],
    }),
  ],
});
