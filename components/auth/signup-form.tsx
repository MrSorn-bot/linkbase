'use client';

import Link from 'next/link';
import { useActionState, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { signUp } from '@/lib/auth/actions';
import { PASSWORD_MIN } from '@/lib/validation/auth';

export function SignupForm() {
  const [state, formAction, pending] = useActionState(signUp, null);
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
    else if (state.fieldErrors?.password) passwordRef.current?.focus();
  }, [state]);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      {formError ? (
        <p role="alert" className="m-0 rounded-xl bg-berry/8 px-4 py-3 text-sm font-medium text-berry">
          {formError}
        </p>
      ) : null}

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
        autoComplete="new-password"
        required
        minLength={PASSWORD_MIN}
        hint={`At least ${PASSWORD_MIN} characters`}
        error={errors?.password?.[0]}
      />

      <Button type="submit" size="lg" fullWidth disabled={pending}>
        {pending ? 'Creating your account…' : 'Create account'}
      </Button>

      <p className="m-0 text-center text-sm text-gray-600">
        Already have an account?{' '}
        <Link href="/login" className="rounded font-semibold text-ink underline-offset-2 hover:underline focus-visible:shadow-focus focus-visible:outline-none">
          Log in
        </Link>
      </p>
    </form>
  );
}
