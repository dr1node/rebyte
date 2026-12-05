import type { Metadata } from 'next';
import AboutPage from '../../../components/pages/AboutPage';
import { getLocaleAlternates } from '../../../lib/localeRouting';

export const metadata: Metadata = {
  title: 'About · ReByte',
  description: 'Learn more about ReByte, a modern suite of free online utilities.',
  alternates: getLocaleAlternates('/id/about', 'id'),
};

export default AboutPage;
