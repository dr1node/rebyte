import type { Language } from './LanguageContext';

const SITE_ORIGIN = 'https://rebyte.my.id';

export function getLocalizedPathname(pathname: string, language: Language) {
  const englishPath = pathname.replace(/^\/id(?=\/|$)/, '') || '/';
  if (language === 'en') return englishPath;
  return englishPath === '/' ? '/id' : `/id${englishPath}`;
}

export function getLocalizedHref(href: string, language: Language) {
  const match = href.match(/^([^?#]*)([?#].*)?$/);
  const pathname = match?.[1] ?? href;
  const suffix = match?.[2] ?? '';
  if (!pathname.startsWith('/')) return href;
  return `${getLocalizedPathname(pathname, language)}${suffix}`;
}

export function getLocaleAlternates(pathname: string, language: Language) {
  const englishPath = pathname.replace(/^\/id(?=\/|$)/, '') || '/';
  const idPath = englishPath === '/' ? '/id' : `/id${englishPath}`;
  const absoluteUrl = (path: string) => `${SITE_ORIGIN}${path === '/' ? '' : path}`;

  return {
    canonical: absoluteUrl(language === 'id' ? idPath : englishPath),
    languages: {
      en: absoluteUrl(englishPath),
      id: absoluteUrl(idPath),
      'x-default': absoluteUrl(englishPath),
    },
  };
}
