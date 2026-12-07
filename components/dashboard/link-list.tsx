'use client';

import { useState } from 'react';

import type { MyLink } from '@/lib/db/queries/links';

import { LinkRow, type LinkRowMode } from './link-row';

type LinkListProps = {
  links: MyLink[];
};

type ActiveRow = { id: string; mode: Exclude<LinkRowMode, 'view'> } | null;

// One row at a time can be editing or confirming a delete.
export function LinkList({ links }: LinkListProps) {
  const [active, setActive] = useState<ActiveRow>(null);

  if (links.length === 0) {
    return (
      <p className="m-0 rounded-2xl border-[1.5px] border-dashed border-gray-300 px-4 py-8 text-center text-gray-600">
        No links yet. Add your first one to show it on your page.
      </p>
    );
  }

  return (
    <ul aria-label="Your links" className="m-0 flex list-none flex-col gap-3 p-0">
      {links.map((link) => (
        <li key={link.id}>
          <LinkRow
            link={link}
            mode={active?.id === link.id ? active.mode : 'view'}
            onEdit={() => setActive({ id: link.id, mode: 'edit' })}
            onAskDelete={() => setActive({ id: link.id, mode: 'confirm' })}
            onDone={() => setActive(null)}
          />
        </li>
      ))}
    </ul>
  );
}
