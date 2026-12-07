import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { HeaderAccount, HeaderAccountFallback } from '@/components/auth/header-account';
import { Card } from '@/components/ui/card';
import { Wordmark } from '@/components/ui/wordmark';
import { getSessionUser } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: 'Dashboard · Linkbase',
};

// Placeholder until the real dashboard (ui.md → Admin console) is built.
// proxy.ts redirects signed-out visitors; the page still checks the session itself.
export default function DashboardPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-gray-100">
      <header className="flex items-center justify-between gap-3 px-[clamp(20px,4vw,32px)] py-4">
        <Wordmark className="text-[26px] text-ink" />
        <Suspense fallback={<HeaderAccountFallback />}>
          <HeaderAccount />
        </Suspense>
      </header>
      <main className="flex flex-1 justify-center px-5 pt-10 pb-16">
        <Card padding="lg" className="w-full max-w-[640px]">
          <h1 className="m-0 font-display text-3xl leading-[1.2] font-extrabold tracking-[-0.02em]">
            Dashboard
          </h1>
          <Suspense fallback={<p className="m-0 mt-3 h-[22px]" aria-hidden="true" />}>
            <SignedInAs />
          </Suspense>
        </Card>
      </main>
    </div>
  );
}

async function SignedInAs() {
  const user = await getSessionUser();
  if (!user) redirect('/login?callbackUrl=%2Fdashboard');
  return (
    <p className="m-0 mt-3 text-gray-600">
      Signed in as <span className="font-semibold text-ink">{user.email}</span>
    </p>
  );
}
