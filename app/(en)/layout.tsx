import type { ReactNode } from 'react';
import '../globals.css';
import RootHead from '../../components/RootHead';
import SiteShell from '../../components/SiteShell';
import { siteMetadata } from '../../lib/siteMetadata';

export const metadata = siteMetadata;

export default function EnglishRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <RootHead />
      </head>
      <body className="min-h-screen bg-transparent text-slate-900 antialiased dark:text-slate-100">
        <SiteShell language="en">{children}</SiteShell>
      </body>
    </html>
  );
}
