# How NihoLearn works

## The stroke checker (`lib/strokes`)

Each character is a list of reference strokes taken from KanjiVG. When you lift your finger, the line you drew is resampled and compared with the stroke expected next:

- **Shape and place:** how far your line is from the reference, with limits that grow with the length of the stroke.
- **Direction:** the same line compared backwards.
- **Order:** whether it matches a later stroke clearly better than the expected one.
- **Completeness:** lines that are far too short, or that leave off their ending, are refused.

On a blank square there is no guide, so your first strokes set the size and position and later ones are fitted to them. The result names the problem (order, direction or shape) so the app can explain it. A learner can also turn off order and direction. The limits are set by the cases in `lib/strokes/judge.test.ts`.

## Reviews (`lib/reviews`)

Each item remembered on or after its due day waits longer: 1, 3, 7, 14, 30, 60, 120, then 240 days. A miss brings it back tomorrow and halves its stage. Missing a day costs nothing.

A kana counts as known once you have written it from memory on three different days. Progress numbers come only from your own answers.

## Accounts and data safety

- The server works out who you are from the verified Supabase token (`lib/auth.ts`), never from a header or a request body.
- Every query for personal data is filtered by that account.
- Row level security is on for every table, so the public Supabase key cannot read or change rows directly.
- Shared content, such as kana, cannot be changed through the app.
- Settings lets you download everything stored about you, or delete it.
- The admin page opens only for the owner's account.

## Audio

Letters, common words and sentences are recorded ahead with VOICEVOX. People in the town, and the narrator who reads the stories, are recorded with Irodori-TTS. Words with no recording use the device's Japanese voice, and then an online voice. The scripts are in `scripts/voices/`.

## Offline and reminders

`public/sw.js` keeps recently opened pages for when there is no connection, never sign-in, settings, admin or API responses. The town is usually reached by a tap, which the worker does not see as opening a page, so the app asks for it to be kept once it has loaded. Answers given offline wait on the device and are sent later. Reminders are web push messages, sent when the GitHub workflow `.github/workflows/reminders.yml` calls the site.

## Where the code lives

| Folder | What is in it |
|---|---|
| `app/` | Pages and API routes |
| `components/` | Interface, grouped by screen |
| `lib/strokes`, `lib/reviews`, `lib/learn`, `lib/path` | Writing, review timing, lessons and the path |
| `lib/street` | The older side-on street, its people, quests and events |
| `lib/town25` | The town seen from above, the main street. Built into its own page by `npm run build:town` |
| `lib/stories`, `lib/videos`, `lib/everyday` | Stories, video subtitles and everyday Japanese |
| `prisma/` | Database schema, migrations and seeds |
| `scripts/` | Importing words and kanji, recording voices, building the town |
| `tests/` | Browser tests, test helpers and the handwriting page |
