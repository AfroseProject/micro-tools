import type { Metadata, Viewport } from 'next';
import { getSiteUrl } from '@/config/site';
import './globals.css';
import Footer from '@/components/Footer';

export const viewport: Viewport = {
  themeColor: '#020617',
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 antialiased min-h-screen flex flex-col">
      <div className="flex-1 flex flex-col">{children}</div>
      <Footer />
    </body>
    </html>
  );
}