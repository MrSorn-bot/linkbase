# Linkbase — UI Components & Patterns

Component reference for the Next.js + Tailwind build. Each component below has a live preview and guideline in this design system (`components/<Name>/`) and its styles in `components/bundle.css` (class prefix `lb-`). Values are copied from those files; tokens are in `design-system.md`. Anything the system does not define is **TBD**.

Build each component as a React component in `/components/ui` (PascalCase file names per `architecture.md`). Suggested props are given; the system ships CSS classes, not React code, so prop names are **proposals**.

---

## Buttons

### Button

Fully-rounded pill. The primary action across admin, profile and marketing. Weight 600, 8px icon gap, icons 1.1em.

**Suggested props:** `variant`, `size`, `fullWidth`, `leftIcon`, `rightIcon`, `asChild` / `href`, plus native button attributes.

| Variant | CSS class | Rest | Hover | Tailwind |
|---|---|---|---|---|
| `primary` (default) | `lb-btn-primary` | black bg, white text | gray-700 | `bg-black text-white hover:bg-gray-700` |
| `secondary` | `lb-btn-secondary` | gray-100 bg, ink | gray-200 | `bg-gray-100 text-ink hover:bg-gray-200` |
| `green` | `lb-btn-green` | green bg, white | kale | `bg-green text-white hover:bg-kale` |
| `outline` | `lb-btn-outline` | white bg, ink, 1px gray-300 | gray-50 | `bg-white text-ink border border-gray-300 hover:bg-gray-50` |
| `ghost` | `lb-btn-ghost` | transparent, ink | gray-100 | `bg-transparent text-ink hover:bg-gray-100` |

| Size | Height | Padding | Font | Tailwind |
|---|---|---|---|---|
| `sm` | 36px | 0 16px | 14px | `h-9 px-4 text-sm` |
| `md` (default) | 44px | 0 20px | 16px | `h-11 px-5 text-base` |
| `lg` | 56px | 0 28px | 18px | `h-14 px-7 text-lg` |

**States**

| State | Style |
|---|---|
| Hover | Per variant table, 150ms |
| Active | `scale(.98)`, 80ms |
| Focus-visible | `focus-ring` |
| Disabled | `opacity .4`, `cursor: not-allowed`, no transform |
| Loading | **TBD** |

```tsx
<Button leftIcon={<Plus />}>Add link</Button>
<Button variant="outline" size="sm">Share</Button>
<Button size="lg" fullWidth>Claim your Linkbase</Button>
```

> **Contrast:** the `green` variant (white on `#1cb454`) is 2.7:1. The dashboard mockup's Upgrade button uses `green-bright` with `green-ink` text instead (7.7:1). Prefer that pairing for any green button with text.

### IconButton

Circular, icon only. **Always** give it an accessible name (`label` → `aria-label`).

| Variant | CSS class | Style |
|---|---|---|
| `soft` (default) | `lb-iconbtn` | gray-100 → gray-200 |
| `solid` | `lb-iconbtn-solid` | ink bg, white icon → gray-700 |
| `white` | `lb-iconbtn-white` | white + shadow-sm → gray-50 |
| `ghost` | `lb-iconbtn-ghost` | transparent, gray-500 icon → gray-100 bg, ink icon |

| Size | Box | Icon | Tailwind |
|---|---|---|---|
| `sm` | 32×32 | 16px | `size-8` |
| `md` (default) | 44×44 | 20px | `size-11` |
| `lg` | 52×52 | 22px | `size-[52px]` |

States: active `scale(.94)` · disabled `opacity .4` · focus-visible `focus-ring`. Use `sm` only where a 44px touch area is kept around it.

---

## Forms

### Input

Filled field: gray-100 at rest, white with a gray-300 border and the green focus ring when focused.

**Suggested props:** `label`, `prefix`, `hint`, `error`, plus native input attributes.

**Anatomy:** label (14px / 600) → field (52px tall, radius-md, padding 0 16px) → hint or error (12px; mockups use 13px).

| State | Style |
|---|---|
| Rest | bg gray-100, transparent border |
| Focus (`:focus-within`) | bg white, border gray-300, `focus-ring` |
| Invalid | border berry; message in berry, linked by `aria-describedby`; `aria-invalid="true"` |
| Valid (Welcome page) | check icon (green) + message in kale, e.g. "linkbase.to/name is available" |
| Disabled | **TBD** |

- Prefix (`linkbase.to/`) is inline, non-editable, gray-500 (gray-600 on the page background).
- Placeholder gray-400, weight 400. Never the only label.
- `error` replaces `hint`. Expected validation errors render inline under the field, never as toasts (`errors-and-validation.md`).

