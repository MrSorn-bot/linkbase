import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'green' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonOwnProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
  children: ReactNode;
};

type ButtonAsButtonProps = ButtonOwnProps &
  Omit<ComponentProps<'button'>, keyof ButtonOwnProps> & { href?: undefined };

type ButtonAsLinkProps = ButtonOwnProps &
  Omit<ComponentProps<typeof Link>, keyof ButtonOwnProps> & { href: string };

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;

// docs/ui.md → Button
const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-black text-white hover:bg-gray-700',
  secondary: 'bg-gray-100 text-ink hover:bg-gray-200',
  green: 'bg-green text-white hover:bg-kale',
  outline: 'border border-gray-300 bg-white text-ink hover:bg-gray-50',
  ghost: 'bg-transparent text-ink hover:bg-gray-100',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-base',
  lg: 'h-14 px-7 text-lg',
};

const baseClasses =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap ' +
  'transition-[background-color,color,border-color,scale] duration-150 ease-[ease] active:scale-[.98] ' +
  'focus-visible:shadow-focus focus-visible:outline-none ' +
  'disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100 ' +
  'motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg]:size-[1.1em]';

type LinkRestProps = Omit<ButtonAsLinkProps, keyof ButtonOwnProps>;
type ButtonRestProps = Omit<ButtonAsButtonProps, keyof ButtonOwnProps>;

export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    leftIcon,
    rightIcon,
    className = '',
    children,
    ...rest
  } = props;

  const classes = [
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {leftIcon}
      {children}
      {rightIcon}
    </>
  );

  // Rest props of a union lose the `href` discriminant, so narrow on it and restore the type.
  if (rest.href !== undefined) {
    return (
      <Link {...(rest as LinkRestProps)} className={classes}>
        {content}
      </Link>
    );
  }

  const { type = 'button', ...buttonProps } = rest as ButtonRestProps;
  return (
    <button {...buttonProps} type={type} className={classes}>
      {content}
    </button>
  );
}
