import type { Metadata } from 'next';
import { getBlogPost } from './blog';
import type { BlogPost } from './blog';
import { getLocaleAlternates } from './localeRouting';

export type BlogSeoAlternates = {
  canonical: string;
  languages?: {
    en: string;
    id: string;
    'x-default': string;
  };
};

export async function getBlogSeoAlternates(post: BlogPost): Promise<BlogSeoAlternates> {
  const canonical = getLocaleAlternates(`/blog/${post.slug}`, post.locale).canonical;
  if (!post.translationSlug) return { canonical };

  const translatedLocale = post.locale === 'en' ? 'id' : 'en';
  const translatedPost = await getBlogPost(translatedLocale, post.translationSlug);
  if (!translatedPost || translatedPost.translationSlug !== post.slug) {
    throw new Error(`Blog translation pair for "${post.slug}" is missing or not reciprocal.`);
  }

  const englishPost = post.locale === 'en' ? post : translatedPost;
  const indonesianPost = post.locale === 'id' ? post : translatedPost;
  const englishUrl = getLocaleAlternates(`/blog/${englishPost.slug}`, 'en').canonical;
  const indonesianUrl = getLocaleAlternates(`/blog/${indonesianPost.slug}`, 'id').canonical;

  return {
    canonical,
    languages: {
      en: englishUrl,
      id: indonesianUrl,
      'x-default': englishUrl,
    },
  };
}

export async function getBlogSeoMetadata(post: BlogPost): Promise<Metadata> {
  const alternates = await getBlogSeoAlternates(post);
  const title = `${post.title} — ReByte Blog`;
  const locale = post.locale === 'id' ? 'id_ID' : 'en_US';
  const url = alternates.canonical;

  return {
    title: { absolute: title },
    description: post.description,
    alternates,
    openGraph: {
      type: 'article',
      title,
      description: post.description,
      url,
      siteName: 'ReByte',
      locale,
      publishedTime: post.date,
      modifiedTime: post.updatedAt,
      authors: ['ReByte'],
      tags: [post.category],
    },
    twitter: {
      card: 'summary',
      title,
      description: post.description,
    },
  };
}
