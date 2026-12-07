import Form from 'next/form';

import { Button } from '@/components/ui/button';

// GET form: submitting goes to /signup?handle=<handle>. Signup asks for no username; the
// handle param is kept for onboarding, which lowercases it and checks it's unique.
export function ClaimHandleForm() {
  return (
    <Form
      id="signup"
      action="/signup"
      className="mt-2 flex max-w-[560px] scroll-mt-6 flex-wrap gap-2.5"
    >
      <label className="flex h-14 min-w-0 flex-[999_1_260px] cursor-text items-center rounded-xl border border-gray-300 bg-white px-[18px] transition-shadow duration-150 focus-within:shadow-focus motion-reduce:transition-none">
        <span className="whitespace-nowrap text-gray-600">linkbase.to/</span>
        <input
          type="text"
          name="handle"
          placeholder="yourname"
          aria-label="Choose your handle"
          required
          minLength={3}
          maxLength={30}
          pattern="[A-Za-z0-9_\-]+"
          title="3–30 characters: letters, numbers, - and _"
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          className="h-full min-w-0 flex-1 bg-transparent pl-0.5 text-base text-ink outline-none placeholder:text-gray-400"
        />
      </label>
      <Button type="submit" size="lg" className="flex-auto">
        Claim your Linkbase
      </Button>
    </Form>
  );
}
