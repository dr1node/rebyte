import { buildBlogFeed } from '../../../lib/blogFeed';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return [{ locale: 'id' }];
}

export async function GET(_request: Request, { params }: { params: { locale: string } }) {
  if (params.locale !== 'id') {
    return new Response('Not found', { status: 404 });
  }

  const feed = await buildBlogFeed('id');
  return new Response(feed, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
