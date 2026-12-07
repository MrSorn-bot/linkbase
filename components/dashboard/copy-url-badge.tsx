'use client';

import { useEffect, useRef, useState } from 'react';

type CopyUrlBadgeProps = {
  handle: string;
};

const COPIED_MS = 2000;

// ui.md → Badge: "The dashboard's URL pill adds an interactive Copy button inside the badge".
// The pill shows the design's linkbase.to/<handle>; the canonical public domain is TBD, so Copy
// puts the profile URL on this site on the clipboard.
export function CopyUrlBadge({ handle }: CopyUrlBadgeProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/user/${handle}`);
    } catch {
      return; // clipboard blocked (permissions or insecure context): leave the label as is
    }
    setCopied(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), COPIED_MS);
  }

  return (
    <span className="inline-flex h-[34px] max-w-full min-w-0 items-center gap-1.5 rounded-full bg-white pr-1.5 pl-4 text-sm font-semibold shadow-sm">
      <span className="truncate">linkbase.to/{handle}</span>
      <button
        type="button"
        onClick={copy}
        className="h-[26px] shrink-0 cursor-pointer rounded-full bg-gray-100 px-2.5 text-xs font-semibold text-ink transition-colors duration-150 hover:bg-gray-200 focus-visible:shadow-focus focus-visible:outline-none motion-reduce:transition-none"
      >
        {copied ? 'Copied' : 'Copy'}
        <span className="sr-only"> your page URL</span>
      </button>
      <span role="status" className="sr-only">
        {copied ? 'Page URL copied' : ''}
      </span>
    </span>
  );
}
