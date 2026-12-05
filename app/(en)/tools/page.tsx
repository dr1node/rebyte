import type { Metadata } from 'next';
import ToolsPage from '../../../components/pages/ToolsPage';
import { getLocaleAlternates } from '../../../lib/localeRouting';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'ReByte — Free Online Utility Tools' },
  description: 'ReByte offers free online tools for PDF, images, text, audio, and developer workflows.',
  alternates: getLocaleAlternates('/tools', 'en'),
  openGraph: {
    title: 'ReByte — Free Online Utility Tools',
    description: 'ReByte offers free online tools for PDF, images, text, audio, and developer workflows.',
    type: 'website',
    url: 'https://rebyte.my.id/tools',
    locale: 'en_US',
  },
  twitter: {
    title: 'ReByte — Free Online Utility Tools',
    description: 'ReByte offers free online tools for PDF, images, text, audio, and developer workflows.',
  },
};

export default ToolsPage;
