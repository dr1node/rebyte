import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import type { Language } from './LanguageContext';
import { tools } from './tools';

const BLOG_DIRECTORY = path.join(process.cwd(), 'content', 'blog');
const WORDS_PER_MINUTE = 200;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type BlogLocale = Language;

export type BlogFrontmatter = {
  title: string;
  description: string;
  date: string;
  updatedAt: string;
  slug: string;
  category: string;
  relatedTools: string[];
  translationSlug?: string;
};

export type BlogPost = BlogFrontmatter & {
  locale: BlogLocale;
  content: string;
  readingTimeMinutes: number;
};

export type BlogPostSummary = Omit<BlogPost, 'content'>;

export function toBlogPostSummary(post: BlogPost): BlogPostSummary {
  return {
    title: post.title,
    description: post.description,
    date: post.date,
    updatedAt: post.updatedAt,
    slug: post.slug,
    category: post.category,
    relatedTools: post.relatedTools,
    ...(post.translationSlug ? { translationSlug: post.translationSlug } : {}),
    locale: post.locale,
    readingTimeMinutes: post.readingTimeMinutes,
  };
}

function requireString(value: unknown, field: string) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Blog frontmatter field "${field}" must be a non-empty string.`);
  }
  return value.trim();
}

function normalizeDate(value: unknown, field: string) {
  const date = value instanceof Date ? value : new Date(requireString(value, field));
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Blog frontmatter field "${field}" must be a valid date.`);
  }
  return date.toISOString();
}

function stripMarkdownForWordCount(content: string) {
  return content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#>*_~|]/g, ' ')
    .trim();
}

export function estimateReadingTime(content: string) {
  const words = stripMarkdownForWordCount(content).match(/\S+/g)?.length ?? 0;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

export function parseBlogPost(
  source: string,
  locale: BlogLocale,
  expectedSlug?: string,
): BlogPost {
  const { data, content } = matter(source);
  const slug = requireString(data.slug, 'slug');
  if (!SLUG_PATTERN.test(slug)) {
    throw new Error(`Blog slug "${slug}" must use lowercase kebab-case.`);
  }
  if (expectedSlug && slug !== expectedSlug) {
    throw new Error(`Blog slug "${slug}" does not match its filename "${expectedSlug}.mdx".`);
  }

  const relatedTools = data.relatedTools;
  if (!Array.isArray(relatedTools) || !relatedTools.every((item) => typeof item === 'string')) {
    throw new Error(`Blog article "${slug}" must have a relatedTools string array.`);
  }
  const unknownTools = relatedTools.filter((toolSlug: string) => !tools.some((tool) => tool.slug === toolSlug));
  if (unknownTools.length > 0) {
    throw new Error(`Blog article "${slug}" references unknown tools: ${unknownTools.join(', ')}.`);
  }

  const translationSlug = data.translationSlug === undefined
    ? undefined
    : requireString(data.translationSlug, 'translationSlug');
  if (translationSlug && !SLUG_PATTERN.test(translationSlug)) {
    throw new Error(`Blog frontmatter field "translationSlug" must use lowercase kebab-case.`);
  }

  return {
    title: requireString(data.title, 'title'),
    description: requireString(data.description, 'description'),
    date: normalizeDate(data.date, 'date'),
    updatedAt: normalizeDate(data.updatedAt ?? data.date, 'updatedAt'),
    slug,
    category: requireString(data.category, 'category'),
    relatedTools,
    ...(translationSlug ? { translationSlug } : {}),
    locale,
    content: content.trim(),
    readingTimeMinutes: estimateReadingTime(content),
  };
}

export async function getBlogPosts(locale: BlogLocale): Promise<BlogPost[]> {
  const localeDirectory = path.join(BLOG_DIRECTORY, locale);
  const entries = await readdir(localeDirectory, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.mdx'))
    .map((entry) => entry.name)
    .sort();

  const posts = await Promise.all(files.map(async (filename) => {
    const expectedSlug = filename.slice(0, -'.mdx'.length);
    const source = await readFile(path.join(localeDirectory, filename), 'utf8');
    return parseBlogPost(source, locale, expectedSlug);
  }));

  return posts.sort((a, b) => {
    const dateOrder = new Date(b.date).getTime() - new Date(a.date).getTime();
    return dateOrder || a.slug.localeCompare(b.slug);
  });
}

export async function getBlogPost(locale: BlogLocale, slug: string): Promise<BlogPost | null> {
  if (!SLUG_PATTERN.test(slug)) return null;

  const posts = await getBlogPosts(locale);
  return posts.find((post) => post.slug === slug) ?? null;
}

export async function getAllBlogPosts(): Promise<BlogPost[]> {
  const [englishPosts, indonesianPosts] = await Promise.all([
    getBlogPosts('en'),
    getBlogPosts('id'),
  ]);
  return [...englishPosts, ...indonesianPosts];
}
