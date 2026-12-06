import type { Metadata } from 'next';

import { display, sans } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Linkbase',
  description:
    'Put your videos, courses, newsletter and socials behind a single link. Pick a handle, add your links, and share it anywhere.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} antialiased`}>
      <body className="bg-white font-sans text-base text-ink">{children}</body>
    </html>
  );
}
