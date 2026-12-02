# Restaurants

A Yarn workspaces monorepo managed with Turborepo.

- `apps/studio` – Sanity Studio
- `apps/web` – Next.js front end

```sh
yarn install
yarn dev
```

## Bookmarks

Studio users can bookmark documents and see them in a personal list.

### Using bookmarks

1. Open a restaurant, location, cuisine, tag or feature document.
2. Open the document actions menu (next to **Publish**) and choose **Add to bookmarks**. On a document that's already bookmarked, the same action reads **Remove from bookmarks**.
3. Open **My bookmarks** at the top of the Content structure to see every document you've bookmarked. The list updates live and includes unpublished documents.

### How it's stored

Each user has a single `bookmarks` document with the ID `bookmarks-<userId>`, created the first time they bookmark something.

| Field       | Type                         | Notes                                                   |
| ----------- | ---------------------------- | ------------------------------------------------------- |
| `user`      | `string`                     | ID of the Sanity user who owns the bookmarks; read-only |
| `documents` | `array` of weak `reference`s | The bookmarked documents, in the order they were added  |

- References are **weak**, so a bookmarked document can still be deleted and unpublished documents can be bookmarked.
- The type uses `liveEdit`, so changes are written straight to the published document with no draft.
- Bookmarks documents are hidden from the **Create new** menu and from the default document type lists, so they're only created through the document action.
- Bookmarks are not private: anyone with read access to the dataset can query them.

### Where the code lives

| File                                         | Purpose                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------- |
| `apps/studio/lib/bookmarks.ts`               | Bookmarkable types, the bookmarks ID helper, API version and GROQ queries |
| `apps/studio/schemaTypes/bookmarks.ts`       | The `bookmarks` document type                                             |
| `apps/studio/documentActions/bookmarkAction.ts` | The add/remove bookmark document action                                |
| `apps/studio/structure.ts`                   | The **My bookmarks** list                                                 |
| `apps/studio/sanity.config.ts`               | Registers the action and hides bookmarks from **Create new**              |

### Making another type bookmarkable

Add the type name to `BOOKMARKABLE_TYPES` in `apps/studio/lib/bookmarks.ts`. The reference field, the document action and the **My bookmarks** list all read from that list. Then re-extract the schema:

```sh
cd apps/studio
npx sanity schema extract
```
