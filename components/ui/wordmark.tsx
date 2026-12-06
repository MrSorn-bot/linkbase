import Link from 'next/link';

type WordmarkProps = {
  href?: string;
  className?: string;
};

// There is no logo file: the brand renders as the type wordmark (docs/design-system.md).
export function Wordmark({ href = '/', className = '' }: WordmarkProps) {
  return (
    <Link
      href={href}
      className={`rounded-lg font-display font-black tracking-[-0.02em] no-underline focus-visible:shadow-focus focus-visible:outline-none ${className}`}
    >
      Linkbase
    </Link>
  );
}
