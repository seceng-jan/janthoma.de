// @ts-check
import { defineConfig } from 'astro/config';

// The public address. Set SITE_URL (GitHub: repository variable) to publish elsewhere;
// every host except the final domain gets "noindex".
const site = process.env.SITE_URL || 'https://janthoma.de';

export default defineConfig({
  site,
  trailingSlash: 'ignore',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  build: { format: 'directory' },
});
