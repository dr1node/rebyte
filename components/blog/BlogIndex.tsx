import type { BlogLocale, BlogPostSummary } from '../../lib/blog';
import BlogIndexClient from './BlogIndexClient';

export default function BlogIndex({
  posts,
  locale,
}: {
  posts: BlogPostSummary[];
  locale: BlogLocale;
}) {
  const isIndonesian = locale === 'id';

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="mb-10 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-600">
            {isIndonesian ? 'Panduan ReByte' : 'ReByte Guides'}
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {isIndonesian ? 'Blog dan panduan' : 'Blog and guides'}
          </h1>
          <p className="mt-4 text-lg leading-8 text-slate-600 dark:text-slate-300">
            {isIndonesian
              ? 'Tutorial praktis untuk menggunakan tool ReByte dan menyelesaikan pekerjaan sehari-hari.'
              : 'Practical tutorials for using ReByte tools and getting everyday tasks done.'}
          </p>
        </header>
        <BlogIndexClient posts={posts} locale={locale} />
      </div>
    </section>
  );
}
