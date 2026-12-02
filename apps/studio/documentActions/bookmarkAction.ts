import { useCallback, useState } from "react";
import { BookmarkIcon } from "@sanity/icons/Bookmark";
import { BookmarkFilledIcon } from "@sanity/icons/BookmarkFilled";
import { useToast } from "@sanity/ui/toast";
import {
  useClient,
  useCurrentUser,
  useEditState,
  type DocumentActionComponent,
  type Reference,
} from "sanity";
import {
  BOOKMARKS_API_VERSION,
  BOOKMARKS_TYPE,
  getBookmarksId,
} from "../lib/bookmarks";

export const BookmarkAction: DocumentActionComponent = ({ id, onComplete }) => {
  const currentUser = useCurrentUser();
  const client = useClient({ apiVersion: BOOKMARKS_API_VERSION });
  const toast = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const userId = currentUser?.id;
  const bookmarksId = getBookmarksId(userId ?? "");
  // Bookmarks are `liveEdit`, so the published document is the only version.
  const { published, ready } = useEditState(bookmarksId, BOOKMARKS_TYPE);
  const documents = (published?.documents ?? []) as Reference[];
  const isBookmarked = documents.some((ref) => ref._ref === id);

  const onHandle = useCallback(async () => {
    if (!userId) return;
    setIsSaving(true);

    const transaction = client.transaction().createIfNotExists({
      _id: bookmarksId,
      _type: BOOKMARKS_TYPE,
      user: userId,
      documents: [],
    });

    if (isBookmarked) {
      transaction.patch(bookmarksId, (patch) =>
        patch.unset([`documents[_ref == ${JSON.stringify(id)}]`]),
      );
    } else {
      transaction.patch(bookmarksId, (patch) =>
        patch.setIfMissing({ documents: [] }).append("documents", [
          {
            _key: crypto.randomUUID(),
            _type: "reference",
            _ref: id,
            _weak: true,
          },
        ]),
      );
    }

    try {
      await transaction.commit();
      toast.push({
        status: "success",
        title: isBookmarked ? "Removed from bookmarks" : "Added to bookmarks",
      });
    } catch (error) {
      toast.push({
        status: "error",
        title: "Could not update bookmarks",
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setIsSaving(false);
      onComplete();
    }
  }, [bookmarksId, client, id, isBookmarked, onComplete, toast, userId]);

  if (!userId) return null;

  return {
    label: isBookmarked ? "Remove from bookmarks" : "Add to bookmarks",
    icon: isBookmarked ? BookmarkFilledIcon : BookmarkIcon,
    disabled: !ready || isSaving,
    onHandle,
  };
};

BookmarkAction.displayName = "BookmarkAction";
