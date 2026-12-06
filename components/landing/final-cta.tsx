import { Button } from '@/components/ui/button';

export function FinalCta() {
  return (
    <section className="bg-grape px-[clamp(20px,4vw,32px)] py-[clamp(64px,9vw,104px)] text-center text-white">
      <div className="mx-auto flex max-w-[720px] flex-col items-center gap-5">
        <h2 className="m-0 font-display text-[clamp(34px,5.5vw,56px)] leading-[1.05] font-black tracking-[-0.02em]">
          Your links, one place. Live in a minute.
        </h2>
        <p className="m-0 text-lg text-white/85">Claim your handle before someone else does.</p>
        {/* ui.md has no `white` variant; `outline` is the closest (see plan, open questions). */}
        <Button href="#signup" variant="outline" size="lg" className="mt-1">
          Claim your Linkbase
        </Button>
      </div>
    </section>
  );
}
