'use client';

import { Plus, X } from 'lucide-react';
import { useActionState, useEffect, useEffectEvent, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { createLink } from '@/lib/links/actions';
import { LINK_TITLE_MAX } from '@/lib/validation/link';

// ui.md → Add-link dialog. A native <dialog> opened with showModal() traps focus and closes on
// Escape; focus goes back to the "Add link" button when it closes.
export function AddLinkDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  // A new key per opening gives a fresh, empty form with no leftover errors.
  const [formKey, setFormKey] = useState(0);

  function open() {
    setFormKey((key) => key + 1);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  return (
    <>
      <Button ref={triggerRef} size="lg" fullWidth leftIcon={<Plus aria-hidden="true" strokeWidth={2.25} />} onClick={open}>
        Add link
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby="add-link-title"
        onClose={() => triggerRef.current?.focus()}
        className="m-auto w-[calc(100%-32px)] max-w-[440px] rounded-3xl bg-white p-6 text-ink shadow-pop backdrop:bg-black/45"
      >
        <AddLinkForm key={formKey} onCreated={close} onClose={close} />
      </dialog>
    </>
  );
}

type AddLinkFormProps = {
  onCreated: () => void;
  onClose: () => void;
};

function AddLinkForm({ onCreated, onClose }: AddLinkFormProps) {
  const [state, formAction, pending] = useActionState(createLink, null);
  // Controlled, so a failed attempt keeps what was typed (React resets uncontrolled fields).
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);

  const errors = state?.ok === false ? state.fieldErrors : undefined;
  const formError = state?.ok === false ? state.formError : undefined;

  const handleCreated = useEffectEvent(onCreated);

  // Runs once per server response, not on every parent render.
  useEffect(() => {
    if (state?.ok) {
      handleCreated();
      return;
    }
    // Move focus to the first field that needs fixing.
    if (state?.fieldErrors?.title) titleRef.current?.focus();
    else if (state?.fieldErrors?.url) urlRef.current?.focus();
  }, [state]);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="add-link-title" className="m-0 font-display text-2xl font-extrabold tracking-[-0.02em]">
          Add link
        </h2>
        <IconButton label="Close" icon={<X aria-hidden="true" />} onClick={onClose} />
      </div>

      {formError ? (
        <p role="alert" className="m-0 rounded-xl bg-berry/8 px-4 py-3 text-sm font-medium text-berry">
          {formError}
        </p>
      ) : null}

      <Input
        ref={titleRef}
        label="Title"
        name="title"
        placeholder="My YouTube channel"
        maxLength={LINK_TITLE_MAX}
        autoComplete="off"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        error={errors?.title?.[0]}
      />
      <Input
        ref={urlRef}
        label="URL"
        name="url"
        type="url"
        inputMode="url"
        placeholder="https://"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        error={errors?.url?.[0]}
      />

      <Button type="submit" size="lg" fullWidth disabled={pending}>
        Add link
      </Button>
    </form>
  );
}
