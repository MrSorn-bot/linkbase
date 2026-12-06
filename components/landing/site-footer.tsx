import Link from 'next/link';

import { Wordmark } from '@/components/ui/wordmark';

const footerLinks = [
  { href: '/about', label: 'About' },
  { href: '#faq', label: 'FAQ' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/contact', label: 'Contact' },
];

export function SiteFooter() {
  return (
    <footer className="bg-black px-[clamp(20px,4vw,32px)] py-10 text-white">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-6">
        <Wordmark href="#top" className="text-2xl text-green-bright" />
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
          {footerLinks.map(({ href, label }) => (
            <Link
              key={label}
              href={href}
              className="rounded py-1.5 text-gray-300 no-underline transition-colors duration-150 hover:text-white focus-visible:shadow-focus focus-visible:outline-none motion-reduce:transition-none"
            >
              {label}
            </Link>
          ))}
        </nav>
        {/* Hardcoded: new Date() would make the page dynamic under cacheComponents. */}
        <p className="m-0 basis-full text-sm text-gray-400">© 2026 Linkbase</p>
      </div>
    </footer>
  );
}
