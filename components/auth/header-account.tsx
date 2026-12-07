import { Button } from '@/components/ui/button';
import { getSessionUser } from '@/lib/auth/session';

import { UserMenu } from './user-menu';

// Reads the session, so render it inside <Suspense> (see HeaderAccountFallback).
export async function HeaderAccount() {
  const user = await getSessionUser();

  if (user) return <UserMenu email={user.email} />;

  return (
    <nav aria-label="Account" className="flex items-center gap-2">
      <Button href="/login" variant="ghost" className="px-4">
        Log in
      </Button>
      <Button href="/signup">Sign up free</Button>
    </nav>
  );
}

/** Same height as both states, so the header doesn't shift while the session loads. */
export function HeaderAccountFallback() {
  return <div aria-hidden="true" className="h-11 w-11" />;
}
