import { Button } from '@/components/ui/button';
import { Wordmark } from '@/components/ui/wordmark';

import { ClaimHandleForm } from './claim-handle-form';
import { PhonePreview } from './phone-preview';

export function Hero() {
  return (
    <section className="bg-chartreuse px-[clamp(20px,4vw,32px)] pb-[clamp(56px,8vw,96px)]">
      <div className="mx-auto max-w-[1120px]">
        <header className="flex flex-wrap items-center justify-between gap-3 py-5">
          <Wordmark href="#top" className="text-[26px] text-ink" />
          <nav aria-label="Account" className="flex items-center gap-2">
            <Button href="/login" variant="ghost" className="px-4">
              Log in
            </Button>
            <Button href="#signup">Sign up free</Button>
          </nav>
        </header>

        <div className="flex flex-wrap items-center gap-12 pt-[clamp(24px,5vw,56px)]">
          <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
            <h1 className="m-0 font-display text-[clamp(42px,6vw,64px)] leading-[1.05] font-black tracking-[-0.02em]">
              One link for everything you share.
            </h1>
            <p className="m-0 max-w-[520px] text-[clamp(17px,2vw,20px)] leading-normal text-gray-700">
              Put your videos, courses, newsletter and socials behind a single link. Pick a handle,
              add your links, and share it anywhere.
            </p>
            <ClaimHandleForm />
            <p className="m-0 text-sm font-normal text-gray-700">
              Free forever on the core plan. No card needed.
            </p>
          </div>
          <PhonePreview />
        </div>
      </div>
    </section>
  );
}
