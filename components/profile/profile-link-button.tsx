import { EllipsisVertical } from 'lucide-react';

import type { PublicLink } from '@/lib/db/queries/profile';

import { CopyButton } from './copy-button';

type ProfileLinkButtonProps = {
  link: PublicLink;
};

// ui.md → ProfileLinkButton, plain layout. Outbound: always a new tab with
// rel="noopener noreferrer" (security.md §4). The share button is a sibling of the <a>, never
// nested inside it.
export function ProfileLinkButton({ link }: ProfileLinkButtonProps) {
  return (
    <div className="relative">
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-[60px] items-center justify-center rounded-2xl bg-white px-14 py-4 text-center text-base leading-snug font-bold break-words text-ink no-underline shadow-xs transition-[scale,box-shadow] duration-[120ms] ease-[ease] hover:scale-[1.015] hover:shadow-sm active:scale-[.99] focus-visible:shadow-focus focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100"
      >
        {link.title}
      </a>
      <div className="absolute top-1/2 right-2 -translate-y-1/2">
        <CopyButton
          value={link.url}
          label={`Share ${link.title}`}
          copiedLabel="Link copied"
          icon={<EllipsisVertical aria-hidden="true" />}
        />
      </div>
    </div>
  );
}
