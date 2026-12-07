import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { HeaderAccountFallback } from '@/components/auth/header-account';
import { UserMenu } from '@/components/auth/user-menu';
import { OnboardingFlow } from '@/components/onboarding/onboarding-flow';
import { Wordmark } from '@/components/ui/wordmark';
import { getSessionUser } from '@/lib/auth/session';
import { findTakenHandles, getMyHandle } from '@/lib/db/queries/user';
import { suggestHandleCandidates } from '@/lib/handle/suggest-handles';

export const metadata: Metadata = {
  title: 'Welcome · Linkbase',
};

const MAX_SUGGESTIONS = 3;

// ui.md → Welcome / onboarding. proxy.ts redirects signed-out visitors; the page still checks
// the session itself. A user who already has a handle goes on to /dashboard, except right
// after claiming it (?claimed=1), when the success state shows.
export default function OnboardingPage({ searchParams }: PageProps<'/onboarding'>) {
  return (
    <div className="flex min-h-dvh flex-col bg-gray-100">
      <header className="flex items-center justify-between gap-3 px-[clamp(20px,4vw,32px)] py-5">
        <Wordmark className="text-[26px] text-ink" />
        <Suspense fallback={<HeaderAccountFallback />}>
          <OnboardingAccount />
        </Suspense>
      </header>
      <main className="flex flex-1 items-center justify-center px-[clamp(16px,4vw,32px)] pt-[clamp(16px,4vw,48px)] pb-[clamp(40px,6vw,72px)]">
        <Suspense fallback={<div aria-hidden="true" className="h-[520px] w-full max-w-[960px]" />}>
          <OnboardingContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function OnboardingAccount() {
  const user = await getSessionUser();
  if (!user) return null;
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="max-w-[46vw] truncate text-sm text-gray-600">{user.email}</span>
      <UserMenu email={user.email} />
    </div>
  );
}

async function OnboardingContent({ searchParams }: Pick<PageProps<'/onboarding'>, 'searchParams'>) {
  const user = await getSessionUser();
  if (!user) redirect('/login?callbackUrl=%2Fonboarding');

  const candidates = suggestHandleCandidates(user.email);
  const [handle, taken, params] = await Promise.all([
    getMyHandle(),
    findTakenHandles(candidates),
    searchParams,
  ]);

  const claimed = params.claimed === '1';
  if (handle && !claimed) redirect('/dashboard');

  const suggestions = candidates.filter((candidate) => !taken.has(candidate)).slice(0, MAX_SUGGESTIONS);

  return (
    <OnboardingFlow
      key={handle ?? ''}
      savedHandle={handle}
      claimed={claimed && handle !== null}
      suggestions={suggestions}
    />
  );
}
