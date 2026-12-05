import type { Metadata } from 'next';
import type { Language } from './LanguageContext';
import { getLocalizedTool } from './toolTranslations';
import type { Tool } from './tools';

function buildDescription(description: string, language: Language) {
  const suffix = language === 'id' ? ' Gunakan gratis di browser.' : ' Use it free in your browser.';
  const text = `ReByte: ${description}${suffix}`;
  if (text.length <= 160) return text;

  const shortened = text.slice(0, 157);
  return `${shortened.slice(0, shortened.lastIndexOf(' '))}…`;
}

export function getToolSeoMetadata(tool: Tool, language: Language, canonicalUrl: string): Metadata {
  const localizedTool = getLocalizedTool(tool, language);
  const title = language === 'id'
    ? `ReByte — ${localizedTool.name} Online Gratis`
    : `ReByte — ${localizedTool.name} Online Tool`;
  const description = buildDescription(localizedTool.description, language);

  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      url: canonicalUrl,
      locale: language === 'id' ? 'id_ID' : 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/favicon.png'],
    },
  };
}
