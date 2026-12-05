import type { ComponentProps, ReactNode } from 'react';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { extractBlogHeadings, normalizeHeadingText, slugifyHeading } from '../lib/blogHeadings';

function getNodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join('');
  if (node && typeof node === 'object' && 'props' in node) {
    return getNodeText((node.props as { children?: ReactNode }).children);
  }
  return '';
}

function getHeadingComponents(source: string) {
  const headingIds = new Map<string, string[]>();
  for (const heading of extractBlogHeadings(source)) {
    const key = `${heading.level}:${normalizeHeadingText(heading.text)}`;
    headingIds.set(key, [...(headingIds.get(key) ?? []), heading.id]);
  }

  const renderHeading = (level: 2 | 3) => {
    const Tag = level === 2 ? 'h2' : 'h3';
    const className = level === 2
      ? 'mt-10 scroll-mt-24 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white'
      : 'mt-8 scroll-mt-24 text-xl font-semibold tracking-tight text-slate-900 dark:text-white';

    const BlogHeading = ({ children, ...props }: ComponentProps<'h2'>) => {
      const text = getNodeText(children);
      const key = `${level}:${normalizeHeadingText(text)}`;
      const id = headingIds.get(key)?.shift() ?? slugifyHeading(text);
      return <Tag {...props} id={id} className={`${className} ${props.className ?? ''}`}>{children}</Tag>;
    };
    BlogHeading.displayName = `BlogH${level}`;
    return BlogHeading;
  };

  return {
    h2: renderHeading(2),
    h3: renderHeading(3),
    p: ({ children, ...props }: ComponentProps<'p'>) => (
      <p {...props} className={`leading-7 text-slate-600 dark:text-slate-300 ${props.className ?? ''}`}>{children}</p>
    ),
    ul: ({ children, ...props }: ComponentProps<'ul'>) => (
      <ul {...props} className={`list-disc space-y-2 pl-6 text-slate-600 dark:text-slate-300 ${props.className ?? ''}`}>{children}</ul>
    ),
    ol: ({ children, ...props }: ComponentProps<'ol'>) => (
      <ol {...props} className={`list-decimal space-y-2 pl-6 text-slate-600 dark:text-slate-300 ${props.className ?? ''}`}>{children}</ol>
    ),
    a: ({ children, ...props }: ComponentProps<'a'>) => (
      <a {...props} className={`font-medium text-sky-700 underline decoration-sky-300 underline-offset-4 hover:text-sky-600 dark:text-sky-300 dark:decoration-sky-700 ${props.className ?? ''}`}>{children}</a>
    ),
  };
}

export default function BlogMdx({ source }: { source: string }) {
  return (
    <div className="space-y-5">
      <MDXRemote source={source} components={getHeadingComponents(source)} />
    </div>
  );
}
