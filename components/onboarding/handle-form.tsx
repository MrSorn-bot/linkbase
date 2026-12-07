'use client';

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { checkHandleAvailability, claimHandle } from '@/lib/handle/actions';
import { HANDLE_MAX, HANDLE_TAKEN, handleSchema } from '@/lib/validation/handle';

type HandleFormProps = {
  value: string;
  onValueChange: (value: string) => void;
  /** The handle already saved, when the user came back with "Change username". */
  savedHandle: string | null;
  suggestions: string[];
  /** Continue with the saved handle unchanged: nothing to save. */
  onUnchanged: () => void;
};

type Availability = { handle: string; available: boolean };

const HINT = '3–30 characters: lowercase letters, numbers, hyphens and underscores.';
const CHECK_DELAY_MS = 300;

export function HandleForm({ value, onValueChange, savedHandle, suggestions, onUnchanged }: HandleFormProps) {
  const [state, formAction, pending] = useActionState(claimHandle, null);
  // The user's own saved handle is available to them without asking the server.
  const [availability, setAvailability] = useState<Availability | null>(
    savedHandle ? { handle: savedHandle, available: true } : null,
  );
  const [submittedValue, setSubmittedValue] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latestValueRef = useRef(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  // A rejected submit (e.g. taken a moment ago by someone else) moves focus back to the field.
  useEffect(() => {
    if (state?.ok === false) inputRef.current?.focus();
  }, [state]);

  // Derived from the current value; nothing here is stored in state.
  const format = value ? handleSchema.safeParse(value) : null;
  const handle = format?.success ? format.data : null;
  const checked = handle !== null && availability?.handle === handle ? availability : null;
  const serverError =
    state?.ok === false && submittedValue === value
      ? (state.fieldErrors?.handle?.[0] ?? state.formError)
      : undefined;

  let error: string | undefined;
  let success: string | undefined;
  if (format && !format.success) error = format.error.issues[0]?.message;
  else if (serverError) error = serverError;
  else if (checked && !checked.available) error = HANDLE_TAKEN;
  else if (checked) success = `linkbase.to/${checked.handle} is available`;

  const canSubmit = Boolean(checked?.available) && !serverError && !pending;

  // Validate the format right away; ask the server about availability once typing pauses.
  // Answers for a value the user has since changed are ignored.
  function updateValue(next: string) {
    onValueChange(next);
    latestValueRef.current = next;
    clearTimeout(timerRef.current);
    if (!handleSchema.safeParse(next).success) return;

    timerRef.current = setTimeout(() => {
      startTransition(async () => {
        const result = await checkHandleAvailability(next);
        if (latestValueRef.current !== next || !result.ok) return;
        setAvailability(result.data);
      });
    }, CHECK_DELAY_MS);
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    updateValue(event.target.value.toLowerCase());
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (handle !== null && handle === savedHandle) {
      event.preventDefault();
      onUnchanged();
      return;
    }
    setSubmittedValue(value);
  }

  return (
    <>
      <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <Input
          ref={inputRef}
          label="Username"
          name="handle"
          prefix="linkbase.to/"
          placeholder="yourname"
          value={value}
          onChange={onChange}
          maxLength={HANDLE_MAX}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          hint={HINT}
          error={error}
          success={success}
          reserveMessageSpace
          className="gap-2"
        />
        <Button type="submit" size="lg" fullWidth disabled={!canSubmit}>
          Continue
        </Button>
      </form>

      {suggestions.length > 0 ? (
        <div className="flex flex-col gap-2.5">
          <span className="text-[13px] font-semibold text-gray-600">Try one of these</span>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <Button key={suggestion} variant="secondary" size="sm" onClick={() => updateValue(suggestion)}>
                {suggestion}
              </Button>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
