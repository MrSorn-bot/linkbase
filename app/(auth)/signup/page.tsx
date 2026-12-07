import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { SignupForm } from '@/components/auth/signup-form';
import { Card } from '@/components/ui/card';
import { getSessionUser } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: 'Sign up · Linkbase',
};

export default function SignupPage() {
  return (
    <Card padding="lg" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="m-0 font-display text-3xl leading-[1.2] font-extrabold tracking-[-0.02em]">
          Create your Linkbase
        </h1>
        <p className="m-0 text-gray-600">
          Sign up with your email. You&apos;ll pick your handle next.
        </p>
      </div>
      {/* Reads the session, so it streams in behind the static card. */}
      <Suspense fallback={<FormFallback />}>
        <SignupGate />
      </Suspense>
    </Card>
  );
}

async function SignupGate() {
  if (await getSessionUser()) redirect('/dashboard');
  return <SignupForm />;
}

function FormFallback() {
  return <div aria-hidden="true" className="h-[336px]" />;
}
