import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { readdirSync, readFileSync } from 'node:fs';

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

// Sitemap lastmod from each article's updatedDate (or publishDate), so changed pages are flagged to crawlers.
const lastmodBySlug = Object.fromEntries(
  readdirSync('./src/content/articles')
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const fm = readFileSync(`./src/content/articles/${f}`, 'utf8').split('---')[1] ?? '';
      const d = (fm.match(/^updatedDate:\s*(\S+)/m) ?? fm.match(/^publishDate:\s*(\S+)/m))?.[1];
      return [f.replace(/\.md$/, ''), d];
    })
    .filter(([, d]) => d),
);

export default defineConfig({
  site: 'https://towerfanreviews.uk',
  trailingSlash: 'always',
  // /thank-you/ is noindex, so it must not be advertised in the sitemap.
  markdown: {
    rehypePlugins: [externalLinks],
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/thank-you/'),
      serialize(item) {
        const slug = new URL(item.url).pathname.replace(/^\/|\/$/g, '');
        if (lastmodBySlug[slug]) item.lastmod = new Date(lastmodBySlug[slug]).toISOString();
        return item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
