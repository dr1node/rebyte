import { getBlogPosts, type BlogLocale } from './blog';
import { getLocaleAlternates } from './localeRouting';

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function buildBlogFeed(locale: BlogLocale) {
  const posts = await getBlogPosts(locale);
  const isIndonesian = locale === 'id';
  const blogUrl = getLocaleAlternates('/blog', locale).canonical;
  const siteRoot = getLocaleAlternates('/', 'en').canonical;
  const feedUrl = `${siteRoot}${locale === 'id' ? '/id/feed.xml' : '/feed.xml'}`;
  const latestUpdate = posts.reduce(
    (latest, post) => Math.max(latest, new Date(post.updatedAt).getTime()),
    0,
  );
  const lastBuildDate = new Date(latestUpdate || Date.now()).toUTCString();
  const items = posts.map((post) => {
    const postUrl = getLocaleAlternates(`/blog/${post.slug}`, locale).canonical;
    return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(postUrl)}</link>
      <guid isPermaLink="true">${escapeXml(postUrl)}</guid>
      <description>${escapeXml(post.description)}</description>
      <category>${escapeXml(post.category)}</category>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    </item>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xml:lang="${locale}">
  <channel>
    <title>${isIndonesian ? 'Blog ReByte' : 'ReByte Blog'}</title>
    <link>${escapeXml(blogUrl)}</link>
    <description>${isIndonesian
      ? 'Panduan dan tutorial untuk menggunakan tool ReByte.'
      : 'Guides and tutorials for using ReByte tools.'}</description>
    <language>${locale}</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
}
