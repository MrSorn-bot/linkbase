'use client';

import { Check } from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

import { HandleForm } from './handle-form';
import { HandlePreview } from './handle-preview';

type OnboardingFlowProps = {
  /** The user's saved handle, or null before they've claimed one. */
  savedHandle: string | null;
  /** True right after a successful claim: show "You're all set". */
  claimed: boolean;
  suggestions: string[];
};

const titleClasses =
  'm-0 font-display text-[clamp(26px,4vw,30px)] leading-[1.2] font-extrabold tracking-[-0.02em]';

// The parent keys this by the saved handle, so a new claim remounts it in the success state.
export function OnboardingFlow({ savedHandle, claimed, suggestions }: OnboardingFlowProps) {
  const [editing, setEditing] = useState(!claimed);
  const [draft, setDraft] = useState(savedHandle ?? '');
  const done = savedHandle !== null && claimed && !editing;

  return (
    <div className="flex w-full max-w-[960px] flex-wrap items-center justify-center gap-12">
      <section aria-labelledby="onboarding-title" className="min-w-0 max-w-[520px] flex-[1_1_400px]">
        <Card padding="none" className="p-[clamp(24px,5vw,40px)]">
          {done ? (
            <div className="flex flex-col items-start gap-4">
              <span className="grid size-14 place-items-center rounded-full bg-green-bright text-green-ink">
                <Check aria-hidden="true" strokeWidth={2.5} className="size-[26px]" />
              </span>
              <h1 id="onboarding-title" className={titleClasses}>
                You&apos;re all set
              </h1>
              <p className="m-0 text-gray-600">
                Your page lives at <strong className="text-ink">linkbase.to/{savedHandle}</strong>. Add
                your first link to bring it to life.
              </p>
              <Button href="/dashboard" size="lg" fullWidth>
                Go to dashboard
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="self-center text-gray-600 underline hover:bg-transparent hover:text-ink"
                onClick={() => {
                  setDraft(savedHandle);
                  setEditing(true);
                }}
              >
                Change username
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2.5">
                <Badge variant="green" size="sm" className="self-start">
                  Account created
                </Badge>
                <h1 id="onboarding-title" className={titleClasses}>
                  Welcome to Linkbase!
                </h1>
                <p className="m-0 text-gray-600">
                  Choose your Linkbase username. It becomes the address people visit. You can always
                  change it later.
                </p>
              </div>
              <HandleForm
                value={draft}
                onValueChange={setDraft}
                savedHandle={savedHandle}
                suggestions={suggestions}
                onUnchanged={() => setEditing(false)}
              />
            </div>
          )}
        </Card>
      </section>

      <HandlePreview handle={done ? savedHandle : draft} />
    </div>
  );
}
