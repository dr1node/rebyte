import Breadcrumb from '../Breadcrumb';
import LocalizedLink from '../LocalizedLink';
import { getLocalizedTool } from '../../lib/toolTranslations';
import { tools } from '../../lib/tools';
import type { BlogLocale, BlogPost } from '../../lib/blog';
import { extractBlogHeadings } from '../../lib/blogHeadings';
import BlogMdx from '../BlogMdx';

function formatDate(date: string, locale: BlogLocale) {
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(date));
}

export default function BlogArticle({ post, locale }: { post: BlogPost; locale: BlogLocale }) {
  const isIndonesian = locale === 'id';
  const headings = extractBlogHeadings(post.content);
  const relatedTools = post.relatedTools.map((slug) => {
    const tool = tools.find((item) => item.slug === slug);
    if (!tool) throw new Error(`Blog article "${post.slug}" references unknown tool "${slug}".`);
    return { tool, localized: getLocalizedTool(tool, locale) };
  });

  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Breadcrumb items={[
          { label: isIndonesian ? 'Beranda' : 'Home', href: '/' },
          { label: 'Blog', href: '/blog' },
          { label: post.title, href: `/blog/${post.slug}` },
        ]} />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
          <article className="min-w-0 rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800/80 dark:bg-slate-950 sm:p-10">
            <header className="border-b border-slate-200 pb-8 dark:border-slate-800">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-600">{post.category}</p>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl">{post.title}</h1>
              <p className="mt-4 text-lg leading-8 text-slate-600 dark:text-slate-300">{post.description}</p>
              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
                <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
                <span>{post.readingTimeMinutes} {isIndonesian ? 'menit baca' : 'min read'}</span>
              </div>
            </header>
            <div className="mt-8">
              <BlogMdx source={post.content} />
            </div>
          </article>

          <aside className="space-y-6 lg:sticky lg:top-24">
            {headings.length > 0 ? (
              <nav aria-label={isIndonesian ? 'Daftar isi' : 'Table of contents'} className="rounded-3xl border border-slate-200/80 bg-white p-6 dark:border-slate-800/80 dark:bg-slate-950">
                <h2 className="font-semibold text-slate-900 dark:text-white">{isIndonesian ? 'Daftar isi' : 'On this page'}</h2>
                <ol className="mt-4 space-y-3 text-sm">
                  {headings.map((heading) => (
                    <li key={heading.id} className={heading.level === 3 ? 'ml-4' : ''}>
                      <a href={`#${heading.id}`} className="text-slate-600 transition hover:text-sky-700 dark:text-slate-300 dark:hover:text-sky-300">
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}

            {relatedTools.length > 0 ? (
              <section className="rounded-3xl border border-sky-200 bg-sky-50/80 p-6 dark:border-sky-900/70 dark:bg-sky-950/30">
                <h2 className="font-semibold text-slate-900 dark:text-white">{isIndonesian ? 'Coba tool terkait' : 'Try the related tool'}</h2>
                <div className="mt-4 space-y-3">
                  {relatedTools.map(({ tool, localized }) => (
                    <LocalizedLink key={tool.slug} href={`/tools/${tool.slug}`} className="block rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:border-sky-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-sky-800">
                      <span className="font-semibold text-slate-900 dark:text-white">{localized.name}</span>
                      <span className="mt-1 block text-sm leading-6 text-slate-600 dark:text-slate-300">{localized.description}</span>
                      <span className="mt-3 inline-block text-sm font-semibold text-sky-700 dark:text-sky-300">{isIndonesian ? 'Buka tool' : 'Open tool'} →</span>
                    </LocalizedLink>
                  ))}
                </div>
              </section>
            ) : null}
          </aside>
        </div>
      </div>
    </section>
  );
}
