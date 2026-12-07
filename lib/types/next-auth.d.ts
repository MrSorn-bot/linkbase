import type { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: { id: string } & DefaultSession['user'];
  }
}

// next-auth/jwt re-exports JWT from @auth/core, so augment it there.
declare module '@auth/core/jwt' {
  interface JWT {
    id?: string;
  }
}
