# Rooms for the 2.5D sample of NihoLearn

A playable, standalone sample (not the live app) of a Japanese-learning town seen from above and a little in front,
like a farming RPG, but original. The player is Tama, a calico cat. You are adding the insides of buildings.

The owner's words: "make a room for every house or place, and for supermarket or train, use the exact concept that
use in standard world ... i wanna make it more big game than standard one". So a place must work the way it does in
real life in Japan, with several steps, things to choose, and Japanese to learn along the way.

## Files
- `/home/user/niholearn/lib/town25/rooms/api.ts`: the whole interface (Room, Spot, Thing, Game, STOPS). Read it first. Do not edit it.
- `/home/user/niholearn/lib/town25/main.ts`: the game. Read only what you need (search "Indoors", "drawRoom", "const game"). Do not edit it.
- Your own file `rooms/<yours>.ts`, which exports `rooms: Record<string, RoomMaker>`. Edit only that file
  (you may add more files named `rooms/<yours>-*.ts`). Other helpers are editing the other room files right now.
- The app's repository is at `/home/user/niholearn` (read only; import from it with `@/...`). Useful:
  `lib/street/goods.ts` (things to buy, already known to the bag by id), `lib/street/town-art.ts`
  (`goodArt(id)`, `fixtureArt(id)`, `shelf()`), `lib/street/town.ts` (`PLACES`: fixtures, words, hosts per place),
  `lib/street/rooms.ts` (`ROOM_THINGS`: three words per street house), `lib/street/room-art.ts` (their pictures),
  `lib/street/people-art.ts` (looks of people), `lib/street/talks/*.ts` (lines people already say, checked for level).

## Build and check (see AREAS-BRIEF.md)
    npx tsc -p tsconfig.json                      # your file must have no errors
    mkdir -p /tmp/<yours> && cp theme.mp3 /tmp/<yours>/ && OUT=/tmp/<yours> ROOMS=<yours> node build.mjs
    node rooms-test.mjs /tmp/<yours> [room ids]   # desktop, phone and sideways-phone screenshots, reach check
`ROOMS=` keeps other people's unfinished files out of your build. LOOK at your screenshots with the Read tool and fix
what looks wrong or plain. To test a flow (buy, pay, ride), write your own Playwright script in /tmp/<yours>/ (cwd
/home/user/topdown so that `playwright-core` resolves); `window.sample` gives `enter(id)`, `room`, `game`, `me`, `out()`.

## Rules
- Palette from api.ts. No green at all. Pixel art made with `make()` rectangles, in the style of the game: dark `INK`
  outlines, flat colours, a little shading. Rooms must feel furnished and specific, not an empty floor with a counter.
- Room size about 200 to 320 wide and 160 to 220 high. A phone held upright sees about 200 x 350 scene pixels, one held
  sideways about 470 x 135. The doormat is at the bottom middle: keep a clear path from it. Every spot must be
  reachable on foot (the test checks this) and spots should not overlap each other.
- Japanese must be correct, natural, polite shop Japanese where it is a shop, and mostly beginner level (JLPT N5).
  Write kana with spaces between words as the game does (kanji only in the kanji-town houses, always with a reading).
  Every `say()` line with Japanese needs matching romaji and English. Do not invent facts about Japan. If unsure, keep it simple.
- All interaction through `game.say`, `game.menu`, `game.toast` and spots, so it works with touch, mouse and keyboard.
  A menu stays open until `closeMenu()`; call `menu` again to refresh it after a choice.
- Money and items are pretend. State that must last goes in `game.save.flags` (prefix your module name; call
  `game.keep()`), since a room is made afresh every time Tama walks in. Never let the player get stuck (for example with
  no money for a fare and no way to earn some).
- Keep the code plain and readable, with short comments where something is not obvious.
- No network requests, no external images or libraries.

When done, reply with: the room ids you made, what each place lets you do (one line each), anything another module needs
to know (money you hand out, item ids, flags), and anything you could not finish or are unsure about (especially Japanese).