```tsx
<Input label="Username" prefix="linkbase.to/" placeholder="yourname"
       hint="3–30 characters: lowercase letters, numbers, - and _" />
<Input label="URL" type="url" error="Enter a valid http or https URL" />
```

### Toggle

Pill switch, green when on.

| Part | Value |
|---|---|
| Track | 48×28, radius-pill; off gray-300, on green |
| Thumb | 22px white, shadow-sm, moves `translateX(20px)` |
| Transition | 200ms ease |
| Focus-visible | `focus-ring` on the track |
| Disabled | `opacity .4` |

Use a real `<input type="checkbox">` visually hidden over the track, with a label naming what it controls ("Show Udemy Course on your page"). For instant on/off only, never for changes that need Save.

---

## Navigation

### SidebarNav

Vertical icon + label rail in the admin console.

| Part | Value |
|---|---|
| Rail | 96px wide, items 22px apart |
| Icon | 48px circle, 20px icon |
| Label | 12px / 600, below the icon |
| Rest | gray-500 (mockups use gray-600 for contrast on white) |
| Hover | icon bg gray-100, colour ink |
| Active | icon in an ink circle with white icon, label ink, `aria-current="page"` |

Below `lg` the dashboard mockup turns the rail into a horizontal row above the panel. Item set in the mockups: Links, Design, Insights, Settings (the system does not name items: **TBD**).

### Tabs

Underline tab bar (Links / Shop).

| Part | Value |
|---|---|
| Row | gap 24px, 1px gray-200 bottom border |
| Tab | 18px / 600, gray-400 (mockups use gray-500 for contrast), hover gray-600 |
| Active | ink + 2px ink underline |

Uses `role="tablist"`, `role="tab"`, `aria-selected`. Tab panels (`role="tabpanel"`, `aria-labelledby`) and arrow-key navigation: **TBD**, wire them in the page.

---

## Data display

### Avatar

Circle with image or fallback (initial from `name`, else a person glyph).

| Size | px | Initial font | Tailwind |
|---|---|---|---|
| `xs` | 32 | 13 | `size-8` |
| `sm` | 44 | 16 | `size-11` |
| `md` (default) | 64 | 22 | `size-16` |
| `lg` | 96 | 34 | `size-24` |
| `xl` | 128 | 46 | `size-32` |

Image `object-fit: cover`. Fallback gray-300 bg with gray-500 initial in the display face (3.0:1: large text only). The mockups use a cobalt fill with a white initial (7.1:1). Always give it an accessible name.

### Card

White rounded surface; base container for panels.

| `elevation` | Style | | `padding` | Value |
|---|---|---|---|---|
| `shadow` (default) | shadow-card | | `none` | 0 |
| `bordered` | 1px gray-200 | | `sm` | 16px |
| `flat` | none | | `md` (default) | 24px |
| | | | `lg` | 32px |

Radius always radius-xl (24px). Tailwind: `rounded-3xl bg-white shadow-card p-6`.

### Badge

Static pill chip: URL pill, "Join…" prompts, status. Not interactive.

| Variant | Style | | Size | Height / padding / font |
|---|---|---|---|---|
| `white` | white, ink, shadow-sm | | `sm` | 24px / 0 10px / 12px |
| `dark` | ink, white | | `md` (default) | 34px / 0 16px / 14px |
| `green` | green-bright, green-ink | | | |
| `soft` (default) | gray-100, gray-600 | | | |

Weight 600, gap 6px, icon 1em. The dashboard's URL pill adds an interactive **Copy** button inside the badge (label changes to "Copied").

---

## Links (signature primitives)

### LinkRow (dashboard)

One editable link in the admin list.

| Part | Value |
|---|---|
| Container | white, 1px gray-200, radius-lg, shadow-xs; hover shadow-sm; padding 12px |
| Thumbnail | 52px, radius-md, gray-100 bg (hidden below ~700px in the mockup) |
| Title | 16px / 700, one line, ellipsis |
| Meta | `<b>N clicks</b> · domain`, 14px; count gray-600, rest gray-500 |
| Actions (mockup) | visibility Toggle · Edit IconButton (36px) · Delete IconButton (36px) |

The source has one kebab button whose menu is **TBD**; the mockup replaces it with visible Edit and Delete buttons.

As built: the meta line shows the **domain only** (no click counts until tracking exists), and there is no visibility Toggle yet. The list is newest first.

**States**

| State | Behaviour |
|---|---|
| Visible / hidden | Toggle on/off; hidden links don't appear in the live preview or the public page |
| Editing | Row turns into a form: Title + URL inputs, Cancel (secondary sm) and Save (primary sm). Same validation as Add link |
| Confirm delete | Row shows "Delete **Title**? This can't be undone." with Cancel and Delete (berry bg, white text) |
| Empty list | Dashed gray-300 box: "No links yet. Add your first one to show it on your page." |

