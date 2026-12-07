'use client';

import Link from 'next/link';
import { useActionState, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { logIn } from '@/lib/auth/actions';

type LoginFormProps = {
  callbackUrl?: string;
};

export function LoginForm({ callbackUrl }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(logIn, null);
  // Controlled, so a failed attempt keeps the email (React resets uncontrolled fields).
  const [email, setEmail] = useState('');
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const errors = state?.ok === false ? state.fieldErrors : undefined;
  const formError = state?.ok === false ? state.formError : undefined;

  // Move focus to the first field that needs fixing.
  useEffect(() => {
    if (state?.ok !== false) return;
    if (state.fieldErrors?.email) emailRef.current?.focus();
    else passwordRef.current?.focus();
  }, [state]);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      {formError ? (
        <p role="alert" className="m-0 rounded-xl bg-berry/8 px-4 py-3 text-sm font-medium text-berry">
          {formError}
        </p>
      ) : null}
      {callbackUrl ? <input type="hidden" name="callbackUrl" value={callbackUrl} /> : null}

      <Input
        ref={emailRef}
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={errors?.email?.[0]}
      />
      <Input
        ref={passwordRef}
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={errors?.password?.[0]}
      />

      <Button type="submit" size="lg" fullWidth disabled={pending}>
        {pending ? 'Logging in…' : 'Log in'}
      </Button>

      <p className="m-0 text-center text-sm text-gray-600">
        New to Linkbase?{' '}
        <Link href="/signup" className="rounded font-semibold text-ink underline-offset-2 hover:underline focus-visible:shadow-focus focus-visible:outline-none">
          Sign up
        </Link>
      </p>
    </form>
  );
}
