import { readFile, writeFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';

// The custom domain is used by GitHub Pages. Preview builds can override it.
const site = process.env.SITE_URL ?? 'https://deoreltgames.ru';
const base = process.env.BASE_PATH ?? '/';
const baseUrl = new URL(base.replace(/\/?$/, '/'), site);
const sitemapUrl = new URL('sitemap.xml', baseUrl);

const searchFiles = {
  name: 'search-files',
  hooks: {
    'astro:build:done': async ({ dir, pages }) => {
      const urls = [];
      for (const { pathname } of pages) {
        const path = pathname.replace(/^\/|\/$/g, '');
        if (path === '404' || path === '404.html') continue;
        const html = await readFile(new URL(`${path ? `${path}/` : ''}index.html`, dir), 'utf8');
        if (/name="robots" content="noindex"/.test(html)) continue;
        const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
        if (canonical) urls.push(canonical);
      }
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`;
      await Promise.all([
        writeFile(new URL('sitemap.xml', dir), sitemap),
        writeFile(new URL('robots.txt', dir), `User-agent: *\nAllow: /\nSitemap: ${sitemapUrl.href}\n`),
      ]);
    },
  },
};

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [searchFiles],
  vite: { envPrefix: ['PUBLIC_', 'PREVIEW_DRAFTS', 'METRIKA_MOCK', 'YANDEX_WEBMASTER_VERIFICATION'] },
});
