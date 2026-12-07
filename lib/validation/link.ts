import { z } from 'zod';

// Add-link dialog and inline edit share these rules (ui.md → LinkRow, Add-link dialog).
// No server-only imports here, so the forms can reuse them.

export const LINK_TITLE_MAX = 100;

export const linkTitleSchema = z
  .string({ error: 'Enter a title' })
  .trim()
  .min(1, { error: 'Enter a title' })
  .max(LINK_TITLE_MAX, { error: `Keep the title to ${LINK_TITLE_MAX} characters or fewer` });

// http(s) only, with a real domain: blocks javascript:, data: and other schemes on the public page.
export const linkUrlSchema = z
  .string({ error: 'Enter a URL' })
  .trim()
  .min(1, { error: 'Enter a URL' })
  .pipe(
    z.url({
      protocol: /^https?$/,
      hostname: z.regexes.domain,
      error: 'Enter a valid http or https URL',
    }),
  );

export const linkInputSchema = z.object({
  title: linkTitleSchema,
  url: linkUrlSchema,
});

export type LinkInput = z.infer<typeof linkInputSchema>;
