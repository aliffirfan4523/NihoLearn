# 2.5D town: where the work stands (branch street/2-5d; never merge to master without a yes)

Source lib/town25, build `npm run build:town` (public/town25, served behind /street?town=new), checks scripts/town25/checks.
Sample: https://claude.ai/artifact/ALGZ52KKRQ2zfZaxswPuKj (build with THEME=theme.mp3).
Done: 13 areas with rooms, zones, GTA-style radar and map, app switch, regions engine with airport (zones.ts, airport.ts).
Done: Snow Country, Old Capital, Coral Isles with rooms, 28 new characters with recorded voices (public/voices/town).
Checked: tsc, the checks scripts, tests/e2e/town25.spec.ts and walk.spec.ts on phone and desktop sizes.
Before go-live: the town page loads Google Fonts (the app hosts its own); its money, bag and letters are kept on the device only, apart from the app's; nobody fluent has checked the Japanese or voices.
Life in the town (lib/town25/alive): routines (folk.ts, set `stay: true` on someone who must not leave their spot), animals, traffic, train, boats, and place sounds made in code (no recordings, under the Effects volume). Movement off stops it all. Homes of animals and road lanes are lists at the top of animals.ts and traffic.ts.
