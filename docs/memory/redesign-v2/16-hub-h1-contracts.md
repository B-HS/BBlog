## db/schema.ts (import from '../db/schema')

- `posts`: new columns `publishedAt` (published_at datetime NULL) and `revision` (int NOT NULL DEFAULT 0). `categoryId` is now nullable and `description` is longtext. New index `idx_posts_public_published`. The `Post` type therefore now has `categoryId: number | null`, `publishedAt: Date | null` and `revision: number`.
- `postDrafts` (post_drafts): postId (PK, FK posts cascade), title, description (longtext), categoryId (number|null, FK set null), tagIds (`number[] | null`, json), isNotice, isHide, isComment, revision (default 1), baseRevision, savedAt, createdAt.
- `siteTools` (site_tools): id, slug, label, href, icon (plain string, no `$type`; H3 narrows it), sortOrder (default 0), isHide (default false), createdAt, updatedAt.
- Types: `PostDraft = typeof postDrafts.$inferSelect` and `SiteTool = typeof siteTools.$inferSelect`. These are DB row types; H3 must build the API-shape `SiteTool` (4.2) separately.

## lib/post-visibility.ts

- `POST_LIST_STATUSES = ['all','published','scheduled','draft','hidden','revising'] as const` and `type PostListStatus`. Use with `z.enum(POST_LIST_STATUSES)`.
- `createPublicPostCondition(now: Date)`
    - Builds `and(eq(posts.isPublished,true), eq(posts.isHide,false), lte(posts.publishedAt, now))`.
    - The type is `SQL | undefined` because that is what drizzle `and` returns, but the value is always defined.
    - It references the un-aliased `posts` table, so an aliased query needs its own condition.
    - Example: `.where(and(createPublicPostCondition(now), ...))`
- `createPostStatusCondition(status: PostListStatus, now: Date)`, returns `SQL | undefined` (section 4.4):
    - published: same as the public condition
    - scheduled: isPublished AND NOT isHide AND published_at > now
    - draft: NOT isPublished
    - hidden: isPublished AND isHide
    - revising: `exists(select post_id from post_drafts where post_drafts.post_id = posts.postId)`
    - all: `undefined`
- `derivePostStatus(row: { isPublished: boolean; publishedAt: Date | null }, now: Date)` returns `'draft' | 'scheduled' | 'published'`; `type PostStatus` is its return type.
    - draft = !isPublished.
    - published = publishedAt !== null && publishedAt <= now. The `published_at == now` boundary counts as published.
    - Everything else is scheduled, including an isPublished row whose publishedAt is NULL (fail-closed).
- `isPublicPost(row: { isPublished; isHide; publishedAt }, now: Date)` returns boolean. Added beyond the plan, for the JS-side check in H2a `getById`. It equals `!isHide && derivePostStatus(...) === 'published'`. Do not use a plain `publishedAt <= now`: in JS, `null <= date` is true.
- `resolvePublishedAtOnPublish({ current, requested, now })`
    - `current` is `{ isPublished: boolean; publishedAt: Date | null } | null`; pass null when creating a new post.
    - `requested` is `Date | null | undefined`; null means "not given".
    - Returns `{ success: true, publishedAt: Date }` or `{ success: false, reason: 'out_of_range' | 'future_on_published' }`. The service turns a failure into `createAppError('VALIDATION_ERROR')`.
    - When requested is given:
        - before 2000-01-01T00:00Z, or after now + 366 days → out_of_range
        - current status is published and requested > now → future_on_published
        - otherwise the requested value is used; future means scheduled, past means a backdated publish.
    - When requested is not given: an existing publishedAt <= now is kept (published post, or a draft that was public before); otherwise now.
    - Newly set values are rounded down to whole seconds, because a datetime column without fsp would otherwise round up. So with a now that has milliseconds, the result is not `toEqual(now)`; use whole-second fixtures in tests.
- `resolvePublishedAtOnUnpublish({ current: { publishedAt: Date | null }, now })` returns `Date | null`: null if in the future (cancelling a schedule), otherwise kept as is (preserves the first public time; a draft keeps its value).
- `formatRevision(postRevision: number, draftRevision: number | null)` returns `"{post}.{draft ?? 0}"`, e.g. '3.0' or '3.5'.

## lib/markdown-text.ts

- `stripMarkdown(markdown)`, `createExcerpt(markdown)` (200 chars + '…') and `countReadingMinutes(markdown)` (at least 1).
- Constants `EXCERPT_MAX_LENGTH = 200`, `READING_CHARS_PER_MINUTE = 500`.

## lib/markdown-images.ts

- `extractMarkdownImageUrls(markdown): string[]`
    - Finds `![alt](url)`, `![alt](url "title")` / `'title'` / `(title)`, `![alt](<url>)`, and `<img src>` with double, single or no quotes, case-insensitive.
    - Ignores anything inside code fences, keeps document order, removes duplicates and drops empty src.
- `toR2Key(url, publicBaseUrl): string | null`
    - Requires the same host (protocol ignored), strips the base path prefix (trailing slash optional), ignores query and hash, does no URL decoding.
    - Returns null for another host, a relative path, an invalid URL, or the bare prefix.
    - Example: `toR2Key('https://blogimg.gumyo.net/{uuid}.webp', 'https://blogimg.gumyo.net')` returns `'{uuid}.webp'`.

## lib/site-tool-icon.ts

- `SITE_TOOL_ICONS` (the 20 names from 4.2, as const) and `type SiteToolIcon`. Use `z.enum(SITE_TOOL_ICONS)` in the DTO.

## Scripts (main session runs them; required env is DATABASE_URL only, since `getDb()` goes through `getEnv()` and that is the only required key)

- Backfill: `bun run scripts/backfill-post-published-at.ts --dry-run` prints the target count only; without `--dry-run` it runs `UPDATE posts SET published_at = created_at WHERE isPublished = 1 AND published_at IS NULL`. It is idempotent: with 0 targets it skips the UPDATE.
- Seed: `bun run scripts/seed-site-tools.ts --dry-run`, then without the flag. It checks which slugs already exist and inserts only missing ones: 7 tools, sort_order 10–70. Existing rows are not overwritten, so it is idempotent.
- Against production (pattern from plan 3.3): `bun --env-file=.env.production.local run scripts/<name>.ts [--dry-run]`.
- Both scripts run only when executed directly (`if (import.meta.main)`), so tests can import them. Exported functions: `backfillPostPublishedAt(db: Database, { isDryRun })` returns `{ targetCount, updatedCount }`; `seedSiteTools(db: Database, { isDryRun, now })` returns `{ skippedSlugs, missingSlugs, insertedCount }`; `createSiteToolSeedRows(now)`.
