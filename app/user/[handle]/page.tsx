import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { JoinBanner } from '@/components/profile/join-banner';
import { ProfileHeader } from '@/components/profile/profile-header';
import { ProfileLinkButton } from '@/components/profile/profile-link-button';
import { ShareProfileButton } from '@/components/profile/share-profile-button';
import { Wordmark } from '@/components/ui/wordmark';
import { getPublicProfile, type PublicProfile } from '@/lib/db/queries/profile';
import { handleSchema } from '@/lib/validation/handle';

type ProfileParams = PageProps<'/user/[handle]'>['params'];

/** Validates the URL segment, then reads the cached profile. Unknown or invalid → 404 UI. */
async function loadProfile(params: ProfileParams): Promise<PublicProfile> {
  const { handle } = await params;
  const parsed = handleSchema.safeParse(handle);
  if (!parsed.success) notFound();
  const profile = await getPublicProfile(parsed.data);
  if (!profile) notFound();
  return profile;
}

export async function generateMetadata({ params }: PageProps<'/user/[handle]'>): Promise<Metadata> {
  const { handle } = await params;
  const parsed = handleSchema.safeParse(handle);
  const profile = parsed.success ? await getPublicProfile(parsed.data) : null;
  return { title: profile ? `@${profile.handle} · Linkbase` : 'Page not found · Linkbase' };
}

// ui.md → Public profile. Public and read-only: no session, outside the proxy matcher.
// params is runtime data with Cache Components, so everything that depends on the handle
// streams inside <Suspense>; the shell (wordmark, footer) is prerendered.
// notFound() runs after the shell is sent, so the 404 UI is served with a 200 + noindex.
export default function PublicProfilePage({ params }: PageProps<'/user/[handle]'>) {
  return (
    <div className="min-h-dvh bg-gray-100 px-5 pt-4 pb-[200px]">
      <main className="mx-auto flex max-w-[580px] flex-col gap-7">
        <Suspense fallback={<ProfileFallback />}>
          <ProfileContent params={params} />
        </Suspense>
        <footer className="flex justify-center gap-2 text-[13px] font-medium text-gray-600">
          <Link href="/report" className="rounded px-0.5 py-1.5 text-gray-600 hover:text-ink">
            Report
          </Link>
          <span aria-hidden="true" className="py-1.5">
            ·
          </span>
          <Link href="/privacy" className="rounded px-0.5 py-1.5 text-gray-600 hover:text-ink">
            Privacy
          </Link>
        </footer>
      </main>
    </div>
  );
}

async function ProfileContent({ params }: { params: ProfileParams }) {
  const profile = await loadProfile(params);

  return (
    <>
      <div className="flex items-center justify-between">
        <Wordmark className="text-[22px] text-ink" />
        <ShareProfileButton handle={profile.handle} />
      </div>
      <ProfileHeader handle={profile.handle} />
      {profile.links.length > 0 ? (
        <section aria-label="Links">
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {profile.links.map((link) => (
              <li key={link.id}>
                <ProfileLinkButton link={link} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <JoinBanner handle={profile.handle} />
    </>
  );
}

/** Same footprint as the top row, header and two links, so the page doesn't jump. */
function ProfileFallback() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-7">
      <div className="flex items-center justify-between">
        <Wordmark className="text-[22px] text-ink" />
        <div className="size-11 rounded-full bg-white" />
      </div>
      <div className="flex flex-col items-center gap-4 pt-[clamp(8px,3vw,24px)]">
        <div className="size-24 rounded-full bg-gray-200" />
        <div className="h-7 w-40 rounded-full bg-gray-200" />
      </div>
      <div className="flex flex-col gap-4">
        <div className="h-[60px] rounded-2xl bg-white/70" />
        <div className="h-[60px] rounded-2xl bg-white/70" />
      </div>
    </div>
  );
}
