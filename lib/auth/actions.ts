'use server';

import { headers } from 'next/headers';
import { CredentialsSignin } from 'next-auth';

import { connectDB } from '@/lib/db/connect';
import { UserModel } from '@/lib/db/models/user';
import { checkRateLimit } from '@/lib/rate-limit/check-rate-limit';
import type { ActionResult } from '@/lib/types/action-result';
import {
  logInSchema,
  signUpSchema,
  type LogInInput,
  type SignUpInput,
} from '@/lib/validation/auth';
import { validationFailure } from '@/lib/validation/result';

import { RATE_LIMITED_CODE, signIn, signOut } from './index';
import { hashPassword } from './password';

const AFTER_AUTH_PATH = '/dashboard';
// A new account has no handle yet, so sign-up goes straight to onboarding.
const AFTER_SIGNUP_PATH = '/onboarding';
const EMAIL_TAKEN = 'An account with this email already exists';
const INVALID_LOGIN = 'Invalid email or password';
const TOO_MANY_ATTEMPTS = 'Too many attempts. Try again later.';

// security.md §3: sign-up attempts per client IP.
const SIGNUP_LIMIT = 5;
const SIGNUP_WINDOW_SECONDS = 60 * 60;

function isDuplicateKeyError(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && err.code === 11000;
}

// x-forwarded-for is only trustworthy behind a proxy that sets it (security.md §3, TBD per host).
async function getClientIp(): Promise<string> {
  const forwardedFor = (await headers()).get('x-forwarded-for');
  return forwardedFor?.split(',')[0]?.trim() || 'unknown';
}

// Only same-site relative paths, so callbackUrl can't become an open redirect (auth.md §7).
function safeRedirectPath(value: FormDataEntryValue | null): string {
  if (typeof value !== 'string' || !value.startsWith('/')) return AFTER_AUTH_PATH;
  const base = 'http://linkbase.invalid';
  const url = new URL(value, base);
  if (url.origin !== base) return AFTER_AUTH_PATH; // "//evil.com", "/\\evil.com"
  return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * Creates an account and signs the user in. No session check: signing up is how a
 * visitor gets one. The other steps follow data-mutations.md.
 */
export async function signUp(
  _prev: ActionResult<void, keyof SignUpInput> | null,
  formData: FormData,
): Promise<ActionResult<void, keyof SignUpInput>> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationFailure(parsed.error);
  const { email, password } = parsed.data;

  const { allowed } = await checkRateLimit(
    `signup:${await getClientIp()}`,
    SIGNUP_LIMIT,
    SIGNUP_WINDOW_SECONDS,
  );
  if (!allowed) return { ok: false, formError: TOO_MANY_ATTEMPTS };

  await connectDB();
  if (await UserModel.exists({ email })) {
    return { ok: false, fieldErrors: { email: [EMAIL_TAKEN] } };
  }

  try {
    await UserModel.create({ email, passwordHash: await hashPassword(password) });
  } catch (err) {
    // Two sign-ups with the same email at the same moment: the unique index decides.
    if (isDuplicateKeyError(err)) return { ok: false, fieldErrors: { email: [EMAIL_TAKEN] } };
    console.error({ where: 'signUp', error: err });
    throw new Error('signUp failed', { cause: err });
  }

  // Throws Next.js's redirect on success, so it stays outside any try/catch.
  await signIn('credentials', { email, password, redirectTo: AFTER_SIGNUP_PATH });
  return { ok: true, data: undefined };
}

export async function logIn(
  _prev: ActionResult<void, keyof LogInInput> | null,
  formData: FormData,
): Promise<ActionResult<void, keyof LogInInput>> {
  const parsed = logInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationFailure(parsed.error);

  try {
    await signIn('credentials', {
      ...parsed.data,
      redirectTo: safeRedirectPath(formData.get('callbackUrl')),
    });
  } catch (err) {
    // Expected: wrong credentials or rate limited. Anything else, including the success
    // redirect and database errors (CallbackRouteError), is rethrown.
    if (err instanceof CredentialsSignin) {
      return {
        ok: false,
        formError: err.code === RATE_LIMITED_CODE ? TOO_MANY_ATTEMPTS : INVALID_LOGIN,
      };
    }
    throw err;
  }
  return { ok: true, data: undefined };
}

export async function logOut(): Promise<void> {
  await signOut({ redirectTo: '/' });
}
