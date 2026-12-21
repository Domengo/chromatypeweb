import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, IBM_Plex_Mono, Fraunces } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-fraunces',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Swatch & Scale — Color Palette & Typography Studio',
  description:
    'Preview color palettes and modular typography scales on realistic UI cards, verify WCAG AA/AAA contrast ratios automatically, and copy ready-to-use CSS variables.',
  openGraph: {
    title: 'Swatch & Scale — Color Palette & Typography Studio',
    description:
      'Preview color palettes and modular typography scales on realistic UI cards, verify WCAG AA/AAA contrast ratios automatically, and copy ready-to-use CSS variables.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Swatch & Scale — Color Palette & Typography Studio',
    description:
      'Preview color palettes and modular typography scales on realistic UI cards, verify WCAG AA/AAA contrast ratios automatically, and copy ready-to-use CSS variables.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${ibmPlexMono.variable} ${fraunces.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
