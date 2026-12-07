'use client';

import { Link2, Pencil, Trash2 } from 'lucide-react';
import { useActionState, useEffect, useEffectEvent, useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import type { MyLink } from '@/lib/db/queries/links';
import { deleteLink, updateLink } from '@/lib/links/actions';
import { linkDomain } from '@/lib/links/format';
import { LINK_TITLE_MAX } from '@/lib/validation/link';

export type LinkRowMode = 'view' | 'edit' | 'confirm';

type LinkRowProps = {
  link: MyLink;
  mode: LinkRowMode;
  onEdit: () => void;
  onAskDelete: () => void;
  /** Back to the plain row: after Cancel, a saved edit or a delete. */
  onDone: () => void;
};

// ui.md → LinkRow: view, editing and confirm-delete states.
export function LinkRow({ link, mode, onEdit, onAskDelete, onDone }: LinkRowProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-xs transition-shadow duration-150 hover:shadow-sm motion-reduce:transition-none">
      {mode === 'edit' ? (
        <EditLinkForm link={link} onDone={onDone} />
      ) : mode === 'confirm' ? (
        <ConfirmDelete link={link} onCancel={onDone} />
      ) : (
        <div className="flex items-center gap-3 p-3">
          <span className="hidden size-[52px] shrink-0 place-items-center rounded-xl bg-gray-100 text-gray-600 min-[700px]:grid">
            <Link2 aria-hidden="true" className="size-[22px]" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="m-0 truncate text-base leading-[1.2] font-bold">{link.title}</p>
            <p className="m-0 mt-1 truncate text-sm text-gray-500">{linkDomain(link.url)}</p>
          </div>
          <IconButton variant="ghost" label={`Edit ${link.title}`} icon={<Pencil aria-hidden="true" />} onClick={onEdit} />
          <IconButton variant="ghost" label={`Delete ${link.title}`} icon={<Trash2 aria-hidden="true" />} onClick={onAskDelete} />
        </div>
      )}
    </div>
  );
}

function EditLinkForm({ link, onDone }: { link: MyLink; onDone: () => void }) {
  const [state, formAction, pending] = useActionState(updateLink, null);
  const [title, setTitle] = useState(link.title);
  const [url, setUrl] = useState(link.url);

  const errors = state?.ok === false ? state.fieldErrors : undefined;
  const formError = state?.ok === false ? state.formError : undefined;

  const handleSaved = useEffectEvent(onDone);

  useEffect(() => {
    if (state?.ok) handleSaved();
  }, [state]);

  return (
    <form action={formAction} noValidate aria-label={`Edit ${link.title}`} className="flex flex-col gap-3 p-4">
      <input type="hidden" name="id" value={link.id} />
      {formError ? (
        <p role="alert" className="m-0 text-sm font-semibold text-berry">
          {formError}
        </p>
      ) : null}
      <Input
        label="Title"
        name="title"
        maxLength={LINK_TITLE_MAX}
        autoComplete="off"
        autoFocus
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        error={errors?.title?.[0]}
      />
      <Input
        label="URL"
        name="url"
        type="url"
        inputMode="url"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        error={errors?.url?.[0]}
      />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" size="sm" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          Save
        </Button>
      </div>
    </form>
  );
}

function ConfirmDelete({ link, onCancel }: { link: MyLink; onCancel: () => void }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function confirm() {
    startTransition(async () => {
      const result = await deleteLink(link.id);
      // On success the row disappears when the list re-renders.
      if (!result.ok) setError(result.formError ?? 'Could not delete this link');
    });
  }

  return (
    <div
      role="alertdialog"
      aria-label={`Delete ${link.title}`}
      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
    >
      <p className="m-0 min-w-0 text-[15px]">
        Delete <b className="break-words">{link.title}</b>? This can&apos;t be undone.
        {error ? (
          <span role="alert" className="mt-1 block text-sm font-semibold text-berry">
            {error}
          </span>
        ) : null}
      </p>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" autoFocus onClick={onCancel}>
          Cancel
        </Button>
        <button
          type="button"
          onClick={confirm}
          disabled={pending}
          className="inline-flex h-9 cursor-pointer items-center rounded-full bg-berry px-4 text-sm font-semibold text-white transition-[background-color,scale] duration-150 hover:bg-berry/90 active:scale-[.98] focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
