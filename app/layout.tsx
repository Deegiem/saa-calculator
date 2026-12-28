// app/layout.tsx
// Root layout: fonts, metadata, HTML shell.
// Server Component — no 'use client'.
import { AdminShortcut } from '@/components/layout/AdminShortcut';
import type { Metadata, Viewport } from 'next';
import {
  Bricolage_Grotesque,
  Inter,
  IBM_Plex_Mono,
  Noto_Naskh_Arabic,
} from 'next/font/google';
import './globals.css';
import { Analytics } from '@vercel/analytics/next';

// ---------- Fonts ----------
// Each font exposes a CSS variable that globals.css references:
//   --font-bricolage  → --font-display
//   --font-inter      → --font-body
//   --font-plex-mono  → --font-mono
//   --font-naskh      → --font-ar

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['200', '300', '400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
});

const naskh = Noto_Naskh_Arabic({
  subsets: ['arabic'],
  weight: '600',
  variable: '--font-naskh',
  display: 'swap',
});

// ---------- Metadata ----------

export const metadata: Metadata = {
  title: "Sa'a — Zakatul Fitr Calculator",
  description:
    "Work out the Zakatul Fitr your household owes for Ramadan 2027. Pick your school of fiqh, count the people you support, choose a staple and its price, and see every step of the sum.",
  applicationName: "Sa'a",
  keywords: [
    'Zakatul Fitr',
    'Zakat al-Fitr',
    'fitrana',
    'sadaqatul fitr',
    'Ramadan 2027',
    'Nigeria',
    'Maliki',
    'Hanafi',
    "Shafi'i",
    'Hanbali',
  ],
  metadataBase: new URL('https://saa-calculator-zriv.vercel.app'),
  authors: [{ name: "Sa'a" }],
  openGraph: {
    title: "Sa'a — Zakatul Fitr Calculator",
    description: '...',
    type: 'website',
    locale: 'en_NG',
    siteName: "Sa'a",
    images: [{ url: '/opengraph-image', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Sa'a — Zakatul Fitr Calculator",
    description:
      'Work out the Zakatul Fitr your household owes, and see every step of the sum.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#edf1ed' },
    { media: '(prefers-color-scheme: dark)', color: '#0d1511' },
  ],
};

// ---------- Layout ----------

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${inter.variable} ${plexMono.variable} ${naskh.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var t = localStorage.getItem('theme');
                  if (t === 'light' || t === 'dark') {
                    document.documentElement.setAttribute('data-theme', t);
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body>
        {children}
        <Analytics />
        <AdminShortcut />
      </body>
    </html>
  );
}