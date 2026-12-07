import 'server-only';

import NextAuth, { CredentialsSignin } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

import { connectDB } from '@/lib/db/connect';
import { UserModel } from '@/lib/db/models/user';
import { checkRateLimit, resetRateLimit } from '@/lib/rate-limit/check-rate-limit';
import { logInSchema } from '@/lib/validation/auth';

import { authConfig } from './config';
import { getDummyHash, verifyPassword } from './password';

// security.md §3: sign-in attempts per email. Checked here, so it covers both the logIn
// Server Action and a direct POST to /api/auth/callback/credentials.
const LOGIN_LIMIT = 5;
const LOGIN_WINDOW_SECONDS = 15 * 60;

export const RATE_LIMITED_CODE = 'rate_limited';

// Codes end up in the URL when sign-in fails outside a Server Action, so they never say
// whether the email or the password was wrong.
class InvalidCredentialsError extends CredentialsSignin {
  code = 'invalid_credentials';
}

class TooManyAttemptsError extends CredentialsSignin {
  code = RATE_LIMITED_CODE;
}

export const { auth, handlers, signIn, signOut } = NextAuth({
  ...authConfig,
  session: { strategy: 'jwt' },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = logInSchema.safeParse(credentials);
        if (!parsed.success) throw new InvalidCredentialsError();
        const { email, password } = parsed.data;

        // Every attempt counts; a successful login clears the counter.
        const rateKey = `login:${email}`;
        const { allowed } = await checkRateLimit(rateKey, LOGIN_LIMIT, LOGIN_WINDOW_SECONDS);
        if (!allowed) throw new TooManyAttemptsError();

        await connectDB();
        const user = await UserModel.findOne({ email })
          .select({ email: 1, passwordHash: 1 })
          .lean();

        if (!user) {
          await verifyPassword(password, await getDummyHash()); // same timing as a wrong password
          throw new InvalidCredentialsError();
        }
        if (!(await verifyPassword(password, user.passwordHash))) {
          throw new InvalidCredentialsError();
        }

        await resetRateLimit(rateKey);
        return { id: String(user._id), email: user.email };
      },
    }),
  ],
});
