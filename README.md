# NihoLearn

NihoLearn helps you learn Japanese: hiragana and katakana, then the words, kanji and grammar of the JLPT levels. Live at [niholearn.chiai.my](https://niholearn.chiai.my).

## What is inside

- Hiragana and katakana charts with stroke order, sound and quizzes
- 7,972 words and 2,136 kanji from N5 to N1, and 15 N5 grammar lessons
- Practice drills for listening, reading, verb forms, particles and more
- Progress that comes only from your own answers. When there is nothing to show yet, the page says so.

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
