# Linkbase — Design System (engineering reference)

Reference for building Linkbase in **Next.js (App Router) + Tailwind CSS**. Every value comes from this design system: `tokens.json` (colours, type, spacing, radius, shadow, weights, leading, tracking, layout) and `components/bundle.css` (motion and component values). Anything the system does not define is marked **TBD**. Do not invent values.

> **Substitutions to confirm before shipping:** Hanken Grotesk (display) and Figtree (UI) stand in for a private display and UI face. Icons are Lucide. There is no logo file: the brand renders as the type wordmark **Linkbase**.

---

## 1. Fonts

| Role | Family | CSS variable | Fallback stack | Weights |
|---|---|---|---|---|
| Display (headlines, wordmark, avatar initials) | Hanken Grotesk | `--font-display` | `-apple-system, BlinkMacSystemFont, sans-serif` | 400–900 (used: 700, 800, 900) |
| UI / body | Figtree | `--font-sans` | `-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` | 300–900 (used: 400, 500, 600, 700) |

```ts
// app/fonts.ts
import { Hanken_Grotesk, Figtree } from 'next/font/google';

export const display = Hanken_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800', '900'],
  variable: '--font-display',
});
export const sans = Figtree({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-sans',
});
// <html className={`${display.variable} ${sans.variable}`}>
```

### Weights

| Token | Value | Tailwind | Use |
|---|---|---|---|
| `fw-regular` | 400 | `font-normal` | Body |
| `fw-medium` | 500 | `font-medium` | Meta, footer links |
| `fw-semibold` | 600 | `font-semibold` | Buttons, labels, tabs |
| `fw-bold` | 700 | `font-bold` | Link titles |
| `fw-extrabold` | 800 | `font-extrabold` | Headings, profile name |
| `fw-black` | 900 | `font-black` | Hero and feature display |

---

## 2. Colors

Hex values are the source of truth. The **Tailwind class** column uses the keys in the config below (`bg-*` shown; the same key works with `text-*`, `border-*`, `ring-*`).

### Neutrals (warm gray)

| Token | Hex | Tailwind class | Usage |
|---|---|---|---|
| `white` | `#ffffff` | `bg-white` | Cards, focused inputs, buttons on dark |
| `gray-50` | `#f7f7f5` | `bg-gray-50` | Sunken surface, hover surface |
| `gray-100` | `#efefed` | `bg-gray-100` | App and public-profile page background, secondary button, input at rest |
| `gray-200` | `#e5e5e2` | `bg-gray-200` | Hairline border, secondary-button hover |
| `gray-300` | `#d3d3ce` | `bg-gray-300` | Strong border, toggle track (off), avatar fallback |
| `gray-400` | `#a9a9a2` | `bg-gray-400` | Placeholder, inactive tab (large text only) |
| `gray-500` | `#76766f` | `bg-gray-500` | Secondary text (meta, input prefix) |
| `gray-600` | `#54544e` | `bg-gray-600` | Body-emphasis text, bios, hints |
| `gray-700` | `#3a3a35` | `bg-gray-700` | Primary-button hover, body on light colour blocks |
| `gray-900` | `#131311` | `bg-gray-900` | Reserved; no assigned use |
| `ink` | `#0e0e0e` | `bg-ink` | Primary text, near-black surfaces, active nav |
| `black` | `#000000` | `bg-black` | Promo bar, primary button, footer |

### Brand green

| Token | Hex | Tailwind class | Usage |
|---|---|---|---|
| `green-bright` | `#43e660` | `bg-green-bright` | Signature accent, green badge, wordmark on dark |
| `green` | `#1cb454` | `bg-green` | Action green: Upgrade, toggle on, focus ring base |
| `green-ink` | `#0d3b1c` | `bg-green-ink` | Text on green surfaces |
| `kale` | `#254f1a` | `bg-kale` | Green-button hover; success text on white |

### Marketing colour blocks (one solid per full-bleed section)

| Token | Hex | Tailwind class | Text on it | Used for |
|---|---|---|---|---|
| `chartreuse` | `#e9ef6b` | `bg-chartreuse` | ink | Landing hero |
| `cobalt` | `#0b4bd1` | `bg-cobalt` | white | Feature block, avatar fill in mockups |
| `berry` | `#7a1e2e` | `bg-berry` | white | FAQ section; also the **error** colour |
| `sage` | `#dce6cd` | `bg-sage` | ink | Feature block, icon tile |
| `grape` | `#612b9b` | `bg-grape` | white | Final CTA |
| `blush` | `#f3c6da` | `bg-blush` | ink | Feature block, icon tile |
| `mustard` | `#e0a82e` | `bg-mustard` | ink | Feature block |

