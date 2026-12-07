import type { Metadata } from 'next';
import { Suspense } from 'react';

import { UserMenu } from '@/components/auth/user-menu';
import { AddLinkDialog } from '@/components/dashboard/add-link-dialog';
import { CopyUrlBadge } from '@/components/dashboard/copy-url-badge';
import { LinkList } from '@/components/dashboard/link-list';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { Wordmark } from '@/components/ui/wordmark';
import { requireOnboardedUser } from '@/lib/auth/session';
import { getMyLinks } from '@/lib/db/queries/links';

export const metadata: Metadata = {
  title: 'Dashboard · Linkbase',
};

const CALLBACK_PATH = '/dashboard';

// ui.md → Admin console: top row + Content card. Promo bar, rail, Shop tab, footer toggle and
// live preview are not built yet. proxy.ts redirects signed-out visitors; each part still
// checks the session itself and sends users without a handle to /onboarding.
export default function DashboardPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-gray-100">
      <header className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-3 px-[clamp(12px,3vw,32px)] py-4">
        <Wordmark className="text-2xl text-ink" />
        <Suspense fallback={<div aria-hidden="true" className="h-11 w-11" />}>
          <TopRowAccount />
        </Suspense>
      </header>
      <main className="flex flex-1 justify-center px-[clamp(12px,3vw,32px)] pt-2 pb-12">
        <Card className="flex w-full max-w-[640px] flex-col gap-5 self-start p-[clamp(18px,3vw,28px)]" padding="none">
          <h1 className="m-0 font-display text-[clamp(24px,3vw,30px)] leading-[1.2] font-extrabold tracking-[-0.02em]">
            Content
          </h1>
          <Suspense fallback={<ContentFallback />}>
            <LinksContent />
          </Suspense>
        </Card>
      </main>
    </div>
  );
}

async function TopRowAccount() {
  const user = await requireOnboardedUser(CALLBACK_PATH);
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <CopyUrlBadge handle={user.handle} />
      <UserMenu email={user.email} />
    </div>
  );
}

async function LinksContent() {
  // The gate runs first so a missing session always redirects to /login rather than letting
  // getMyLinks() throw. Both share the cached session read.
  const user = await requireOnboardedUser(CALLBACK_PATH);
  const links = await getMyLinks();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3.5">
        <Avatar name={user.handle} size="md" />
        <p className="m-0 min-w-0 truncate font-display text-xl font-extrabold tracking-[-0.02em]">
          @{user.handle}
        </p>
      </div>
      <AddLinkDialog />
      <LinkList links={links} />
    </div>
  );
}

/** Roughly the identity row, the Add link button and one row, so the card doesn't jump. */
function ContentFallback() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4">
      <div className="flex items-center gap-3.5">
        <div className="size-16 rounded-full bg-gray-100" />
        <div className="h-6 w-40 rounded-full bg-gray-100" />
      </div>
      <div className="h-14 rounded-full bg-gray-100" />
      <div className="h-[78px] rounded-2xl bg-gray-100" />
    </div>
  );
}
