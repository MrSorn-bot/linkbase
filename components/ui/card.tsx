import type { ComponentProps } from 'react';

type CardElevation = 'shadow' | 'bordered' | 'flat';
type CardPadding = 'none' | 'sm' | 'md' | 'lg';

type CardProps = ComponentProps<'div'> & {
  elevation?: CardElevation;
  padding?: CardPadding;
};

// docs/ui.md → Card: white rounded surface, radius always 24px.
const elevationClasses: Record<CardElevation, string> = {
  shadow: 'shadow-card',
  bordered: 'border border-gray-200',
  flat: '',
};

const paddingClasses: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export function Card({ elevation = 'shadow', padding = 'md', className = '', ...props }: CardProps) {
  return (
    <div
      className={`rounded-3xl bg-white ${elevationClasses[elevation]} ${paddingClasses[padding]} ${className}`}
      {...props}
    />
  );
}
