import type { Metadata } from 'next';
import ToolsPage from '../../../components/pages/ToolsPage';
import { getLocaleAlternates } from '../../../lib/localeRouting';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'ReByte — Alat Utilitas Online Gratis' },
  description: 'ReByte menyediakan alat online gratis untuk PDF, gambar, teks, audio, dan kebutuhan developer.',
  alternates: getLocaleAlternates('/id/tools', 'id'),
  openGraph: {
    title: 'ReByte — Alat Utilitas Online Gratis',
    description: 'ReByte menyediakan alat online gratis untuk PDF, gambar, teks, audio, dan kebutuhan developer.',
    type: 'website',
    url: 'https://rebyte.my.id/id/tools',
    locale: 'id_ID',
  },
  twitter: {
    title: 'ReByte — Alat Utilitas Online Gratis',
    description: 'ReByte menyediakan alat online gratis untuk PDF, gambar, teks, audio, dan kebutuhan developer.',
  },
};

export default ToolsPage;
