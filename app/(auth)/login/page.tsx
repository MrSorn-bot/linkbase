import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { LoginForm } from '@/components/auth/login-form';
import { Card } from '@/components/ui/card';
import { getSessionUser } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: 'Log in · Linkbase',
};

export default function LoginPage({ searchParams }: PageProps<'/login'>) {
  return (
    <Card padding="lg" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="m-0 font-display text-3xl leading-[1.2] font-extrabold tracking-[-0.02em]">
          Welcome back
        </h1>
        <p className="m-0 text-gray-600">Log in to manage your links.</p>
      </div>
      {/* Reads the session and the URL, so it streams in behind the static card. */}
      <Suspense fallback={<FormFallback />}>
        <LoginGate searchParams={searchParams} />
      </Suspense>
    </Card>
  );
}

async function LoginGate({ searchParams }: Pick<PageProps<'/login'>, 'searchParams'>) {
  const [user, params] = await Promise.all([getSessionUser(), searchParams]);
  if (user) redirect('/dashboard');

  const callbackUrl = typeof params.callbackUrl === 'string' ? params.callbackUrl : undefined;
  return <LoginForm callbackUrl={callbackUrl} />;
}

function FormFallback() {
  return <div aria-hidden="true" className="h-[312px]" />;
}