### Add-link dialog (dashboard)

Modal for creating a link. Not a separate component in the source (**TBD** as a reusable Dialog).

| Part | Value |
|---|---|
| Overlay | `rgba(0,0,0,.45)`, fixed, centered |
| Panel | white, radius-xl, shadow-pop, max-width 440px, padding 24px |
| Content | Title (24px / 800 display) + close IconButton → Title input → URL input → full-width primary "Add link" |
| Validation | Title required, 1–100 characters; URL required, `http:` or `https:` only. Errors inline in berry |
| On success | New link is **prepended** to the list and appears in the preview immediately |

Built as a native `<dialog>` opened with `showModal()` (`components/dashboard/add-link-dialog.tsx`): modal, focus trap and Escape come from the browser, `aria-labelledby` names it, and focus returns to the Add link button on close. A reusable Dialog component is still **TBD**.

### ProfileLinkButton (public page)

The link a visitor taps. Renders as `<a target="_blank" rel="noopener noreferrer">`.

| Layout | When | Shape |
|---|---|---|
| Plain (default) | no media | min-height 60px, padding 16px 48px (56px when side items exist), centered title |
| `leftThumb` | icon or thumbnail | 44px tile pinned left, radius-sm |
| `media` | image provided | full-width 16:9 cover above the title, kebab bottom-right (not mocked up) |

| State | Style |
|---|---|
| Rest | white, radius-lg, shadow-xs, title 16px / 700, leading-snug |
| Hover | `scale(1.015)` + shadow-sm, 120ms |
| Active | `scale(.99)` |
| Share kebab | 44px ghost IconButton pinned right, a **sibling** of the `<a>` (never nested); copied state shows a green check |

Icon-tile tints in the mockup: sage/kale (Udemy), blush/berry (YouTube), chartreuse/ink (Newsletter), gray-100/ink (Portfolio). Twitter and Instagram tiles use `#d9e4fb` / cobalt and `#e8dcf3` / grape, which are **not system tokens** (TBD: add to tokens or replace).

---

## Profile

### ProfileHeader

Centered identity block on the public page.

| Part | Value |
|---|---|
| Layout | column, centered, gap 16px |
| Avatar | lg (96px) |
| Name | 24px / 800, tracking-tight, display face (`@gabbasdev`) |
| Bio | 16px, gray-600, max-width 400px, leading-normal |
| Socials | row, gap 18px, 26px ink icons in 44px hit areas, hover `opacity .6`, each `<a aria-label>` |

---

## Disclosure

### Accordion

Single-open FAQ (one item open at a time).

| Part | Light | `onDark` (berry section) |
|---|---|---|
| Item | white, 1px gray-200, radius-md | `rgba(255,255,255,.06)` bg, `rgba(255,255,255,.12)` border |
| Header | full-width `<button>`, 18px / 600, padding 20px 22px, chevron right | white text |
| Body | padding 0 22px 22px, 16px, leading-relaxed, gray-600 | `rgba(255,255,255,.75)` (mockup .8) |
| Motion | height 200ms, chevron `rotate(180deg)` | same |

Header sets `aria-expanded`; add `aria-controls` → panel id (**TBD** in source; the component preview already does it).

---

## Layout patterns

### Landing page (`/`)

Minimal marketing page, public.

| Section | Background | Content |
|---|---|---|
| Hero | chartreuse | Nav (wordmark · Log in ghost · "Sign up free" primary) → H1 64px/900 → sub-line → handle form (`linkbase.to/` input + "Claim your Linkbase" lg button) → reassurance line → small phone preview of a profile |
| Reasons | white | 3 items (icon in green-bright circle, 20px/700 title, body gray-600) in an auto-fit grid, min 240px |
| FAQ | berry | Heading 48px/900 + 6-item Accordion `onDark` |
| Final CTA | grape | Headline 56px/900, one line of copy, white button |
| Footer | black | Wordmark in green-bright, links in gray-300, © line in gray-400 |

Wrapper 1120px, side padding `clamp(20px, 4vw, 32px)`, section padding up to ~90–104px.

### Welcome / onboarding (`/onboarding`)

First screen after sign-up; user picks a handle.

