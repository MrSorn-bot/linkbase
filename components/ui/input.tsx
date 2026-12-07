import { Check, CircleAlert } from 'lucide-react';
import { useId, type ComponentProps, type ReactNode } from 'react';

type InputProps = Omit<ComponentProps<'input'>, 'prefix'> & {
  label: string;
  /** Inline, non-editable text before the value, e.g. "linkbase.to/". */
  prefix?: ReactNode;
  hint?: string;
  /** Replaces the hint and marks the field invalid. */
  error?: string;
  /** Replaces the hint with a confirmation, e.g. "linkbase.to/name is available". */
  success?: string;
  /** Keep the message row's height when it's empty, so content below doesn't jump. */
  reserveMessageSpace?: boolean;
};

// docs/ui.md → Input: filled field, white with the green focus ring when focused.
export function Input({
  label,
  prefix,
  hint,
  error,
  success,
  reserveMessageSpace = false,
  id,
  className = '',
  ...inputProps
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const message = error ?? success ?? hint;
  const tone = error ? 'error' : success ? 'success' : 'hint';
  // A live region must exist before its text changes, so keep it mounted when reserving space.
  const showMessageRow = Boolean(message) || reserveMessageSpace;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={inputId} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <div
        className={`flex h-13 items-center rounded-xl border px-4 transition-[background-color,border-color,box-shadow] duration-150 ease-[ease] focus-within:bg-white focus-within:shadow-focus motion-reduce:transition-none ${
          error
            ? 'border-berry bg-white'
            : success
              ? 'border-gray-300 bg-gray-100 focus-within:bg-white'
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
      {showMessageRow ? (
        <p
          id={messageId}
          aria-live={reserveMessageSpace ? 'polite' : undefined}
          className={`m-0 flex min-h-[18px] items-center gap-1.5 text-xs leading-[18px] [&_svg]:size-3.5 [&_svg]:shrink-0 ${
            tone === 'error'
              ? 'font-semibold text-berry'
              : tone === 'success'
                ? 'font-semibold text-kale'
                : 'text-gray-600'
          }`}
        >
          {tone === 'error' ? <CircleAlert aria-hidden="true" strokeWidth={2.5} /> : null}
          {tone === 'success' ? <Check aria-hidden="true" strokeWidth={3} className="text-green" /> : null}
          {message}
        </p>
      ) : null}
    </div>
  );
}
