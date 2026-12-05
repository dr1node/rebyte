import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BlogArticle from '../../../../components/blog/BlogArticle';
import BlogStructuredData from '../../../../components/blog/BlogStructuredData';
import { getBlogPost, getBlogPosts } from '../../../../lib/blog';
import { getBlogSeoMetadata } from '../../../../lib/blogSeo';

export const dynamicParams = false;

type Props = {
  params: { locale: string; slug: string };
};

export async function generateStaticParams() {
  const posts = await getBlogPosts('id');
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (params.locale !== 'id') notFound();
  const post = await getBlogPost('id', params.slug);
  if (!post) notFound();
  return getBlogSeoMetadata(post);
}

export default async function LocalizedBlogArticlePage({ params }: Props) {
  if (params.locale !== 'id') notFound();
  const post = await getBlogPost('id', params.slug);
  if (!post) notFound();
  return (
    <>
      <BlogStructuredData post={post} />
      <BlogArticle post={post} locale="id" />
    </>
  );
}
