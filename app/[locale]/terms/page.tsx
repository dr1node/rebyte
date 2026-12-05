import type { Metadata } from 'next';
import TermsPage from '../../../components/pages/TermsPage';
import { getLocaleAlternates } from '../../../lib/localeRouting';

export const metadata: Metadata = {
  title: 'Terms · ReByte',
  description: 'Terms and conditions for using the ReByte platform.',
  alternates: getLocaleAlternates('/id/terms', 'id'),
};

export default TermsPage;
