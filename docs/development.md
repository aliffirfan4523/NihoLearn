# Development

## You need

- Node.js 22
- A Postgres database
- A Supabase project, for sign-in

## Settings

Create `.env` in the project folder:

```bash
DATABASE_URL=""                 # Postgres, used by the app
DIRECT_URL=""                   # Postgres, used by migrations
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# optional
GITHUB_ISSUES_TOKEN=            # lets the suggestion box open GitHub issues
ADMIN_USER_IDS=                 # who may open /admin, comma separated
```

## Run it

```bash
npm install
set -a; . ./.env; set +a                        # gives psql the database address
npx prisma migrate deploy
npm run db:seed                                 # kana
psql "$DIRECT_URL" -f prisma/content-seed.sql   # lessons and drills
npm run dev
```

## Words and kanji

The word and kanji lists are not stored in this repository. To import them:

```bash
git clone https://github.com/jamsinclair/open-anki-jlpt-decks data/jlpt-word-list
git clone https://github.com/AnchorI/jlpt-kanji-dictionary data/jlpt-kanji-dictionary
npx tsx scripts/import-vocab.ts
node scripts/import-kanji.mjs
```

A fresh import can give slightly different counts from the live site. The video list is not in the repository either, so the Watch page starts empty.

## Test it

```bash
npm test          # logic
```

With `DATABASE_URL` set to a database on your own machine, `npm test` also runs the review and lesson tests (`tests/unit`). They need the word and kanji lists, imported as above.

The browser tests need a Postgres database on your own machine, set up as above. They use a stand-in for Supabase Auth and refuse to run against any other host. The default address is `postgresql://lab:lab@localhost:5432/niho`; set `TEST_DATABASE_URL` to change it.

```bash
NEXT_PUBLIC_SUPABASE_URL=http://localhost:9999 NEXT_PUBLIC_SUPABASE_ANON_KEY=test npm run build
npx playwright install chromium   # once
npm run test:e2e                  # in a browser, at phone and desktop size
```

## Release

The live site is deployed by Vercel from `master`, so work on a branch. Keep the server region next to the database (`vercel.json`). When a change goes live, add it to `lib/whats-new.ts`.

A database change needs its migration run on the live database before the code that uses it is merged. Some earlier migrations were applied to the live database by hand, so check `npx prisma migrate status` and mark those with `prisma migrate resolve --applied` before running `migrate deploy` there.
