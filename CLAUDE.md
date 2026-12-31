# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## What this is

A dashboard where cafe owners manage their menu (categories, products, cafe profile). Next.js 16 App Router, React 19, Drizzle ORM 1.0 rc on Postgres, Better Auth, S3 + CloudFront for images. The public menu (`app/(frontend)`) is a placeholder and the admin panel (`app/admin`) is an empty layout file.

## Commands

```bash
npm run dev          # dev server on :3000
npm run build
npm run typecheck    # tsc --noEmit
npm run lint         # whole repo; single file: npx eslint <path>
npm run db:generate  # write a migration to drizzle/ from db/schema
npx drizzle-kit migrate   # apply migrations (no npm script)
npm run db:push      # push the schema directly, without a migration
npm run db:studio
```

There is no test framework. `npx tsx <script>` runs one-off TypeScript checks; for files that import `server-only`, set `NODE_OPTIONS="--conditions=react-server"`.

`typecheck` already reports errors from `.next/**/validator.ts`, caused by the empty `app/admin/layout.tsx` and stale generated types. ESLint also has existing `no-explicit-any` and unused-variable reports. Compare against these instead of expecting clean output.

Environment variables: `DATABASE_URL`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_CLOUDFRONT_URL`, `S3_BUCKET_NAME`, `AWS_REGION`, `AWS_ACCESS_KEY`, `AWS_SECRECT_KEY` (misspelled in the code).

## Architecture

### Feature layout

Each dashboard feature is `app/dashboard/<feature>/` with `page.tsx`, `data/` (server-side reads) and `_components/`, which includes `<feature>-schema.ts`. That Zod file is shared: client forms and the matching `app/api/<feature>` route both import it. Product has separate form and server schemas because the form holds a `File` and the API receives an S3 key.

- **Reads:** server components call `data/*.ts`, which query Drizzle directly and redirect to `/login` without a session. `category/data/categories.ts` is an older variant that calls the app's own API over HTTP; `category/data/category.ts` is the direct one.
- **Writes:** client components call route handlers through the axios instance in `lib/axios.ts`, then `router.refresh()`. Edit forms send only dirty fields, so PATCH handlers must accept partial bodies. The product status and today's-special switches use the same product PATCH as the edit form.
- **List filters** live in the URL through `nuqs` and reach the server as `searchParams`.

### API conventions

- Success is `{ data, meta? }`; errors are `{ message, fieldErrors? }`. The axios interceptor turns errors into an `ApiError` (check with `isApiError`), and signs the user out on 401. Forms map `fieldErrors` onto inputs with `form.setError`.
- Map Postgres error codes (`error.cause.code`): `23505` duplicate, `23503` bad foreign key.
- Optional decimal columns such as `discountPrice` need `null`, not `""`.

### Auth and ownership

`proxy.ts` (this Next version's middleware) handles page redirects for login, onboarding and the admin role. It does **not** protect `/api/*`: every handler must call `requireUserId()` from `utils/reuqireUserId.ts` (sic; it returns the user object or null), and admin APIs must check `user.role` themselves. Scope every query by `userId`. Each user has at most one row in `cafes` (unique `user_id`).

### Images

The browser uploads directly to S3 with a presigned PUT from `POST /api/s3/upload-url`. The signed content length and type must match the file. The database stores only the key after `uploads/`, and `NEXT_PUBLIC_CLOUDFRONT_URL` already ends in `/uploads/`, so the image URL is the two joined.

- **Products:** on Save, the file goes straight to `uploads/<userId>/<uuid>`, then the key is sent to the product API, which must verify it with `isOwnImageKey` (`lib/s3.ts`). A failed save keeps the uploaded file because the form reuses its key on retry.
- **Profile:** uploads on select with `folder: "tmp"`, and the profile API copies the file to `uploads/<uuid>` on save.
- Never delete an old image until the database points to the new one.

### Database

Schema files are in `db/schema/` and exported from `index.ts`. Relations use the Drizzle 1.0 `defineRelations` API in `relations.ts`, so `db.query` takes object-style `where` and `orderBy`. The `cafes.provice` property (sic) maps to the `province` column. Social links are a JSON column, `cafes.socials`, with the platform list and link validation in `lib/social-platforms.ts`.

### Caching

`cacheComponents` is enabled, so request-time data must be read inside `<Suspense>`. The `"use cache"` directives in the data files are commented out, so existing `revalidateTag` calls currently have no effect. Their tags are also inconsistent (`products` vs. the commented `products:${userId}`), so align them before turning caching on.

### UI

shadcn (`radix-nova` style) components in `components/ui`. Add and edit forms use `<Sheet>` with `ResponsiveDialogContent`, which renders a bottom sheet below 768px and a dialog above it. The installed Lucide version has no brand logos; use `react-icons`.
