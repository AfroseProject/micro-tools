import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import { getSiteUrl } from '@/config/site-config';
import './globals.css';
import Footer from '@/components/layout/Footer';

// Ensure per-request CSP nonces from src/proxy.ts are stamped onto every route's hydration scripts.
export const dynamic = 'force-dynamic';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'QuickTools — 100 Free Airplane-Mode Client-Side Micro-Tools',
    template: '%s | QuickTools',
  },
  description:
    'Merge PDFs, convert images, inspect JWTs, diff code, generate QR codes, and run calculators 100% locally in your browser. Zero uploads, zero sign-up.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'QuickTools',
  },
  openGraph: {
    type: 'website',
    siteName: 'QuickTools',
    title: 'QuickTools — 100 Free Client-Side Micro-Tools (0 Bytes Uploaded)',
    description:
      'Every PDF, image, hash, developer formatter, and calculator runs 100% inside your browser. Turn off Wi-Fi and test it.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'QuickTools — 100 Free Client-Side Micro-Tools',
    description:
      '100 browser-local tools with zero server uploads, zero paywalls, and instant speed.',
  },
  alternates: {
    canonical: '/',
  },
};

const THEME_INIT_SCRIPT = `try{if(localStorage.getItem('qt-theme')==='dark'){document.documentElement.classList.add('dark')}}catch{}`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;

  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="bg-background text-foreground antialiased min-h-screen flex flex-col selection:bg-indigo-500/20 selection:text-indigo-700 dark:selection:text-indigo-200">
        <div className="flex-1 flex flex-col">{children}</div>
        <Footer />
      </body>
    </html>
  );
}