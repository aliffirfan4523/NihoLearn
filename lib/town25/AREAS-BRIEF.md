# New areas for the 2.5D map

Read `BRIEF.md` first: the same owner, style and rules (palette from rooms/api.ts, NO green, Japanese correct and about N5
with romaji and English, no invented facts, pretend money, plain code). Then read `areas/api.ts` (do not edit it).

The owner asked to use a long list of real Japanese places as reference, with MADE-UP names and logos for anything real
(no real station, shop, chain, brand, temple or town names anywhere in the game, including on signs and in talk).

## Your file
`areas/<yours>.ts`, exporting `areas: Area[]` with TWO areas stacked in your column (you may add `areas/<yours>-*.ts`).
Edit only your files. Do not edit main.ts: if the engine truly lacks something, say so in your reply.

## The ground you get
The world is 3800 x 1320. The old town is x 0..2000. Your column is 600 wide, from your x0 to x0+600.
Roads already there (drawn over your paint, keep them clear): a horizontal road y 236..258 across your whole column, a
horizontal road y 990..1026 across it, and a vertical road x0+286..x0+314 from y 236 to 1026. Your top area is
box [x0, 0, x0+600, 620], your bottom area [x0, 620, x0+600, 1320]. Columns join their neighbours at those horizontal
roads, so nothing may block them at your left and right edges. Water or cliffs must leave the roads passable (draw a
bridge and block around it). Nothing may stand on a road. `go` for each area is a point on a road. Block the edge of
your own water with world.block. Fill the ground well: a street should feel like a street, with things standing along it,
people walking, lights for the evening, signposts. Each area has a memorable landmark, at least 4 doors with rooms behind
them (prefer places that DO something, the way the real thing works: several steps and choices), 3 or more people, one
hidden kana. Make pictures with `make(w, h, painter)` from rooms/api.ts (`art`, `label` are there too); look at how
main.ts draws houses, the pond and the bridges, and match that quality. Room ids must start with your module name.

## Build and check (in /home/user/topdown)
    npx tsc -p tsconfig.json
    mkdir -p /tmp/<yours> && cp theme.mp3 /tmp/<yours>/ && OUT=/tmp/<yours> ROOMS=<yours> node build.mjs
    node area-test.mjs /tmp/<yours>        # reach check; writes whole-<Area>.png and go-<Area>.png. LOOK at them.
    node rooms-test.mjs /tmp/<yours> <your room ids>
Fix what looks empty, wrong or plain. Reply with: areas and doors made, what each does, anything unfinished or unsure.
