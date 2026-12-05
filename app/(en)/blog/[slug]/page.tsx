import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BlogArticle from '../../../../components/blog/BlogArticle';
import BlogStructuredData from '../../../../components/blog/BlogStructuredData';
import { getBlogPost, getBlogPosts } from '../../../../lib/blog';
import { getBlogSeoMetadata } from '../../../../lib/blogSeo';

export const dynamicParams = false;

type Props = { params: { slug: string } };

export async function generateStaticParams() {
  const posts = await getBlogPosts('en');
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getBlogPost('en', params.slug);
  if (!post) notFound();
  return getBlogSeoMetadata(post);
}

export default async function EnglishBlogArticlePage({ params }: Props) {
  const post = await getBlogPost('en', params.slug);
  if (!post) notFound();
  return (
    <>
      <BlogStructuredData post={post} />
      <BlogArticle post={post} locale="en" />
    </>
  );
}
