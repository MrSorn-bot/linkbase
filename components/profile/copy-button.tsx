'use client';

import { Check } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import { IconButton } from '@/components/ui/icon-button';

type CopyButtonProps = {
  /** URL put on the clipboard. A path such as `/user/x` is resolved against this site. */
  value: string;
  icon: ReactNode;
  label: string;
  copiedLabel: string;
  variant?: 'white' | 'ghost';
  className?: string;
};

const COPIED_MS = 2000;

// ui.md → ProfileLinkButton share kebab and the profile share button: copies, then shows a
// green check for a moment.
export function CopyButton({ value, icon, label, copiedLabel, variant = 'ghost', className = '' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(value, window.location.href).href);
    } catch {
      return; // clipboard blocked (permissions or insecure context): leave the icon as is
    }
    setCopied(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), COPIED_MS);
  }

  return (
    <>
      <IconButton
        variant={variant}
        label={copied ? copiedLabel : label}
        icon={copied ? <Check aria-hidden="true" strokeWidth={2.5} className="text-green" /> : icon}
        onClick={copy}
        className={className}
      />
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ''}
      </span>
    </>
  );
}
