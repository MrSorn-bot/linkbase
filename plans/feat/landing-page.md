# Plan: Landing page (`/`)

## Goal
A public visitor opens `/` and sees the Linkbase marketing page from the design artifact (hero with handle form and phone preview, three reasons, FAQ accordion, final CTA, footer). They can type a handle and press **Claim your Linkbase**, which sends them to `/login?handle=<handle>`. No auth and no data on this page.

## Context
- Design: artifact `10aca1ae-…` → `project/Main.dc.html` (inline-styled mockup) + `project/ds/linkbase/tokens.json`. Every value in it matches `docs/design-system.md` tokens, so we build with those tokens, not with the mockup's inline hex values.
- The code is still the Create Next App starter: `app/page.tsx`, `app/layout.tsx` (Geist fonts) and `app/globals.css` (starter vars, dark mode). There are no components, no `@theme` tokens and no `lucide-react` yet.
- Your decisions: the form is a GET to `/login?handle=…`. **Log in** goes to `/login` and the footer links go to `/about`, `/privacy`, `/terms` and `/contact`. These 404 until those pages exist.

## Docs followed
- `docs/architecture.md`: Server Components by default. Only the Accordion is a Client Component (`'use client'`). Primitives go in `components/ui/`, landing parts in `components/landing/`. File names are kebab-case, components PascalCase, and imports use `@/`.
- `docs/database.md`: no database access. The page is static, with no models or queries.
- `docs/routing.md`: `/` = `app/page.tsx`, public. No `loading`/`error` files, because nothing waits on data. `/login` is the future `(auth)` route.
- `docs/ui.md`: the "Landing page (`/`)" section layout, plus the Button, Accordion (`onDark`, single-open) and Avatar fallback specs, and the accessibility notes (focus ring, 44px targets, `aria-hidden` icons, `role="img"` preview).
- `docs/design-system.md`: fonts via `next/font` (`--font-display`, `--font-sans`), colours/shadows in `@theme` (gray **replaces** the default), the type scale with `clamp()` headlines, motion (150ms / 80ms / 200ms) and `motion-reduce:`, and Lucide icons.
- `docs/coding-standards.md`: named exports (default only for `page.tsx`/`layout.tsx`), function-declaration components, no `any`.
- `docs/security.md`: `next/font` self-hosts fonts, which fits `font-src 'self'`. No outbound links on this page.

## Files
| Action | Path | Purpose |
| --- | --- | --- |
| Edit | `package.json` | Add `lucide-react` (`npm i lucide-react`) |
| Create | `app/fonts.ts` | Hanken Grotesk + Figtree via `next/font/google` (per design-system §1) |
| Edit | `app/layout.tsx` | Swap Geist for the two fonts, set `metadata` (title "Linkbase", description = hero sub-line), body `font-sans text-ink bg-white` |
| Edit | `app/globals.css` | Remove starter vars and dark mode. `@theme`: colours (gray reset + system gray), `--font-display`/`--font-sans`, shadows (xs, sm, card, float, pop, focus) |
| Create | `components/ui/button.tsx` | `Button`: pill, variants `primary`/`ghost`/`outline` (+ the others from ui.md), sizes `sm`/`md`/`lg`, `fullWidth`, renders `next/link` when `href` is given. Focus ring, press scale |
| Create | `components/ui/accordion.tsx` | `'use client'`, single-open, `onDark` variant, `aria-expanded` + `aria-controls`, chevron rotates, height animates 200ms, `motion-reduce` |
| Create | `components/ui/wordmark.tsx` | "Linkbase" type wordmark (display 900, tight tracking), links to `#top` / `/` |
| Create | `components/landing/claim-handle-form.tsx` | GET form → `/login`: `linkbase.to/` prefix + `handle` input (`required`, `minLength 3`, `maxLength 30`, pattern `[A-Za-z0-9_-]+`) + lg primary button |
| Create | `components/landing/phone-preview.tsx` | Static phone mock (`role="img"`, aria-label): cobalt avatar "G", @gabbasdev, bio, 4 link pills, wordmark |
| Create | `components/landing/hero.tsx` | Chartreuse section: header (wordmark · Log in ghost · Sign up free primary) → H1 → sub-line → form → reassurance line · phone preview |
| Create | `components/landing/reasons.tsx` | 3 items, Lucide `Zap` / `Pencil` / `Link` in green-bright circles, auto-fit grid (min 240px) |
| Create | `components/landing/faq.tsx` | Berry section, "Questions, answered" (`id="faq"`), 6 Q&As from the design → `Accordion onDark`, first item open |
| Create | `components/landing/final-cta.tsx` | Grape section, headline + line + "Claim your Linkbase" button → `#signup` |
| Create | `components/landing/site-footer.tsx` | Black footer: green-bright wordmark, links About · FAQ (`#faq`) · Privacy · Terms · Contact, "© 2026 Linkbase" |
| Edit | `app/page.tsx` | Replace the starter: compose the 5 sections inside `<main id="top">` |
| Delete | `public/{file,globe,next,vercel,window}.svg` | Starter assets nothing uses anymore |

