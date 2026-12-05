import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import '../globals.css';
import RootHead from '../../components/RootHead';
import SiteShell from '../../components/SiteShell';
import { siteMetadata } from '../../lib/siteMetadata';

export const metadata = siteMetadata;
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ locale: 'id' }];
}

export default function LocalizedRootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { locale: string };
}) {
  if (params.locale !== 'id') notFound();

  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <RootHead />
      </head>
      <body className="min-h-screen bg-transparent text-slate-900 antialiased dark:text-slate-100">
        <SiteShell language="id">{children}</SiteShell>
      </body>
    </html>
  );
}
