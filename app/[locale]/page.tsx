import type { Metadata } from 'next';
import HomeSection from '../../components/HomeSection';
import { getLocaleAlternates } from '../../lib/localeRouting';

export const metadata: Metadata = {
  title: { absolute: 'ReByte — Alat Utilitas Online Gratis (PDF, Gambar, Developer)' },
  description: 'ReByte menyediakan alat utilitas online gratis untuk PDF, gambar, teks, dan kebutuhan developer. Format dan konversi file langsung di browser.',
  alternates: getLocaleAlternates('/id', 'id'),
  openGraph: {
    title: 'ReByte — Alat Utilitas Online Gratis (PDF, Gambar, Developer)',
    description: 'ReByte menyediakan alat utilitas online gratis untuk PDF, gambar, teks, dan kebutuhan developer. Format dan konversi file langsung di browser.',
    type: 'website',
    url: 'https://rebyte.my.id/id',
    locale: 'id_ID',
  },
  twitter: {
    title: 'ReByte — Alat Utilitas Online Gratis (PDF, Gambar, Developer)',
    description: 'ReByte menyediakan alat utilitas online gratis untuk PDF, gambar, teks, dan kebutuhan developer. Format dan konversi file langsung di browser.',
  },
};

export default function LocalizedHomePage() {
  return <HomeSection />;
}
