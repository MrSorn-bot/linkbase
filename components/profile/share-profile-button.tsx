'use client';

import { Share } from 'lucide-react';

import { CopyButton } from './copy-button';

type ShareProfileButtonProps = {
  handle: string;
};

// Copies the profile URL on this site, like the dashboard's Copy button (the canonical public
// domain is TBD).
export function ShareProfileButton({ handle }: ShareProfileButtonProps) {
  return (
    <CopyButton
      value={`/user/${handle}`}
      variant="white"
      label="Share this profile"
      copiedLabel="Profile link copied"
      icon={<Share aria-hidden="true" />}
    />
  );
}
