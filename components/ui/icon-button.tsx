import type { ComponentProps, ReactNode } from 'react';

type IconButtonVariant = 'soft' | 'solid' | 'white' | 'ghost';
type IconButtonSize = 'sm' | 'md' | 'lg';

type IconButtonProps = Omit<ComponentProps<'button'>, 'children' | 'aria-label'> & {
  /** Accessible name, required: the button has no visible text. Include the item name. */
  label: string;
  icon: ReactNode;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
};

// docs/ui.md → IconButton: circular, icon only.
const variantClasses: Record<IconButtonVariant, string> = {
  soft: 'bg-gray-100 text-ink hover:bg-gray-200',
  solid: 'bg-ink text-white hover:bg-gray-700',
  white: 'bg-white text-ink shadow-sm hover:bg-gray-50',
  ghost: 'bg-transparent text-gray-600 hover:bg-gray-100 hover:text-ink',
};

const sizeClasses: Record<IconButtonSize, string> = {
  sm: 'size-8 [&_svg]:size-4',
  md: 'size-11 [&_svg]:size-5',
  lg: 'size-[52px] [&_svg]:size-[22px]',
};

export function IconButton({
  label,
  icon,
  variant = 'soft',
  size = 'md',
  type = 'button',
  className = '',
  ...rest
}: IconButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      aria-label={label}
      className={`inline-grid shrink-0 cursor-pointer place-items-center rounded-full transition-[background-color,color,scale] duration-150 ease-[ease] active:scale-[.94] focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none motion-reduce:active:scale-100 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {icon}
    </button>
  );
}
