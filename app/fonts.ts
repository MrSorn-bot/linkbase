import { Figtree, Hanken_Grotesk } from 'next/font/google';

// Both are variable fonts, so every weight the design system uses (400–900) is included.
// The Tailwind tokens --font-display / --font-sans (globals.css) point at these variables;
// they can't share a name, or the theme variable would reference itself.
export const display = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-hanken-grotesk',
});

export const sans = Figtree({
  subsets: ['latin'],
  variable: '--font-figtree',
});