- gray-100 page; top bar with wordmark and account (email + avatar).
- White Card (max 520px, padding up to 40px): "Account created" green badge → H1 "Welcome to Linkbase!" (30px/800) → helper copy → Username Input with `linkbase.to/` prefix → full-width primary Continue → suggestion chips (secondary sm buttons).
- Live validation as the user types (input is lowercased): 3–30 chars, `[a-z0-9_-]`, unique. Continue is disabled until valid.
- Live availability: the format is checked on every keystroke; availability is asked from the server (`checkHandleAvailability`) 300ms after typing pauses. The user's own handle counts as available. No reserved names: only the format and uniqueness rules apply.
- Suggestion chips: up to 3, built from the email's local part (`base`, `base-links`, `base_1`, …, see `lib/handle/suggest-handles.ts`), filtered on the server to ones nobody else has. Hidden when none are free.
- Success state: green check, "You're all set", primary "Go to dashboard", text button "Change username". Shown after `claimHandle` redirects to `/onboarding?claimed=1`.
- Right column (below the card on small screens): URL badge + phone preview showing `@handle` and empty link slots.

### Admin console / dashboard (`/dashboard`)

Built so far: the top row (wordmark · URL badge with Copy · account menu) and the Content card's identity row (avatar + `@handle`), Add link button, LinkRow list and Add-link dialog. The promo bar, Share, rail, Tabs, bio, visibility Toggle, click counts, footer Toggle and live preview are **not built yet**.

| Region | Spec |
|---|---|
| Promo bar | black, min 56px, centered message + green-bright Upgrade |
| Workspace | gray-100 sheet, `24px 24px 0 0` corners |
| Top row | wordmark · URL badge with Copy · Share outline button · account avatar |
| Rail | SidebarNav, 96px |
| Panel | Card, max 640px: H1 "Content" (30px/800) → Tabs (Links / Shop) → identity row (avatar 64 + handle + bio) → Add link button → LinkRow list (gap 12px) → divider → footer Toggle card |
| Preview | 300px phone (radius 44px frame, shadow-float), sticky on desktop; mirrors visible links and the footer toggle in real time |

### Public profile (`/user/[handle]`)

- gray-100 page, single column max 580px, 20px side padding, ~200px bottom padding to clear the banner.
- Top row: wordmark (left) + white share IconButton (right).
- ProfileHeader → 6 ProfileLinkButtons (gap 16px) → footer links (13px / 500, `·` separators: Report · Privacy).
- **Join banner:** fixed bottom; 180px protection gradient (`pointer-events: none`) + white pill (52px, shadow-pop) with `linkbase.to/yourname` and a dismiss button, caption "Join gabbasdev on Linkbase" in white.
- Unknown handle → 404 page (design **TBD**).

As built (`app/user/[handle]/`): top row, ProfileHeader (avatar + `@handle`), plain ProfileLinkButtons newest first, each with a share button that copies the link's URL, Report · Privacy footer (pointing at `/report` and `/privacy`, which don't exist yet), and the Join banner (pill links to `/signup`; dismiss lasts until reload). Not built: bio, socials, link icon tiles. The not-found page is plain: wordmark, "This page doesn't exist", "The link may be broken, or the page may have been removed.", primary "Go to Linkbase" → `/`.

---

## Accessibility notes

**Built into the components and mockups**

- Real `<button>`, `<a href>`, `<input>` with `<label>` everywhere; no click handlers on `div`/`span`.
- Icon-only buttons carry `aria-label` (share, edit, delete, close, dismiss), including the item name ("Delete Udemy Course").
- Every interactive element shows the green `focus-ring` on `:focus-visible`.
- Touch targets at least 44×44px.
- SidebarNav uses `aria-current="page"`; Tabs use `role="tablist"/"tab"` and `aria-selected`; Accordion headers use `aria-expanded`.
- Input errors use `aria-invalid` + `aria-describedby`; Welcome-page messages sit in an `aria-live="polite"` region.
- Toggles are real checkboxes with labels that say what they control.
- Decorative SVGs are `aria-hidden="true"`; avatars and previews use `role="img"` with a label.
- Public-page links open in a new tab with `rel="noopener noreferrer"`; link titles are escaped on render.
- Transitions are disabled under `prefers-reduced-motion: reduce` in the previews.

**Contrast to watch** (see `design-system.md` §2)

- gray-400 text fails on white and gray-100: placeholders and large text only.
- gray-500 small text fails on gray-100 (4.0:1): use gray-600 on the page background.
- White on green fails (2.7:1): use green-bright + green-ink.
- Toggle off track (gray-300) is 1.5:1 against white.

**TBD / add during build**

- Tab panels with `role="tabpanel"` + `aria-labelledby`, and arrow-key tab navigation.
- Dialog focus trap, Escape to close, focus return to the trigger: done for the Add-link dialog (native `<dialog>`).
- Keyboard-navigable menu if the LinkRow kebab is reintroduced (`aria-haspopup`, `aria-expanded`).
- Announce list changes (link added / deleted) to screen readers.
- Skip link, landmarks and heading order for full pages.
- Global `a` / `a:hover` colours (`text-link` / `text-link-hover`) so links never fall back to browser blue.
