import BlogIndex from '../../../components/blog/BlogIndex';
import { getBlogPosts, toBlogPostSummary } from '../../../lib/blog';

export default async function EnglishBlogPage() {
  const posts = await getBlogPosts('en');
  return <BlogIndex posts={posts.map(toBlogPostSummary)} locale="en" />;
}
