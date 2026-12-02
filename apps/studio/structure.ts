import { BookmarkIcon } from "@sanity/icons/Bookmark";
import { FolderIcon } from "@sanity/icons/Folder";
import { map } from "rxjs";
import type { StructureResolver } from "sanity/structure";
import {
  BOOKMARKABLE_TYPES,
  BOOKMARKED_IDS_QUERY,
  BOOKMARKS_API_VERSION,
  BOOKMARKS_LISTEN_QUERY,
  BOOKMARKS_TYPE,
  getBookmarksId,
} from "./lib/bookmarks";

const RESTAURANT_TYPES = ["restaurant", "location"];
const HIDDEN_TYPES = [...RESTAURANT_TYPES, BOOKMARKS_TYPE];

export const structure: StructureResolver = (S, context) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .id("myBookmarks")
        .title("My bookmarks")
        .icon(BookmarkIcon)
        .child(() =>
          context.documentStore
            .listenQuery(
              { fetch: BOOKMARKED_IDS_QUERY, listen: BOOKMARKS_LISTEN_QUERY },
              { bookmarksId: getBookmarksId(context.currentUser?.id ?? "") },
              { apiVersion: BOOKMARKS_API_VERSION },
            )
            .pipe(
              map((refs: string[] | null) => {
                // Include draft IDs so unpublished and edited documents show too.
                const ids = (refs ?? []).flatMap((ref) => [
                  ref,
                  `drafts.${ref}`,
                ]);
                return S.documentList()
                  .id("myBookmarks")
                  .title("My bookmarks")
                  .apiVersion(BOOKMARKS_API_VERSION)
                  .filter("_type in $types && _id in $ids")
                  .params({ types: BOOKMARKABLE_TYPES, ids })
                  .initialValueTemplates([]);
              }),
            ),
        ),
      S.divider(),
      S.listItem()
        .showCount()
        .title("Restaurants")
        .icon(FolderIcon)
        .child(
          S.list()
            .title("Restaurants")
            .items([
              S.documentTypeListItem("restaurant")
                .title("Restaurants")
                .showCount(),
              S.documentTypeListItem("location").title("Locations"),
            ]),
        ),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (listItem) => !HIDDEN_TYPES.includes(listItem.getId() ?? ""),
      ),
    ]);