## Steps
1. Look up current docs before coding (CLAUDE.md "Live Docs"): Context7 + `node_modules/next/dist/docs/` for `next/font`, `next/link`, `next/form` vs plain `<form>`, and `cacheComponents` static rendering. Look up Tailwind v4 `@theme` (resetting a colour namespace) and `lucide-react`.
2. Install `lucide-react`. Write `app/fonts.ts`, update `layout.tsx`, and replace `globals.css` with the `@theme` tokens.
3. Build the `ui/` primitives: Button, Wordmark, Accordion.
4. Build the `landing/` sections in page order, matching the mockup: wrapper `max-w-[1120px]`, side padding `clamp(20px,4vw,32px)`, and the per-section padding and `clamp()` headline sizes from the design. The hero stacks below `lg`, and the form button wraps to full width on small screens.
5. Replace `app/page.tsx`, then delete the unused starter SVGs.
6. Run `npx tsc --noEmit` and `npm run lint`, and fix what they report.

## Open questions
- **Final CTA button:** the design has a white button with no border, but ui.md has no `white` Button variant. Default: use `outline` (white bg, ink text, 1px gray-300 border, which is barely visible on grape). Say if you'd rather add a `white` variant to the Button spec.
- **"© 2026":** hardcoded. `new Date()` in a Server Component makes the route dynamic under `cacheComponents`.
- The handle is **not lowercased or checked for uniqueness** here. The pattern accepts upper case, and onboarding will lowercase it and check uniqueness later (CLAUDE.md rule).
- Reduced motion is **TBD** in the docs. Following design-system §8, transitions use `motion-reduce:transition-none`.

## QA Scenarios
- **Happy path:** Visitor opens `/`, types `gabbas_dev` and clicks "Claim your Linkbase" → browser goes to `/login?handle=gabbas_dev` (404 until auth exists).
- **Auth boundary:** Signed-out visitor with no cookies opens `/` → page renders with status 200 and no redirect. "Log in" goes to `/login` and "Sign up free" scrolls to the form.
- **Validation:** Visitor submits `ab`, an empty field or `my name!` → browser blocks the submit and shows the native message (too short, required, pattern mismatch), and no navigation happens.
- **Edge case:** Visitor types 35 characters into the handle field → input stops at 30 characters.
- **Edge case:** In the FAQ, "Is Linkbase free?" starts open. Visitor presses Enter on "Can I change my username later?" → that one opens and the first closes, and `aria-expanded` flips on both.
- **Edge case:** Page at 375px width → hero stacks (text above the phone), the claim button is full width, and there is no horizontal scroll.

## Verification
- `npx tsc --noEmit`, `npm run lint` and `npm run build` (`/` should prerender as static).
- `npm run dev`, then compare `/` at 1440px and 375px against the artifact, tab through for focus rings, and walk the QA scenarios above.