### Semantic aliases

Use these names in components; they resolve to the palette above.

| Alias | Resolves to | Meaning |
|---|---|---|
| `text-primary` | `ink` | Default text |
| `text-secondary` | `gray-500` | Secondary text |
| `text-tertiary` | `gray-400` | Muted (large or placeholder only) |
| `text-on-dark` | `white` | Text on dark surfaces |
| `text-on-green` | `green-ink` | Text on green |
| `text-link` / `text-link-hover` | `ink` / `gray-600` | Links |
| `surface-page` | `gray-100` | App and profile background |
| `surface-card` | `white` | Card surface |
| `surface-sunken` | `gray-50` | Sunken area |
| `surface-inverse` | `black` | Promo bar, footer |
| `surface-hover` | `gray-50` | Hover surface |
| `border-subtle` | `gray-200` | Hairline border |
| `border-strong` | `gray-300` | Outline button, focused input |
| `border-focus` | `ink` | Focus border |
| `accent` / `accent-action` / `accent-ink` | `green-bright` / `green` / `green-ink` | Accent family |
| `btn-primary-bg` / `-fg` | `black` / `white` | Primary button |
| `btn-secondary-bg` / `-fg` | `gray-100` / `ink` | Secondary button |

### Tailwind config

```js
// tailwind.config.ts (v3) — or the same values under @theme in Tailwind v4
theme: {
  extend: {
    colors: {
      ink: '#0e0e0e',
      gray: { 50: '#f7f7f5', 100: '#efefed', 200: '#e5e5e2', 300: '#d3d3ce', 400: '#a9a9a2',
              500: '#76766f', 600: '#54544e', 700: '#3a3a35', 900: '#131311' },
      'green-bright': '#43e660', green: '#1cb454', 'green-ink': '#0d3b1c', kale: '#254f1a',
      chartreuse: '#e9ef6b', cobalt: '#0b4bd1', berry: '#7a1e2e', sage: '#dce6cd',
      grape: '#612b9b', blush: '#f3c6da', mustard: '#e0a82e',
    },
    fontFamily: {
      display: ['var(--font-display)', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      sans: ['var(--font-sans)', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
    },
  },
}
```

> `gray` here **replaces** Tailwind's default gray scale (keys 800 and 950 are not defined: **TBD**).

### Contrast (measured)

| Pair | Ratio | Verdict |
|---|---|---|
| ink on white / gray-100 | 19.3 / 16.8 | Pass |
| gray-600 on white / gray-100 | 7.6 / 6.6 | Pass |
| gray-500 on white | 4.6 | Pass (small text OK) |
| gray-500 on gray-100 | 4.0 | **Fails** for small text: use gray-600 on the page background |
| gray-400 on white | 2.4 | **Fails**: placeholders and large text only |
| white on green (`#1cb454`) | 2.7 | **Fails** (as in source): see Button notes in `ui.md` |
| green-ink on green-bright | 7.7 | Pass |
| white on cobalt / berry / grape / kale | 7.1 / 10.2 / 9.0 / 9.5 | Pass |
| berry on white (error text) | 10.2 | Pass |
| gray-300 toggle track vs white | 1.5 | **Fails** 3:1 non-text target (as in source) |

---

## 3. Type scale

Sizes come from the scale; each style below pairs a size with the line height, weight and tracking the system uses for it.

| Style | Size | Line height | Weight | Tracking | Family | Tailwind | Typical use |
|---|---|---|---|---|---|---|---|
| `text-display` | 84px | 1.05 | 900 | -0.02em | display | `font-display text-[84px] leading-[1.05] font-black tracking-tight` | Oversized display |
| `text-6xl` | 64px | 1.05 | 900 | -0.02em | display | `text-6xl leading-[1.05]` | Hero |
| `text-5xl` | 48px | 1.05 | 800 | -0.02em | display | `text-5xl` | Large marketing headline |
| `text-4xl` | 38px | 1.05 | 800 | -0.02em | display | `text-[38px]` | Feature headline (marketing feature text uses 40/900) |
| `text-3xl` | 30px | 1.2 | 800 | -0.02em | display | `text-3xl` | Admin panel heading ("Content") |
| `text-2xl` | 24px | 1.2 | 800 | -0.02em | display | `text-2xl` | Profile name, dialog title |
| `text-xl` | 20px | 1.4 | 600 | 0 | sans | `text-xl` | Defined; no assigned use |
| `text-lg` | 18px | 1.4 | 600 | 0 | sans | `text-lg` | Large buttons, tabs, accordion headers |
| `text-base` | 16px | 1.4 | 400 | 0 | sans | `text-base` | Body, inputs; link titles at 700 |
| `text-sm` | 14px | 1.4 | 500 | 0 | sans | `text-sm` | Meta line, small buttons, labels (600) |
| `text-xs` | 12px | 1.4 | 600 | 0 | sans | `text-xs` | Micro labels, nav labels, hints |

