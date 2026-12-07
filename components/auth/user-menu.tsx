'use client';

import { LayoutDashboard, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

import { Avatar } from '@/components/ui/avatar';
import { logOut } from '@/lib/auth/actions';

type UserMenuProps = {
  email: string;
};

const itemClasses =
  'flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base font-semibold text-ink ' +
  'transition-colors duration-150 hover:bg-gray-50 focus-visible:bg-gray-50 focus-visible:shadow-focus focus-visible:outline-none ' +
  'motion-reduce:transition-none [&_svg]:size-5 [&_svg]:text-gray-600';

// Account menu button (WAI-ARIA menu button pattern): Escape and clicks outside close it,
// arrow keys move between items, and focus returns to the button.
export function UserMenu({ email }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  function items(): HTMLElement[] {
    return Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
  }

  function close({ returnFocus }: { returnFocus: boolean }) {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }

  // Focus the first item when the menu opens.
  useEffect(() => {
    if (open) items()[0]?.focus();
  }, [open]);

  // Close on a click or tap outside.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  function onButtonKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
    }
  }

  function onMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        close({ returnFocus: true });
        break;
      case 'Tab':
        close({ returnFocus: false });
        break;
      case 'ArrowDown':
        event.preventDefault();
        list[(index + 1) % list.length]?.focus();
        break;
      case 'ArrowUp':
        event.preventDefault();
        list[(index - 1 + list.length) % list.length]?.focus();
        break;
      case 'Home':
        event.preventDefault();
        list[0]?.focus();
        break;
      case 'End':
        event.preventDefault();
        list[list.length - 1]?.focus();
        break;
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={onButtonKeyDown}
        className="grid size-11 cursor-pointer place-items-center rounded-full transition-transform duration-[80ms] active:scale-[.94] focus-visible:shadow-focus focus-visible:outline-none motion-reduce:transition-none"
      >
        <Avatar name={email} size="sm" decorative />
      </button>

      {open ? (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Account"
          onKeyDown={onMenuKeyDown}
          className="absolute right-0 z-20 mt-2 w-64 rounded-2xl border border-gray-200 bg-white p-2 shadow-pop"
        >
          <div className="flex items-center gap-3 px-3 pt-2 pb-3">
            <Avatar name={email} size="xs" decorative />
            <div className="min-w-0">
              <p className="m-0 text-xs font-semibold text-gray-600">Signed in as</p>
              <p className="m-0 truncate text-sm font-semibold text-ink" title={email}>
                {email}
              </p>
            </div>
          </div>
          <div role="separator" className="mx-1 mb-1 h-px bg-gray-200" />
          <Link
            href="/dashboard"
            role="menuitem"
            tabIndex={-1}
            onClick={() => close({ returnFocus: false })}
            className={itemClasses}
          >
            <LayoutDashboard aria-hidden="true" />
            Dashboard
          </Link>
          <form action={logOut}>
            <button type="submit" role="menuitem" tabIndex={-1} className={itemClasses}>
              <LogOut aria-hidden="true" />
              Log out
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
