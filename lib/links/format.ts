/** The domain shown under a link's title: "https://www.youtube.com/@me" → "youtube.com". */
export function linkDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