> Tailwind's default `text-4xl` is 36px and `text-3xl` is 30px: use `text-[38px]` for the 38px step, or override `fontSize` in the config.

### Line height and tracking tokens

| Token | Value | Tailwind | | Token | Value | Tailwind |
|---|---|---|---|---|---|---|
| `leading-tight` | 1.05 | `leading-[1.05]` | | `tracking-tight` | -0.02em | `tracking-[-0.02em]` |
| `leading-snug` | 1.2 | `leading-[1.2]` | | `tracking-normal` | 0 | `tracking-normal` |
| `leading-normal` | 1.4 | `leading-[1.4]` | | `tracking-wide` | 0.02em | `tracking-[0.02em]` |
| `leading-relaxed` | 1.6 | `leading-[1.6]` | | | | |

Responsive headlines in the mockups use `clamp()`: hero `clamp(42px, 6vw, 64px)`, section `clamp(32px, 5vw, 48px)`, panel heading `clamp(24px, 3vw, 30px)`.

**Convention:** display headlines use the display face, 800–900, tight tracking and leading, sentence case. Body uses Figtree 400–500 at leading-normal or leading-relaxed.

---

## 4. Spacing

4px base. Identical to Tailwind's default spacing scale, so no config is needed.

| Token | px | Tailwind | Typical use |
|---|---|---|---|
| `space-0` | 0 | `0` | — |
| `space-1` | 4 | `1` | Hairline gaps |
| `space-2` | 8 | `2` | Icon-to-label gap in buttons |
| `space-3` | 12 | `3` | Gap between link rows |
| `space-4` | 16 | `4` | Input side padding, gap between profile links |
| `space-5` | 20 | `5` | Button side padding (md), profile page side padding |
| `space-6` | 24 | `6` | Card padding (md), tabs gap, gap between dashboard regions |
| `space-8` | 32 | `8` | Card padding (lg), marketing side padding |
| `space-10` | 40 | `10` | Section spacing |
| `space-12` | 48 | `12` | Large spacing |
| `space-16` | 64 | `16` | Marketing spacing |
| `space-20` | 80 | `20` | Marketing spacing |
| `space-24` | 96 | `24` | Marketing section padding (source uses ~90px) |

### Layout widths

| Token | Value | Tailwind | Use |
|---|---|---|---|
| `container-max` | 1200px | `max-w-[1200px]` | General max container |
| `marketing-max` | 1120px | `max-w-[1120px]` | Marketing wrapper, with 32px side padding |
| `profile-max` | 580px | `max-w-[580px]` | Public link-page column (up to 620px) |
| `sidebar-width` | 96px | `w-24` | Admin icon rail |
| Dashboard panel | max 640px | `max-w-[640px]` | Center card in the admin console |
| Phone preview | 300px | `w-[300px]` | Live preview column |

---

## 5. Radius

| Token | Value | Tailwind | Use |
|---|---|---|---|
| `radius-sm` | 8px | `rounded-lg` | Small thumbnails, icon tiles in profile links |
| `radius-md` | 12px | `rounded-xl` | Inputs, link-row thumbnails, accordion items |
| `radius-lg` | 16px | `rounded-2xl` | Link rows, profile link buttons |
| `radius-xl` | 24px | `rounded-3xl` | Cards, panels, dialogs, admin workspace top corners |
| `radius-2xl` | 32px | `rounded-[32px]` | Large panels |
| `radius-pill` | 999px | `rounded-full` | Buttons, badges, toggles, icon buttons, avatars |

---

## 6. Shadows

Soft, low contrast, never coloured.

