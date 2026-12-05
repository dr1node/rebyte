import type { Metadata } from 'next';
import PrivacyPage from '../../../components/pages/PrivacyPage';
import { getLocaleAlternates } from '../../../lib/localeRouting';

export const metadata: Metadata = {
  title: 'Privacy · ReByte',
  description: 'Privacy policy for ReByte and how user data is handled.',
  alternates: getLocaleAlternates('/id/privacy', 'id'),
};

export default PrivacyPage;
