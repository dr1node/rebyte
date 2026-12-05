import { getToolSeoFaqs } from '../lib/toolSeoContent';
import { getLocalizedTool } from '../lib/toolTranslations';
import type { Language } from '../lib/LanguageContext';
import { getLocaleAlternates } from '../lib/localeRouting';
import { tools } from '../lib/tools';

const schemaCategories: Record<string, string> = {
  Developer: 'DeveloperApplication',
  Image: 'MultimediaApplication',
  PDF: 'MultimediaApplication',
  AUDIO: 'MultimediaApplication',
  Text: 'UtilitiesApplication',
  Utility: 'UtilitiesApplication',
  Network: 'UtilitiesApplication',
};

function serializeJsonLd(value: object) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export default function ToolStructuredData({ slug, language }: { slug: string; language: Language }) {
  const tool = tools.find((item) => item.slug === slug);
  if (!tool) return null;

  const localizedTool = getLocalizedTool(tool, language);
  const canonicalUrl = getLocaleAlternates(`/tools/${tool.slug}`, language).canonical;
  const application = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: localizedTool.name,
    description: localizedTool.description,
    applicationCategory: schemaCategories[tool.category] ?? 'UtilitiesApplication',
    operatingSystem: 'Any',
    isAccessibleForFree: true,
    inLanguage: language,
    url: canonicalUrl,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      url: canonicalUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: 'ReByte',
      url: 'https://rebyte.my.id',
    },
  };
  const faqPage = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: getToolSeoFaqs(tool, language).map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(application) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqPage) }}
      />
    </>
  );
}
