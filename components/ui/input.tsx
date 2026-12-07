import { useId, type ComponentProps, type ReactNode } from 'react';

type InputProps = Omit<ComponentProps<'input'>, 'prefix'> & {
  label: string;
  /** Inline, non-editable text before the value, e.g. "linkbase.to/". */
  prefix?: ReactNode;
  hint?: string;
  /** Replaces the hint and marks the field invalid. */
  error?: string;
};

// docs/ui.md → Input: filled field, white with the green focus ring when focused.
export function Input({ label, prefix, hint, error, id, className = '', ...inputProps }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const message = error ?? hint;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={inputId} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <div
        className={`flex h-13 items-center rounded-xl border px-4 transition-[background-color,border-color,box-shadow] duration-150 ease-[ease] focus-within:bg-white focus-within:shadow-focus motion-reduce:transition-none ${
          error
            ? 'border-berry bg-white'
            : 'border-transparent bg-gray-100 focus-within:border-gray-300'
        }`}
      >
        {prefix ? <span className="whitespace-nowrap text-gray-600">{prefix}</span> : null}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:font-normal placeholder:text-gray-400"
          {...inputProps}
        />
      </div>
      {message ? (
        <p id={messageId} className={`m-0 text-xs ${error ? 'text-berry' : 'text-gray-600'}`}>
          {message}
        </p>
      ) : null}
    </div>
  );
}
