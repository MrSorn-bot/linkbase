type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

type AvatarProps = {
  /** Used for the initial and, unless decorative, the accessible name. */
  name: string;
  size?: AvatarSize;
  /** Set when a parent (e.g. a labelled button) already names it. */
  decorative?: boolean;
  className?: string;
};

// docs/ui.md → Avatar. Initial fallback in the mockups' cobalt fill (7.1:1 with white).
const sizeClasses: Record<AvatarSize, string> = {
  xs: 'size-8 text-[13px]',
  sm: 'size-11 text-base',
  md: 'size-16 text-[22px]',
  lg: 'size-24 text-[34px]',
  xl: 'size-32 text-[46px]',
};

export function Avatar({ name, size = 'md', decorative = false, className = '' }: AvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  return (
    <span
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative ? true : undefined}
      className={`grid shrink-0 place-items-center rounded-full bg-cobalt font-display font-extrabold text-white ${sizeClasses[size]} ${className}`}
    >
      {initial}
    </span>
  );
}
