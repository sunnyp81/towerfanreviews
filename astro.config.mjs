import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Outbound links in article markdown open in a new tab (site rule), without adding a dependency.
function externalLinks() {
  const walk = (node) => {
    if (node.type === 'element' && node.tagName === 'a') {
      const href = String(node.properties?.href ?? '');
      if (/^https?:\/\//.test(href) && !href.startsWith('https://towerfanreviews.uk')) {
        node.properties.target = '_blank';
        node.properties.rel = ['noopener', 'noreferrer'];
      }
    }
    (node.children ?? []).forEach(walk);
  };
  return (tree) => walk(tree);
}

export default defineConfig({
  site: 'https://towerfanreviews.uk',
  trailingSlash: 'always',
  // /thank-you/ is noindex, so it must not be advertised in the sitemap.
  markdown: {
    rehypePlugins: [externalLinks],
  },
  integrations: [sitemap({ filter: (page) => !page.includes('/thank-you/') })],
  vite: {
    plugins: [tailwindcss()],
  },
});
