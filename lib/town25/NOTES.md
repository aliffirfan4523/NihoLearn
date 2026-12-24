# 2.5D town: where the work stands (branch street/2-5d; never merge to master without a yes)

Source lib/town25, build `npm run build:town` (public/town25, served behind /street?town=new), checks scripts/town25/checks.
Sample: https://claude.ai/artifact/ALGZ52KKRQ2zfZaxswPuKj (build with THEME=theme.mp3).
Done: 13 areas with rooms, zones, GTA-style radar and map, app switch, regions engine with airport (zones.ts, airport.ts).
Doing: Snow Country, Old Capital, Coral Isles (areas/snow*, old*, isle*), new characters (world.folk).
Next: record the new characters' lines with Irodori-TTS (scripts/voices/act.py), files voices/<id>/<n>.mp3.
