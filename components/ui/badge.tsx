import type { ComponentProps, ReactNode } from 'react';

type BadgeVariant = 'white' | 'dark' | 'green' | 'soft';
type BadgeSize = 'sm' | 'md';

type BadgeProps = Omit<ComponentProps<'span'>, 'children'> & {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: ReactNode;
};

// docs/ui.md → Badge: static pill chip, not interactive.
const variantClasses: Record<BadgeVariant, string> = {
  white: 'bg-white text-ink shadow-sm',
  dark: 'bg-ink text-white',
  green: 'bg-green-bright text-green-ink',
  soft: 'bg-gray-100 text-gray-600',
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'h-6 px-2.5 text-xs',
  md: 'h-[34px] px-4 text-sm',
};

export function Badge({ variant = 'soft', size = 'md', className = '', children, ...rest }: BadgeProps) {
  return (
    <span
      {...rest}
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full font-semibold whitespace-nowrap [&_svg]:size-[1em] ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {children}
    </span>
  );
}
