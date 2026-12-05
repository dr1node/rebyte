import type { Metadata } from 'next';

export const siteMetadata: Metadata = {
  metadataBase: new URL('https://rebyte.my.id'),
  title: {
    default: 'ReByte — Free Online Utility Tools',
    template: '%s | ReByte',
  },
  description:
    'ReByte offers fast, browser-based utility tools for PDF, image, text, developer, and productivity workflows without sign-up or data storage.',
  applicationName: 'ReByte',
  authors: [{ name: 'ReByte' }],
  creator: 'ReByte',
  publisher: 'ReByte',
  keywords: [
    'online tools',
    'free utility tools',
    'pdf tools',
    'image tools',
    'developer tools',
    'text tools',
    'browser utilities',
    'ReByte',
  ],
  manifest: '/manifest.json',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'ReByte',
  },
  icons: {
    icon: [
      { url: '/favicon.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
  verification: {
    google: 'google4eabac142a8d3d89',
  },
  openGraph: {
    siteName: 'ReByte',
    title: 'ReByte — Free Online Utility Tools',
    description:
      'Fast, private, and browser-first utilities for editing files, text, PDFs, and developer tasks.',
    type: 'website',
    locale: 'en_US',
    url: 'https://rebyte.my.id',
    images: [
      {
        url: '/favicon.png',
        width: 192,
        height: 192,
        alt: 'ReByte free online utility tools',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@rebyte',
    creator: '@rebyte',
    title: 'ReByte — Free Online Utility Tools',
    description:
      'Fast, private, and browser-first utilities for editing files, text, PDFs, and developer tasks.',
    images: ['/favicon.png'],
  },
};
