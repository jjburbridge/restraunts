import { defineQuery } from "groq";

export const BOOKMARKS_TYPE = "bookmarks";

export const BOOKMARKABLE_TYPES = [
  "restaurant",
  "location",
  "cuisine",
  "tag",
  "feature",
];

export const BOOKMARKS_API_VERSION = "2025-02-19";

/**
 * Each user has a single bookmarks document with a deterministic ID, so it can
 * be created on demand and looked up without a query.
 */
export function getBookmarksId(userId: string) {
  return `bookmarks-${userId}`;
}

export const BOOKMARKED_IDS_QUERY = defineQuery(`*[
  _id == $bookmarksId
][0].documents[]._ref`);

export const BOOKMARKS_LISTEN_QUERY = defineQuery(`*[
  _id == $bookmarksId
]`);
