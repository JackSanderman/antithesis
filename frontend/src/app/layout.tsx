import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Antithesis | On-chain AI self-play dialectic',
  description:
    'Table a proposition. A Dialectician argues both sides under validator consensus, then seals it AFFIRM, NEGATE, or HUNG on GenLayer.',
  metadataBase: new URL('https://jacksanderman.github.io/antithesis/'),
  openGraph: {
    title: 'Antithesis',
    description:
      'Post only a claim. The Dialectician writes the steelman for and against, then rules which case is stronger under consensus.',
    type: 'website',
    url: 'https://jacksanderman.github.io/antithesis/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Antithesis',
    description: 'On-chain AI self-play dialectic on GenLayer.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Zilla+Slab:wght@400;500;600;700&family=Spline+Sans:wght@400;500;600;700&family=Spline+Sans+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
