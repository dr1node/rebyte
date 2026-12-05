import { notFound } from 'next/navigation';
import BlogIndex from '../../../components/blog/BlogIndex';
import { getBlogPosts, toBlogPostSummary } from '../../../lib/blog';

export default async function LocalizedBlogPage({ params }: { params: { locale: string } }) {
  if (params.locale !== 'id') notFound();
  const posts = await getBlogPosts('id');
  return <BlogIndex posts={posts.map(toBlogPostSummary)} locale="id" />;
}