| Token | Value | Tailwind | Use |
|---|---|---|---|
| `shadow-xs` | `0 1px 2px rgba(16,16,16,0.04)` | `shadow-xs` | Link rows, profile links |
| `shadow-sm` | `0 1px 3px rgba(16,16,16,0.06)` | `shadow-sm` | Hover, white icon buttons, toggle thumb, white badge |
| `shadow-card` | `0 4px 16px rgba(16,16,16,0.06)` | `shadow-card` | Cards and panels |
| `shadow-float` | `0 8px 30px rgba(16,16,16,0.10)` | `shadow-float` | Phone preview |
| `shadow-pop` | `0 12px 40px rgba(16,16,16,0.16)` | `shadow-pop` | Dialogs, popovers, join pill |
| `focus-ring` | `0 0 0 3px rgba(28,180,84,0.35)` | `shadow-focus` | Keyboard focus on every interactive element |

```js
// tailwind.config — extend.boxShadow (overrides Tailwind's xs/sm)
boxShadow: {
  xs: '0 1px 2px rgba(16,16,16,.04)',
  sm: '0 1px 3px rgba(16,16,16,.06)',
  card: '0 4px 16px rgba(16,16,16,.06)',
  float: '0 8px 30px rgba(16,16,16,.10)',
  pop: '0 12px 40px rgba(16,16,16,.16)',
  focus: '0 0 0 3px rgba(28,180,84,.35)',
},
```

Focus pattern: `focus-visible:outline-none focus-visible:shadow-focus`.

---

## 7. Breakpoints

**TBD in the system.** No breakpoint tokens are defined. Use Tailwind defaults:

| Name | Min width | Tailwind prefix |
|---|---|---|
| sm | 640px | `sm:` |
| md | 768px | `md:` |
| lg | 1024px | `lg:` |
| xl | 1280px | `xl:` |
| 2xl | 1536px | `2xl:` |

Behaviour the four page mockups use (layout intent to keep; exact breakpoints are the mockups' choice, not system tokens):

| Page | Below 640–700px | 700–1023px | 1024px and up |
|---|---|---|---|
| Landing | Hero stacks (text above product preview), form button full width, reasons stack | Hero still stacks | Hero two columns, reasons in a row of 3 |
| Welcome | Card full width, preview below | Same as phone | Card left, preview right |
| Dashboard | Rail becomes a horizontal row, panel then preview stacked, link thumbnails hidden | Rail horizontal on top; panel and preview side by side (preview 260px) | Rail (96px) · panel (max 640) · preview (300px, sticky) |
| Public profile | Single column, 20px side padding | Same column, centered | Same column, centered |

---

## 8. Motion

Not tokenised as variables; consistent across components. Easing is `ease`.

| Interaction | Property | Duration / easing | Tailwind |
|---|---|---|---|
| Button hover | background, color, border-color | 150ms ease | `transition-colors duration-150` |
| Button press | `transform: scale(.98)` | 80ms ease | `active:scale-[.98]` |
| Icon-button press | `transform: scale(.94)` | 80ms ease | `active:scale-[.94]` |
| Profile link hover | `scale(1.015)` + `shadow-sm` | 120ms ease | `hover:scale-[1.015] hover:shadow-sm duration-[120ms]` |
| Profile link press | `scale(.99)` | 120ms ease | `active:scale-[.99]` |
| Input focus | background, border, box-shadow | 150ms ease | `transition duration-150` |
| Toggle | track colour + thumb `translateX(20px)` | 200ms ease | `duration-200` |
| Accordion | body height + chevron `rotate(180deg)` | 200ms ease | `duration-200` |

**Principles:** subtle and quick (80–200ms). Hover lifts or darkens; press shrinks. No bounce, no long or looping animation.

**Reduced motion:** not defined by the source (**TBD**). The component previews disable transitions under `prefers-reduced-motion: reduce`; do the same with Tailwind's `motion-reduce:transition-none motion-reduce:transform-none`.

---

## 9. Backgrounds and elevation

- Solid fills only. The one gradient is the public page's **protection gradient** behind the join pill: `linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,.92))`, 180px tall.
- Marketing is flat colour blocking, one solid per full-bleed section. No textures, patterns or illustration.
- Cards are white, rounded 16–24px, with a hairline `border-subtle` and/or a feather shadow.
- The admin workspace is a light sheet with `24px 24px 0 0` corners lifting off the black promo bar.

---

## 10. TBD summary

| Item | Status |
|---|---|
| Breakpoint tokens | TBD (Tailwind defaults suggested) |
| `prefers-reduced-motion` policy | TBD |
| Dark theme | TBD (one light theme only) |
| Gray 800 / 950 | TBD |
| Logo files | TBD (type wordmark only) |
| Real imagery | TBD (placeholders in mockups) |
