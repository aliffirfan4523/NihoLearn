# New areas for the 2.5D map

Read `BRIEF.md` first: the same owner, style and rules (palette from rooms/api.ts, NO green, Japanese correct and about N5
with romaji and English, no invented facts, pretend money, plain code). Then read `areas/api.ts` (do not edit it).

The owner asked to use a long list of real Japanese places as reference, with MADE-UP names and logos for anything real
(no real station, shop, chain, brand, temple or town names anywhere in the game, including on signs and in talk).

## Your file
`lib/town25/areas/<yours>.ts`, exporting `areas: Area[]` with TWO areas stacked in your column (you may add `areas/<yours>-*.ts`).
Edit only your files. Do not edit main.ts: if the engine truly lacks something, say so in your reply.

## The ground you get
The world is 7400 x 1320, cut into regions that are flown between: Hanami City (x 0..3800, done), Snow Country
(3800..5000), Old Capital (5000..6200), Coral Isles (6200..7400). Your column is 600 wide, from your x0 to x0+600.
Roads already there (drawn over your paint, keep them clear): a horizontal road y 236..258 across your whole column, a
horizontal road y 990..1026 across it, and a vertical road x0+286..x0+314 from y 236 to 1026. Your top area is
box [x0, 0, x0+600, 620], your bottom area [x0, 620, x0+600, 1320]. The two columns of a region join at those horizontal
roads, so nothing may block them there; nobody walks into another region. Water or cliffs must leave the roads passable
(draw a bridge and block around it). Nothing may stand on a road. Leave x0+250..x0+340, y 170..232 free in a region's
first column (the airport bus stop goes there). `go` for each area is a point on a road. Block the edge of your own
water with world.block. Paint your whole ground (all 600 x 1320 of it, the region has no ground of its own beyond a
flat lilac) and fill it well: a street should feel like a street, with things standing along it, people walking, lights
for the evening, signposts. Each area has a memorable landmark, at least 4 doors with rooms behind them (prefer places
that DO something, the way the real thing works: several steps and choices), 3 or more people, one hidden kana. Make
pictures with `make(w, h, painter)` from rooms/api.ts; look at how areas/east*.ts and main.ts draw things and match
that quality, or better. Room ids must start with your module name.

## New characters
The owner asked for new characters with their own voices. Give your module at least 3, added with `world.folk(...)`
(see `Folk` in areas/api.ts): each with their own drawn sprite (14 x 25, not one of the old looks; give them clothes and
hair that fit the region), a `voice` description in Japanese (age, sex, manner; see scripts/voices/people.json for the
style; make every one sound clearly different), and 2 to 4 short lines (N5, kana with spaces, romaji, English). Their
lines will be recorded by a voice model, so write natural spoken Japanese, one or two sentences each.

## Build and check (in /home/user/topdown)
Run from /home/user/niholearn. Other helpers are writing the other modules at the same time: ignore their errors.

    npx tsc --noEmit -p tsconfig.json | grep <yours>
    OUT=/tmp/<yours> ROOMS=<yours> node scripts/town25/build.mjs
    export PLAYWRIGHT_CHROME=/usr/bin/google-chrome
    node scripts/town25/checks/area-test.mjs /tmp/<yours>      # reach check; writes whole-<Area>.png, go-<Area>.png. LOOK at them.
    node scripts/town25/checks/rooms-test.mjs /tmp/<yours> <your room ids>
Fix what looks empty, wrong or plain. Reply with: areas and doors made, what each does, anything unfinished or unsure.
