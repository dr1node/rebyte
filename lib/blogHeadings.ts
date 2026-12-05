export type BlogHeading = {
  level: 2 | 3;
  text: string;
  id: string;
};

function cleanHeadingText(text: string) {
  return text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/[*_~]/g, '')
    .trim();
}

export function normalizeHeadingText(text: string) {
  return cleanHeadingText(text).toLocaleLowerCase().replace(/\s+/g, ' ');
}

export function slugifyHeading(text: string) {
  return cleanHeadingText(text)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '') || 'section';
}

export function extractBlogHeadings(source: string): BlogHeading[] {
  const markdown = source.replace(/```[\s\S]*?```/g, '');
  const headings: BlogHeading[] = [];
  const occurrences = new Map<string, number>();
  const pattern = /^(#{2,3})\s+(.+?)\s*#*\s*$/gm;

  for (const match of markdown.matchAll(pattern)) {
    const level = match[1].length as 2 | 3;
    const text = cleanHeadingText(match[2]);
    const baseId = slugifyHeading(text);
    const occurrence = occurrences.get(baseId) ?? 0;
    occurrences.set(baseId, occurrence + 1);
    headings.push({
      level,
      text,
      id: occurrence === 0 ? baseId : `${baseId}-${occurrence + 1}`,
    });
  }

  return headings;
}
