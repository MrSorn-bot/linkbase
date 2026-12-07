import type { NextAuthConfig } from 'next-auth';

// Shared config with no database imports, so proxy.ts can use it (auth.md §3).
// The Credentials provider, which needs MongoDB, is added in ./index.ts.
export const authConfig = {
  providers: [],
  pages: { signIn: '/login' }, // app/(auth)/login, see routing.md
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) token.id = user.id; // user is only present on sign-in
      return token;
    },
    session({ session, token }) {
      if (typeof token.id === 'string') session.user.id = token.id;
      return session;
    },
  },
} satisfies NextAuthConfig;
