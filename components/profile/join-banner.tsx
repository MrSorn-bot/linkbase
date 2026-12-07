'use client';

import { X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { IconButton } from '@/components/ui/icon-button';

type JoinBannerProps = {
  handle: string;
};

// ui.md → Public profile: Join banner. Dismissing hides it until the page reloads.
export function JoinBanner({ handle }: JoinBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-[180px] bg-linear-to-b from-black/0 to-black/92"
      />
      <div
        role="region"
        aria-label="Join Linkbase"
        className="fixed inset-x-0 bottom-5 flex flex-col items-center gap-2 px-4"
      >
        <div className="flex h-[52px] max-w-full items-center gap-1 rounded-full bg-white pr-1.5 pl-5 shadow-pop">
          <Link
            href="/signup"
            className="truncate rounded-lg text-[15px] font-semibold text-ink no-underline focus-visible:shadow-focus focus-visible:outline-none"
          >
            linkbase.to/<span className="text-gray-500">yourname</span>
          </Link>
          <IconButton
            label="Dismiss"
            icon={<X aria-hidden="true" strokeWidth={2.25} />}
            onClick={() => setDismissed(true)}
            className="ml-2"
          />
        </div>
        <p className="m-0 text-[13px] font-semibold text-white">Join {handle} on Linkbase</p>
      </div>
    </>
  );
}
