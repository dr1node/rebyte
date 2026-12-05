import { buildBlogFeed } from '../../lib/blogFeed';

export const dynamic = 'force-static';

export async function GET() {
  const feed = await buildBlogFeed('en');
  return new Response(feed, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
