import { BookmarkIcon } from "@sanity/icons/Bookmark";
import { defineArrayMember, defineField, defineType } from "sanity";
import { BOOKMARKABLE_TYPES, BOOKMARKS_TYPE } from "../lib/bookmarks";

/**
 * Bookmarks schema. The documents a Studio user has bookmarked, one document
 * per user. Written by the "Add to bookmarks" document action.
 */
export const bookmarks = defineType({
  name: BOOKMARKS_TYPE,
  title: "Bookmarks",
  icon: BookmarkIcon,
  type: "document",
  liveEdit: true,
  fields: [
    defineField({
      name: "user",
      type: "string",
      description: "ID of the Sanity user these bookmarks belong to",
      readOnly: true,
      initialValue: (_params, { currentUser }) => currentUser?.id ?? "",
      validation: (rule) =>
        rule.required().error("Bookmarks must belong to a user"),
    }),
    defineField({
      name: "documents",
      type: "array",
      of: [
        defineArrayMember({
          type: "reference",
          weak: true,
          to: BOOKMARKABLE_TYPES.map((type) => ({ type })),
        }),
      ],
    }),
  ],
  preview: {
    select: { user: "user", documents: "documents" },
    prepare: ({ user, documents }) => {
      const count = Array.isArray(documents) ? documents.length : 0;
      return {
        title: user ? `Bookmarks for ${user}` : "Bookmarks",
        subtitle: `${count} ${count === 1 ? "document" : "documents"}`,
      };
    },
  },
});
