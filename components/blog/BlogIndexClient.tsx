'use client';

import { useMemo, useState } from 'react';
import type { BlogLocale, BlogPostSummary } from '../../lib/blog';
import LocalizedLink from '../LocalizedLink';

function formatDate(date: string, locale: BlogLocale) {
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(date));
}

export default function BlogIndexClient({
  posts,
  locale,
}: {
  posts: BlogPostSummary[];
  locale: BlogLocale;
}) {
  const [selectedCategory, setSelectedCategory] = useState('');
  const categories = useMemo(
    () => [...new Set(posts.map((post) => post.category))].sort((a, b) => a.localeCompare(b)),
    [posts],
  );
  const filteredPosts = selectedCategory
    ? posts.filter((post) => post.category === selectedCategory)
    : posts;
  const isIndonesian = locale === 'id';

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2" aria-label={isIndonesian ? 'Filter kategori artikel' : 'Filter articles by category'}>
        <button
          type="button"
          aria-pressed={!selectedCategory}
          onClick={() => setSelectedCategory('')}
          className={`rounded-full border px-4 py-2 text-sm font-medium transition ${!selectedCategory ? 'border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300' : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:text-slate-300'}`}
        >
          {isIndonesian ? 'Semua kategori' : 'All categories'}
        </button>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={selectedCategory === category}
            onClick={() => setSelectedCategory(category)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${selectedCategory === category ? 'border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300' : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:text-slate-300'}`}
          >
            {category}
          </button>
        ))}
      </div>

      {filteredPosts.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredPosts.map((post) => (
            <article key={post.slug} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-soft transition hover:border-sky-200 dark:border-slate-800/80 dark:bg-slate-950 dark:hover:border-sky-900">
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="rounded-full bg-sky-50 px-3 py-1 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">{post.category}</span>
                <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
                <span>{post.readingTimeMinutes} {isIndonesian ? 'menit baca' : 'min read'}</span>
              </div>
              <h2 className="mt-5 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                <LocalizedLink href={`/blog/${post.slug}`} className="transition hover:text-sky-700 dark:hover:text-sky-300">
                  {post.title}
                </LocalizedLink>
              </h2>
              <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">{post.description}</p>
              <LocalizedLink href={`/blog/${post.slug}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:text-sky-600 dark:text-sky-300">
                {isIndonesian ? 'Baca panduan' : 'Read guide'}
                <span aria-hidden="true">→</span>
              </LocalizedLink>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-3xl border border-dashed border-slate-300 px-6 py-10 text-center text-slate-600 dark:border-slate-700 dark:text-slate-300">
          {isIndonesian ? 'Belum ada artikel dalam kategori ini.' : 'There are no articles in this category yet.'}
        </p>
      )}
    </div>
  );
}
