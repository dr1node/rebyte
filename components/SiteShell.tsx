import type { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/next';
import Footer from './Footer';
import Navbar from './Navbar';
import PwaRegister from './PwaRegister';
import { LanguageProvider, type Language } from '../lib/LanguageContext';

export default function SiteShell({ children, language }: { children: ReactNode; language: Language }) {
  return (
    <>
      <LanguageProvider initialLanguage={language}>
        <PwaRegister />
        <Navbar />
        <main>{children}</main>
        <Footer />
      </LanguageProvider>
      <Analytics />
    </>
  );
}
