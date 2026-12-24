export const homeKeys = {
  all: ["buyer-home", "marketplace-v2"] as const,
  content: () => [...homeKeys.all, "content"] as const,
  feed: () => [...homeKeys.all, "feed"] as const,
};
