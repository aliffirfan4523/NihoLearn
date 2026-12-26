# 2.5D town: where the work stands

In the app, but hidden: the walking street is still the main one.

Source lib/town25, build `npm run build:town` (public/town25, served behind /street?town=new), checks scripts/town25/checks.
Sample: https://claude.ai/artifact/ALGZ52KKRQ2zfZaxswPuKj (build with THEME=theme.mp3).
Done: 13 areas with rooms, zones, GTA-style radar and map, app switch, regions engine with airport (zones.ts, airport.ts).
Done: Snow Country, Old Capital, Coral Isles with rooms, 28 new characters with recorded voices (public/voices/town).
Checked: tsc, the checks scripts, tests/e2e/town25.spec.ts and walk.spec.ts on phone and desktop sizes.
Before go-live: the town page loads Google Fonts (the app hosts its own); its progress is saved with the account (Town25Save), apart from the street's; nobody fluent has checked the Japanese or voices.

## Cats and hidden letters (branch town25/cats-letters)
- cats.ts: the eight cats stand near their old homes, Talk opens a list (meow, coat word, Play as). The bag lists them.
- letters.ts: the street's 30 rows (142 letters, lib/street/hidden.ts). One letter a row a day, taking turns behind its house and in a corner of an area. 20 yen, 100 more for a row. Kept in save.flags ("letters.*", "cats.*"). Always traced: the town cannot know which letters the app says are known.
- They replace the sample's one walk-over letter per area. A grey building is coloured by a letter from its part of town.
- pad.ts: openPad(characters, { title, mode, strokes, speak, onDone }) is the writing square for anything in the town.
- A build outside the app needs MEOWS=url (and the meows beside it), as VOICES does.

## Story and quests (branch town25/story)
story/log.ts quest log, story/chapters.ts 7 chapters, story/write.ts writing square (`openWriter(chars, why, done, sound?)`),
story/play.ts dialogue, list, locks. Chapters open zones and flights; "Quests" button > "Open every place" skips them
(save flag `story_open`; set it in checks that jump about). Check: scripts/town25/checks/story-test.mjs.
Story lines have no recordings yet (device voice) and nobody fluent has checked them.
- Street features (merged): extra talks, friendship and presents, Tama's house (door tama-home), two fishing games, Auto time with weather. written.ts holds letters learned.

Life in the town (lib/town25/alive): routines (folk.ts, set `stay: true` on someone who must not leave their spot), animals, traffic, train, boats, and place sounds made in code (no recordings, under the Effects volume). Movement off stops it all. Homes of animals and road lanes are lists at the top of animals.ts and traffic.ts.
