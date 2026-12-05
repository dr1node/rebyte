import type { MetadataRoute } from 'next';
import { getAllBlogPosts } from '../lib/blog';
import { getBlogSeoAlternates } from '../lib/blogSeo';
import { getLocaleAlternates } from '../lib/localeRouting';
import { tools } from '../lib/tools';

type SitemapPage = {
  path: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>;
  priority: number;
};

const staticPages: SitemapPage[] = [
  { path: '/', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/tools', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.5 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.5 },
];

function localizedEntries(page: SitemapPage, lastModified: Date): MetadataRoute.Sitemap {
  return (['en', 'id'] as const).map((language) => {
    const alternates = getLocaleAlternates(page.path, language);
    return {
      url: alternates.canonical,
      lastModified,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: {
        languages: alternates.languages,
      },
    };
  });
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const toolPages = tools.map((tool) => ({
    path: `/tools/${tool.slug}`,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));
  const blogIndexPages: SitemapPage[] = [
    { path: '/blog', changeFrequency: 'weekly', priority: 0.8 },
  ];
  const blogPosts = await getAllBlogPosts();
  const blogEntries = await Promise.all(blogPosts.map(async (post) => {
    const alternates = await getBlogSeoAlternates(post);
    return {
      url: alternates.canonical,
      lastModified: post.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
      ...(alternates.languages ? { alternates: { languages: alternates.languages } } : {}),
    };
  }));

  return [
    ...staticPages,
    ...toolPages,
    ...blogIndexPages,
  ].flatMap((page) => localizedEntries(page, lastModified)).concat(blogEntries);
}
