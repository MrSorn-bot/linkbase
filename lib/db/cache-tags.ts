// One place for cache tag names (data-fetching.md §5). Stable ids only, never personal data.
export const profileTags = {
  handle: (handle: string) => `handle:${handle}`,
  user: (userId: string) => `user:${userId}`,
};
