# NihoLearn

NihoLearn helps you learn Japanese: hiragana and katakana, then the words, kanji and grammar of the JLPT levels. Live at [niholearn.chiai.my](https://niholearn.chiai.my).

## What is inside

- **Write kana by hand.** Every stroke is checked for order, direction and shape, and mistakes are explained. Visitors can try it on the front page without an account.
- **A short daily lesson.** Reviews first, then a few new letters or words. What you miss comes back sooner.
- **A street that grows.** Each row of kana you can write from memory opens a pixel shop, with its sign in your own handwriting.
- **Say your reply.** In a talk on the street you can speak instead of tapping. The browser does the listening, so the app says first where the voice goes. Firefox cannot listen, and shows no button.
- **Stories you tap to understand.** Tap a word for its reading and meaning, and save it for review.
- **Learn and practise.** 7,972 words and 2,136 kanji from N5 to N1, 15 N5 grammar points, and practice for all of them, from a kana quiz to a falling words game.
- **Everyday Japanese.** 42 things people say when they talk, such as ～ちゃった and ～なきゃ, beside the textbook form.
- **Honest progress.** Numbers come only from your own answers. When there is nothing to show yet, the page says so.

## Not checked yet

- The Everyday Japanese sentences and the practice sentences in `lib/everyday/` need a fluent speaker. The page says so until `EVERYDAY_CHECKED_BY` in `lib/everyday/points.ts` has a name.
- The stories say on the page that no fluent speaker has checked them. To sign one off, set `checkedBy` in `lib/stories/stories.ts`.
- The stroke checker was tuned on simulated handwriting. `tests/handwriting/` holds a page for measuring real people.

## How it is built

| Part | Tool |
|------|------|
| App | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS |
| Database | Postgres on Supabase, through Prisma |
| Sign-in | Supabase Auth |
| Tests | Vitest and Playwright |

## Run it

1. Copy these into `.env`: `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
2. Install, prepare the database and start:

```bash
npm install
npx prisma migrate deploy
npm run db:seed                                # kana
psql "$DIRECT_URL" -f prisma/content-seed.sql  # lessons, stories and drills
npm run dev
```

`scripts/import-vocab.ts` and `scripts/import-kanji.mjs` fill in the word and kanji lists. They read source files from `data/`, which are not in this repository.

## Test it

```bash
npm test          # logic
npm run build     # needed before the browser tests
npm run test:e2e  # in a browser, at phone and desktop size
```

The browser tests use a stand-in for Supabase Auth and refuse to run against a database that is not on your own machine.

## How accounts stay separate

- The server works out who you are from the verified Supabase token (`lib/auth.ts`), never from a header or a request body.
- Every query for personal data is filtered by that account.
- Row level security is on for every table, so the public Supabase key cannot read or change rows directly.
- Shared content, such as kana, cannot be changed through the app.
- Settings lets you download everything stored about you, or delete it.

## Thanks

Stroke data comes from [KanjiVG](https://kanjivg.tagaini.net). The app's Sources page lists every source and its licence.
