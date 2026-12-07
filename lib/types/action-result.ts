// errors-and-validation.md §3
export type ActionResult<TData = void, TField extends string = string> =
  | { ok: true; data: TData }
  | {
      ok: false;
      fieldErrors?: Partial<Record<TField, string[]>>; // shown under each field
      formError?: string; // shown above the form
    };
