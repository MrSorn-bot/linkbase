import { Button } from '@/components/ui/button';
import { Wordmark } from '@/components/ui/wordmark';

// Unknown or invalid handle (ui.md → Public profile; the 404 design is TBD, so this stays plain).
export default function ProfileNotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center gap-4 bg-gray-100 px-5 py-16 text-center">
      <Wordmark className="text-[22px] text-ink" />
      <h1 className="m-0 font-display text-2xl leading-[1.2] font-extrabold tracking-[-0.02em]">
        This page doesn&apos;t exist
      </h1>
      <p className="m-0 max-w-[400px] text-gray-600">
        The link may be broken, or the page may have been removed.
      </p>
      <Button href="/">Go to Linkbase</Button>
    </main>
  );
}
