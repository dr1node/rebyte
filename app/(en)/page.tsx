import type { Metadata } from 'next';
import HomeSection from '../../components/HomeSection';
import { getLocaleAlternates } from '../../lib/localeRouting';

export const metadata: Metadata = {
  title: { absolute: 'ReByte — Free Online Utility Tools (PDF, Image, Developer)' },
  description: 'ReByte offers free online utility tools for PDF, image, text, and developer tasks. Format, convert, and edit files in your browser.',
  alternates: getLocaleAlternates('/', 'en'),
  openGraph: {
    title: 'ReByte — Free Online Utility Tools (PDF, Image, Developer)',
    description: 'ReByte offers free online utility tools for PDF, image, text, and developer tasks. Format, convert, and edit files in your browser.',
    type: 'website',
    url: 'https://rebyte.my.id',
    locale: 'en_US',
  },
  twitter: {
    title: 'ReByte — Free Online Utility Tools (PDF, Image, Developer)',
    description: 'ReByte offers free online utility tools for PDF, image, text, and developer tasks. Format, convert, and edit files in your browser.',
  },
};

export default function HomePage() {
  return <HomeSection />;
}
