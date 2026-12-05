import type { BlogPost } from '../../lib/blog';
import { getBlogSeoAlternates } from '../../lib/blogSeo';
import { getLocaleAlternates } from '../../lib/localeRouting';

function serializeJsonLd(value: object) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export default async function BlogStructuredData({ post }: { post: BlogPost }) {
  const alternates = await getBlogSeoAlternates(post);
  const canonicalUrl = alternates.canonical;
  const homeUrl = getLocaleAlternates('/', post.locale).canonical;
  const blogUrl = getLocaleAlternates('/blog', post.locale).canonical;
  const isIndonesian = post.locale === 'id';
  const blogPosting = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updatedAt,
    inLanguage: post.locale,
    articleSection: post.category,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    author: {
      '@type': 'Organization',
      name: 'ReByte',
      url: 'https://rebyte.my.id',
    },
    publisher: {
      '@type': 'Organization',
      name: 'ReByte',
      url: 'https://rebyte.my.id',
    },
  };
  const breadcrumbList = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: isIndonesian ? 'Beranda' : 'Home',
        item: homeUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: blogUrl,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(blogPosting) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbList) }}
      />
    </>
  );
}
