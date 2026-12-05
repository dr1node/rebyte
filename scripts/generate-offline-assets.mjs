import { readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const staticRoot = path.join(projectRoot, '.next', 'static');
const blogRoot = path.join(projectRoot, 'content', 'blog');
const iconsRoot = path.join(projectRoot, 'public', 'icons');
const outputPath = path.join(projectRoot, 'public', 'offline-assets.json');
const supportedExtensions = new Set(['.css', '.js', '.mjs', '.wasm', '.woff', '.woff2']);

async function collectAssets(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async (entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectAssets(entryPath);
    return supportedExtensions.has(path.extname(entry.name)) ? [entryPath] : [];
  }));
  return files.flat();
}

const files = await collectAssets(staticRoot);
if (!files.length) {
  throw new Error('No Next.js static assets were found to prepare for offline use.');
}

const nextAssets = files
  .map((file) => path.relative(staticRoot, file).split(path.sep).map(encodeURIComponent).join('/'))
  .sort()
  .map((file) => `/_next/static/${file}`);
const iconEntries = await readdir(iconsRoot, { withFileTypes: true });
const icons = iconEntries
  .filter((entry) => entry.isFile() && path.extname(entry.name) === '.svg')
  .map((entry) => `/icons/${encodeURIComponent(entry.name)}`)
  .sort();
const assets = [...nextAssets, ...icons];

const routes = ['/blog', '/id/blog'];
for (const locale of ['en', 'id']) {
  const localeDirectory = path.join(blogRoot, locale);
  const entries = await readdir(localeDirectory, { withFileTypes: true });
  const prefix = locale === 'en' ? '/blog' : '/id/blog';
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.mdx')) continue;
    const slug = entry.name.slice(0, -'.mdx'.length);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new Error(`Invalid blog filename for offline route: ${entry.name}`);
    }
    routes.push(`${prefix}/${slug}`);
  }
}

await writeFile(outputPath, `${JSON.stringify({ assets, routes }, null, 2)}\n`, 'utf8');
console.log(`Generated offline manifest with ${assets.length} assets and ${routes.length} blog routes.`);
