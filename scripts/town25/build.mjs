import * as esbuild from "esbuild";
import fs from "node:fs";

import path from "node:path";
import { fileURLToPath } from "node:url";

// Builds the 2.5D town into one page. The app serves it from public/town25/ (behind a switch).
// OUT=dir writes elsewhere, THEME=url says where the music is, ROOMS=a,b builds only those room modules.
// PACKS=1 (with a relative VOICES) joins the room voices into one file for each person, for the sample.
const R = fileURLToPath(new URL("../..", import.meta.url));
const OUT = process.env.OUT ?? path.join(R, "public/town25");
const result = await esbuild.build({
  entryPoints: [path.join(R, "lib/town25/main.ts")], bundle: true, write: false, define: { __VOICES__: JSON.stringify(process.env.VOICES ?? "/voices/town"), __MEOWS__: JSON.stringify(process.env.MEOWS ?? "/meows"), __PACKS__: String(!!process.env.PACKS) }, format: "iife", minify: !process.env.PLAIN, charset: "utf8", tsconfig: path.join(R, "tsconfig.json"),
  plugins: [{ name: "some", setup(b) {
    if (!process.env.ROOMS) return;
    b.onResolve({ filter: /^\.\/(houses|places|shops|station|east1|east2|east3|snow1|snow2|old1|old2|isle1|isle2|lake1)$/ }, (a) => (process.env.ROOMS.split(",").includes(a.path.slice(2)) ? undefined : { path: a.path, namespace: "none" }));
    b.onLoad({ filter: /.*/, namespace: "none" }, () => ({ contents: "export const rooms = {}; export const areas = [];", loader: "js" }));
  } }],
});
const js = result.outputFiles[0].text.replaceAll("</script", "<\\/script");
/** The app hosts its own fonts, and so does the town. FONTS=google links them instead, for a copy kept outside the app. */
function ownFonts() {
  const faces = ["dela-gothic-one/400", "klee-one/600", "zen-kaku-gothic-new/700", "zen-kaku-gothic-new/900"].map((face) => {
    const [family, weight] = face.split("/");
    const from = path.join(R, "node_modules/@fontsource", family);
    return fs.readFileSync(path.join(from, `${weight}.css`), "utf8")
      .replace(/, url\([^)]*\.woff\) format\('woff'\)/g, "")
      .replace(/url\(\.\/files\/([^)]+)\)/g, (_, file) => {
        fs.mkdirSync(path.join(OUT, "fonts"), { recursive: true });
        fs.copyFileSync(path.join(from, "files", file), path.join(OUT, "fonts", file));
        return `url(fonts/${file})`;
      })
      .replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "");
  });
  return `<style>${faces.join("")}</style>`;
}
const fonts = process.env.FONTS === "google"
  ? `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Klee+One:wght@600&family=Zen+Kaku+Gothic+New:wght@700;900&display=swap">`
  : ownFonts();
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>New town (trial) | NihoLearn</title>
<meta name="claude:search" content="A playable pixel-art world seen from above and slightly in front. Walk a cat through Japanese streets, a city, an old town, a park, a market and a seaside, talk to people, find hidden letters and jump around with the map. For keyboard or touch.">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
${fonts}
<style>
html,body{margin:0;height:100%;overflow:hidden;background:#8D70D6}
body{font-family:'Zen Kaku Gothic New','Noto Sans JP',system-ui,sans-serif;color:#2A1C18;font-weight:700;user-select:none;-webkit-user-select:none}
#view{position:fixed;inset:0;width:100%;height:100%;touch-action:none;image-rendering:pixelated;outline:none}
#near-said{position:fixed;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.px{background:#fff;border:2px solid #2A1C18;box-shadow:0 4px 0 #2A1C18}
#top{position:fixed;top:10px;left:10px;right:10px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;pointer-events:none}
#card{max-width:240px;padding:6px 10px;font-size:13px;line-height:1.35}
#found{font-size:18px;letter-spacing:.1em}
button{font:900 16px 'Zen Kaku Gothic New',system-ui,sans-serif;color:#2A1C18;cursor:pointer;min-height:44px;padding:4px 14px}
button:focus-visible{outline:3px solid #2A1C18;outline-offset:3px}
#gear{pointer-events:auto;min-width:92px}
#settings{position:fixed;inset:0;background:#2a1c18aa;display:flex;align-items:center;justify-content:center;z-index:5}
.sheet{width:min(380px,calc(100% - 20px));max-height:calc(100% - 16px);overflow:auto;box-sizing:border-box;padding:10px 12px 14px}
.head{display:flex;justify-content:space-between;align-items:center}
.row{display:flex;align-items:center;gap:8px;margin-top:10px;min-height:44px}
.row b{display:block;width:68px;flex:none;font-size:14px}
.row button{flex:1;padding:4px;min-width:0}
.row input{flex:1;min-width:0;accent-color:#4B2A20;height:32px}
.is{width:40px;text-align:right;font-size:13px}
#reset{width:100%;margin-top:14px}
.row button[aria-pressed=true]{background:#4B2A20;color:#fff}
@media (max-height:420px){.sheet{width:min(720px,calc(100% - 20px))}.rows{display:grid;grid-template-columns:1fr 1fr;column-gap:18px}.head button,.row button,#reset{min-height:32px}.row{margin-top:6px;min-height:36px}#reset{margin-top:8px}}
.no-romaji #talk.line #romaji,.no-english #talk.line #en{display:none}
.large #keys{grid-template-columns:88px 88px}
.large #keys button{height:72px;font-size:19px}
.large #keys #act{height:76px}
.large #stick{width:132px;height:132px}
.large #knob{width:60px;height:60px}
.swapped #stick{left:auto;right:16px}
.swapped #keys{right:auto;left:14px}
@media (max-height:420px){.large #stick{width:112px;height:112px}.large #keys{grid-template-columns:repeat(3,82px)}.large #keys button,.large #keys #act{height:66px}}
#stick{position:fixed;left:16px;bottom:18px;width:104px;height:104px;border-radius:50%;background:#ffffffb0;touch-action:none;display:flex;align-items:center;justify-content:center}
#knob{width:48px;height:48px;border-radius:50%;background:#4B2A20;display:block;pointer-events:none}
#keys{position:fixed;right:14px;bottom:20px;display:grid;grid-template-columns:72px 72px;gap:10px 8px}
#keys button{padding:4px;touch-action:none}
#sprint,#jump{height:56px}
#jump{background:#FFB938}
#sprint[aria-pressed=true]{background:#4B2A20;color:#fff}
#act{grid-column:1/-1;height:60px;background:#FF7F5C}
#act:disabled{background:#EFE7FF;color:#57433B;cursor:default}
#hint{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);padding:6px 12px;font-size:14px;white-space:nowrap}
#talk{position:fixed;left:50%;bottom:170px;transform:translateX(-50%);width:min(420px,calc(100% - 24px));box-sizing:border-box;padding:10px 14px 14px;text-align:center}
#who{font-size:12px;color:#57433B}
#ja{font:600 26px/1.35 'Klee One','Noto Sans JP',serif}
#romaji{font-size:14px;color:#57433B}
#en{font-size:15px;margin:2px 0 8px}
#talk button{min-height:40px;margin:0 4px}
[hidden]{display:none!important}
@media (hover:hover) and (pointer:fine){#stick,#act{display:none}#talk{bottom:64px}}
@media (pointer:coarse){#hint,#shut{display:none}}
@media (max-height:420px){#keys{grid-template-columns:repeat(3,70px)}#act{grid-column:auto;height:56px}#talk{bottom:8px;left:128px;right:252px;width:auto;transform:none}#ja{font-size:20px}#en{margin-bottom:4px}}
#where{font-weight:900;font-size:14px}
#side{display:flex;flex-direction:column;align-items:flex-end;gap:10px;pointer-events:auto}
#mini{padding:3px;min-height:0;display:flex;flex-direction:column;align-items:center;font-size:12px}
#little{display:block;width:120px;image-rendering:pixelated}
@media (max-width:520px),(max-height:420px){#little{width:78px}#where{font-size:12px}#card{max-width:200px;font-size:11px}#found{font-size:14px}}
@media (max-height:420px){#side{flex-direction:row}}

/* ── The town's own furniture: wooden signboards, paper, a shop curtain ── */
:root{--cocoa:#4B2A20;--ink:#2A1C18;--cream:#FFF3DC;--wood:#C08A5A;--coral:#FF7F5C;--gold:#FFB938;--wisteria:#A98BEB}
.ico{width:24px;height:24px;display:block}
.px{border:3px solid var(--ink);border-radius:10px;background:var(--cream);box-shadow:inset 0 -3px 0 #E8C9A0,0 4px 0 var(--ink)}
button.px{transition:transform .09s,box-shadow .09s,filter .09s}
button.px:active:not(:disabled){transform:translateY(3px);box-shadow:inset 0 -1px 0 #E8C9A0,0 1px 0 var(--ink)}
@media (hover:hover){button.px:hover:not(:disabled){transform:scale(1.04);filter:brightness(1.05)}button.px:hover:not(:disabled) .ico{animation:wiggle .5s steps(4) 1}#mini:hover #little{filter:saturate(1.3)}}
@keyframes wiggle{25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}
/* The sign that hangs in the corner. */
#card{position:relative;padding-top:9px;max-width:220px}
#card>i{position:absolute;top:-10px;width:4px;height:22px;background:var(--ink)}
#card>i:first-child{left:18px}#card>i:nth-child(2){right:18px}
.board{position:relative;background:var(--wood);border:3px solid var(--ink);border-radius:6px;box-shadow:inset 0 0 0 3px var(--cocoa),0 4px 0 var(--ink);padding:8px 14px 9px;text-align:center;color:var(--ink)}
#where-ja{font:600 22px/1.15 'Klee One',serif;color:#fff;text-shadow:2px 2px 0 var(--cocoa)}
#where{font:400 12px 'Dela Gothic One','Zen Kaku Gothic New',sans-serif;color:var(--ink)}
#found{flex-wrap:wrap;display:flex;gap:3px;justify-content:center;margin:5px 0 2px}
#found i{width:18px;height:19px;border-radius:4px;background:var(--cocoa);font:700 12px/19px 'Zen Kaku Gothic New',sans-serif;font-style:normal;color:var(--ink)}
#found i.got{background:var(--gold);box-shadow:inset 0 0 0 2px var(--cream),0 0 0 2px var(--ink)}
#goal{font-size:11px}
#next{display:block;width:100%;margin-top:8px;min-height:36px;padding:4px 8px;font-size:12px;line-height:1.25;text-align:left;pointer-events:auto}
#house[hidden]{display:none}
#house{background:#FF7E5C}
#house,#leave,#pages{min-height:40px;padding:2px 10px;font-size:13px;pointer-events:auto}
#gear{min-width:0;width:48px;height:48px;min-height:0;padding:0;border-radius:50%;display:flex;align-items:center;justify-content:center}
@media (hover:hover){#gear:hover:not(:disabled) .ico{animation:turn .6s steps(6) 1}}
@keyframes turn{to{transform:rotate(180deg)}}
#mini{border-width:4px;border-color:var(--cocoa);background:var(--cream)}
#keys button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;line-height:1;font-size:13px}
#keys b{display:none}
#act[data-kind="Talk"] b[data-for="Talk"],#act[data-kind="Go in"] b[data-for="Go in"],#act[data-kind="Read"] b[data-for="Read"],#act[data-kind="Close"] b[data-for="Close"],#act[data-kind="Use"] b[data-for="Use"],#act[data-kind="Write"] b[data-for="Use"],#act[data-kind="Leave"] b[data-for="Go in"]{display:block}
#sprint,#jump{border-radius:16px;background:var(--cream)}#jump{background:var(--gold)}#act{border-radius:16px;background:var(--coral)}
#sprint[aria-pressed=true]{background:var(--cocoa);color:#fff}
#act:disabled{background:var(--cream);color:#8A7268;opacity:.85}
#stick{border-radius:50%;background:#FFF3DCb8}
#knob{background:var(--cocoa);box-shadow:inset 0 -5px 0 var(--ink),inset 0 0 0 3px var(--wood)}
/* The shop curtain over a panel. */
.noren{height:18px;margin:-10px -12px 8px;background:repeating-linear-gradient(90deg,var(--cocoa) 0 34px,var(--ink) 34px 37px);-webkit-mask:linear-gradient(#000 0 0) top/100% 11px no-repeat,repeating-linear-gradient(90deg,#000 0 34px,#0000 34px 37px) bottom/100% 8px no-repeat;mask:linear-gradient(#000 0 0) top/100% 11px no-repeat,repeating-linear-gradient(90deg,#000 0 34px,#0000 34px 37px) bottom/100% 8px no-repeat}
.title{font:400 19px 'Dela Gothic One',sans-serif}
.row b{font-size:13px}
.row[hidden]{display:none}
.row [data-set=time]{font-size:12px;padding:4px 1px}
.row input{appearance:none;-webkit-appearance:none;background:transparent}
.row input::-webkit-slider-runnable-track{height:12px;border:2px solid var(--ink);border-radius:8px;background:linear-gradient(90deg,var(--coral) var(--at),#fff var(--at))}
.row input::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-8px;border-radius:50%;background:var(--gold);border:3px solid var(--ink);box-shadow:inset 0 -3px 0 #C97F1E;cursor:grab}
.row input::-moz-range-track{height:8px;border:2px solid var(--ink);border-radius:8px;background:#fff}
.row input::-moz-range-progress{height:8px;background:var(--coral)}
.row input::-moz-range-thumb{width:18px;height:18px;border-radius:50%;background:var(--gold);border:3px solid var(--ink)}
.row button[aria-pressed=true]{background:var(--cocoa);color:#fff;box-shadow:inset 0 -3px 0 var(--ink),0 4px 0 var(--ink)}
/* Talking, with the face of who speaks. */
#talk{background:var(--cream);padding-top:16px}
#dialect{font-size:12px;opacity:.75;margin:0 0 6px}
#face{position:absolute;left:-6px;top:-30px;width:56px;height:56px;image-rendering:pixelated;background:var(--wisteria);border:3px solid var(--ink);border-radius:12px}
#face[hidden]{display:none}
#who{display:inline-block;background:var(--cocoa);color:#fff;border-radius:6px;padding:1px 12px}
/* The name of a place, as you walk into it. */
#banner{position:fixed;left:50%;top:22%;transform:translateX(-50%);pointer-events:none;text-align:center;background:var(--cocoa);color:#fff;border:3px solid var(--ink);box-shadow:inset 0 0 0 3px var(--gold),0 5px 0 var(--ink);border-radius:8px;padding:8px 26px 10px;white-space:nowrap;animation:drop 2.2s both}
#banner b{display:block;font:600 30px 'Klee One',serif}
#banner span{font:400 13px 'Dela Gothic One',sans-serif;color:var(--gold)}
@keyframes drop{0%{opacity:0;transform:translate(-50%,-16px)}12%,80%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-8px)}}
.swapped #keys{left:14px;right:auto}
@media (max-width:520px),(max-height:420px){#card{max-width:170px}.board{padding:6px 8px 7px}#where-ja{font-size:17px}#where{font-size:10px}#found i{width:15px;height:16px;font-size:10px;line-height:16px}#goal{display:none}#banner b{font-size:22px}}
@media (max-height:420px){.noren{display:none}#keys button{flex-direction:column}#face{width:40px;height:40px;top:-14px}#banner{top:12px}}
/* ── Conversations: who is speaking, what they say, what you can say back ── */
.x,.again{flex:none;display:grid;place-items:center;padding:0;width:40px;height:40px;min-height:40px;color:var(--ink)}
.x svg,.again svg{width:18px;height:18px}
button.px.again{background:#FFE3A3}
#talk{text-align:left;padding:12px 14px 14px;width:min(440px,calc(100% - 24px))}
#talk .head,#menu .head{display:flex;align-items:center;gap:10px;justify-content:flex-start;margin:0 0 8px}
#talk .head .x,#menu .head .x{margin-left:auto}#settings .head .x{margin-left:auto}
#face,#menu-face{position:static;flex:none;width:52px;height:52px;image-rendering:pixelated;background:var(--wisteria);border:3px solid var(--ink);border-radius:12px;box-sizing:border-box}
#face[hidden],#menu-face[hidden]{display:none}
#face:not([hidden]),#menu-face:not([hidden]){margin-top:-30px;box-shadow:0 3px 0 var(--ink)}
#who,#menu.says .title{display:inline-block;background:var(--cocoa);color:#fff;border-radius:8px;padding:3px 12px;font:900 14px/1.4 'Zen Kaku Gothic New','Noto Sans JP',sans-serif}
#menu.says .title:empty{display:none}
.speech{display:flex;align-items:flex-start;gap:10px}
#ja,#menu-ja{flex:1;min-width:0;font:600 23px/1.55 'Klee One','Noto Sans JP',serif;line-break:strict;word-break:keep-all;overflow-wrap:anywhere}
#romaji{font-size:13px;margin-top:2px;color:#6E5548}
/* Word by word: the Japanese, how it is read under it, and what it means under that. */
.w{display:inline-flex;flex-direction:column;align-items:center;vertical-align:top;margin:0 .2em 8px 0;line-height:1.3}
.w::after,.w::before{font-family:'Zen Kaku Gothic New','Noto Sans JP',sans-serif;line-height:1.25;word-break:normal;letter-spacing:0}
.w::before{content:attr(data-r);order:1;font-size:12px;font-weight:500;color:#6E5548;border-top:2px dotted var(--gold);padding-top:2px;align-self:stretch;text-align:center}
.w::after{content:attr(data-m);order:2;font-size:12px;font-weight:700;color:#8A3A22;max-width:9em;text-align:center}
.no-romaji .w::before{content:""}.no-english .w::after{content:none}.no-romaji.no-english .w::before{display:none}
#menu[data-look=quiz] #menu-ja .w::after{content:none}
#talk.line #romaji{display:none}
#en{font-size:15px;margin:2px 0 0;color:var(--ink)}
#menu-note{margin:2px 0 0;font-size:14px;line-height:1.45}
#menu-status{margin:0 0 4px;font-size:13px;font-weight:900;color:#8A3A22;white-space:pre-line}#menu-status.calm{color:inherit;font-weight:700}
#talk #more{display:block;margin:10px 0 0 auto;padding:0 18px}
button.px.go{background:var(--coral);color:var(--ink)}
#menu.says #menu-rows{border-top:2px dashed #D9B98C;margin-top:12px;padding-top:12px;gap:9px}
#menu.says #menu-rows button:not(.go)::before{content:"";flex:none;border-left:8px solid var(--coral);border-block:6px solid transparent}
#menu.says #menu-rows b{font:600 18px/1.4 'Klee One','Noto Sans JP',serif}
#menu-rows button.go{justify-content:center;justify-self:end;min-width:150px;min-height:44px;text-align:center}
#menu-rows button.go .words{flex:none;align-items:center}
#menu-rows button.go::after{content:"";border-left:10px solid var(--ink);border-block:7px solid transparent}
@media (orientation:portrait) and (max-width:520px){#menu.says{align-items:flex-end;background:#2a1c1866;padding-bottom:10px}#menu.says .sheet{width:calc(100% - 16px);max-height:calc(100% - 40px)}body:has(#menu.says:not([hidden])) #toast{top:8px;bottom:auto}#ja,#menu-ja{font-size:21px}}
@media (max-height:420px){#face:not([hidden]),#menu-face:not([hidden]){width:40px;height:40px;margin-top:-14px}#talk .head,#menu .head{margin-bottom:2px}#ja,#menu-ja{font-size:18px;line-height:1.45}#en,#menu-note{font-size:13px}.x,.again{width:34px;height:34px;min-height:34px}#talk #more{margin-top:4px}#menu.says #menu-rows{margin-top:6px;padding-top:6px}}
/* ── Each box looks like what it is for ── */
#menu-rows button.px>*{position:relative}
/* The quest journal: the one in hand, the ones waiting, the locked, the finished. */
#menu[data-look=journal] .sheet{background:#FBEBCB}
#menu[data-look=journal] #menu-rows{gap:0}
#menu[data-look=journal] #menu-rows button{border:0;border-radius:0;background:none;box-shadow:none;border-bottom:1px solid #DFC393;min-height:44px;padding:8px 4px}
#menu[data-look=journal] #menu-rows button.quest::before{content:"";flex:none;width:12px;height:12px;margin:0 4px;border-radius:50% 50% 50% 0;background:var(--coral);border:2px solid var(--ink);transform:rotate(-45deg)}
#menu[data-look=journal] #menu-rows button.now{flex-direction:column;align-items:stretch;gap:6px;background:var(--cocoa);color:#fff;border:3px solid var(--ink);border-radius:12px;box-shadow:0 4px 0 var(--ink);padding:10px 12px;margin-bottom:6px}
#menu[data-look=journal] .now b{font-size:19px}
#menu[data-look=journal] .now b::before{content:"★ ";color:var(--gold)}
#menu[data-look=journal] .now small{color:#F6E3C6;font-size:13px}
#menu[data-look=journal] .now em{align-self:flex-end;background:var(--gold);color:var(--ink);border-radius:8px;padding:3px 12px;font-size:13px}
#menu[data-look=journal] #menu-rows button.locked{opacity:1;margin-top:8px;border:2px dashed #B79A6B;border-radius:10px;justify-content:center;text-align:center;color:#7A6046}
#menu[data-look=journal] .locked small{color:#7A6046}
#menu[data-look=journal] #menu-rows button.done{opacity:1;min-height:30px;padding:4px}
#menu[data-look=journal] .done::before{content:"✓";flex:none;width:20px;text-align:center;font-weight:900;color:#3E7D45}
#menu[data-look=journal] .done b{font-size:13px;text-decoration:line-through;color:#7A6046}
#menu[data-look=journal] .done small{display:none}
#menu[data-look=journal] #menu-rows button.tool{border:0;justify-content:center;text-align:center;margin-top:10px;min-height:36px}
#menu[data-look=journal] .tool b{font-size:13px;text-decoration:underline;color:#6E5548}
#menu[data-look=journal] .tool small{font-size:11px}
/* The bag: two books to open, then the things as they sit in a bag. */
#menu[data-look=bag] .sheet{background:#F3DDBA}
#menu[data-look=bag] #menu-rows{grid-template-columns:repeat(6,1fr);gap:8px}
#menu[data-look=bag] button.book{grid-column:span 3;flex-direction:column;align-items:stretch;gap:4px;background:#8E5B46;color:#fff;padding:8px 10px}
#menu[data-look=bag] .book small{color:#FFF9EE}
#menu[data-look=bag] .book em{margin-top:auto;font-size:13px}
#menu[data-look=bag] .book em::before{content:"";display:block;height:7px;border-radius:4px;margin-bottom:3px;background:linear-gradient(90deg,var(--gold) var(--done,0%),#00000055 0)}
#menu[data-look=bag] button.thing{grid-column:span 2;flex-direction:column;justify-content:flex-start;gap:2px;text-align:center;padding:8px 4px;position:relative;background:#FFF8E8}
#menu[data-look=bag] .thing .pic{width:44px;height:44px}
#menu[data-look=bag] .thing .words{flex:none}
#menu[data-look=bag] .thing em{position:absolute;top:-6px;right:-4px;background:var(--coral);border:2px solid var(--ink);border-radius:10px;padding:0 6px;font-size:12px}
/* Cats: a wall of portraits, with a shadow for each one still to meet. */
#menu[data-look=cats] #menu-rows{grid-template-columns:repeat(3,1fr);gap:8px}
#menu[data-look=cats] #menu-rows button{flex-direction:column;justify-content:flex-start;text-align:center;gap:3px;padding:8px 4px;background:#FFF8E8}
#menu[data-look=cats] .pic{width:48px;height:48px}
#menu[data-look=cats] .words{flex:none}
#menu[data-look=cats] b{font-size:14px}
#menu[data-look=cats] em{font-size:12px;background:var(--gold);border-radius:8px;padding:0 8px}
#menu[data-look=cats] #menu-rows button:disabled{opacity:1;background:#E9D9BC;box-shadow:none;border-style:dashed}
#menu[data-look=cats] button:disabled::before{content:"？";display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#7A6258;color:#FFF3DC;font-size:22px;font-weight:900}
#menu[data-look=cats] button:disabled b{display:none}
/* The letter album: a square for every letter. */
#menu[data-look=album] #menu-rows{gap:4px}
#menu[data-look=album] #menu-rows button{border:0;border-radius:8px;background:none;box-shadow:none;border-bottom:1px solid #DFC393;padding:6px 2px}
#menu[data-look=album] b{display:flex;gap:5px}
#menu[data-look=album] b i{display:grid;place-items:center;width:34px;height:34px;border-radius:6px;border:2px dashed #C3A779;font:600 20px 'Klee One','Noto Sans JP',serif;font-style:normal}
#menu[data-look=album] b i.got{border:2px solid var(--ink);background:var(--gold)}
#menu[data-look=album] small{font-size:11px}
/* Tickets: a stub torn along its dots, with the fare on it. */
#menu[data-look=tickets] #menu-rows button{background:#EAF2FF;padding:0 0 0 12px;align-items:stretch;min-height:52px}
#menu[data-look=tickets] .words{justify-content:center;padding:5px 0}
#menu[data-look=tickets] em{display:grid;place-items:center;min-width:76px;border-left:3px dashed var(--ink);background:var(--gold);border-radius:0 7px 7px 0;padding:0 8px}
#menu[data-look=tickets] #menu-rows button::before{display:none}
/* A price list: the thing, a dotted leader, its price tag. */
#menu[data-look=prices] #menu-rows{gap:6px}
#menu[data-look=prices] #menu-rows button{background:#fff}
#menu[data-look=prices] #menu-rows button::before{display:none}
#menu[data-look=prices] em{background:var(--gold);border:2px solid var(--ink);border-radius:4px 10px 10px 4px;padding:2px 10px;font-size:14px}
/* Money in the hand: coins and notes to pick up, not sentences. */
#menu[data-look=coins] #menu-rows{grid-template-columns:repeat(6,1fr);gap:8px}
#menu[data-look=coins] #menu-rows button{grid-column:1/-1}
#menu[data-look=coins] #menu-rows button::before{display:none}
#menu[data-look=coins] #menu-rows button.money{grid-column:span 2;flex-direction:column;justify-content:center;text-align:center;gap:2px;padding:8px 2px;background:#DCE7D3}
#menu[data-look=coins] .money .pic{width:46px;height:34px}
#menu[data-look=coins] .money .words{display:none}
#menu[data-look=coins] em{font-size:15px}
/* The first welcome. */
#talk.welcome{border-color:var(--ink);background:#FFF3DC;box-shadow:0 0 0 4px var(--gold),0 6px 0 4px var(--ink)}
#talk.welcome #ja{font-size:30px;color:#8A3A22}
#talk.welcome .x{display:none}
#talk.welcome #more{margin:12px 0 0;width:100%;min-height:46px;font-size:16px}
/* Writing practice: squared paper with red guides. */
#pad .sheet,#write .sheet{background:#F7F1E1}
#pad .sheet>svg,#write svg{border:3px solid #B9483C;border-radius:4px;background:#FFFDF6;box-shadow:0 0 0 3px #F7F1E1,0 0 0 4px #B9483C}
#pad .top button{width:40px;height:40px;padding:0;display:grid;place-items:center}
#pad .top button[hidden]{display:none}
#pad .top svg{width:18px;height:18px;border:0;background:none;box-shadow:none}
#write-chars{font:600 24px 'Klee One','Noto Sans JP',serif;text-align:center}
/* The year: today's event up top, the rest down a string of dates. */
#menu[data-look=calendar] #menu-rows{gap:0}
#menu[data-look=calendar] #menu-rows button{border:0;border-radius:0;background:none;box-shadow:none;border-left:4px solid var(--coral);margin-left:6px;padding:7px 8px}
#menu[data-look=calendar] small{color:#8A3A22}
#menu[data-look=calendar] #menu-rows button.now,#menu[data-look=journal] #menu-rows button.now{grid-column:1/-1}
#menu[data-look=calendar] #menu-rows button.now{border:3px solid var(--ink);border-radius:12px;background:var(--coral);box-shadow:0 4px 0 var(--ink);margin:0 0 10px;padding:12px}
#menu[data-look=calendar] .now small{color:var(--ink)}
#menu[data-look=calendar] .now .pic{width:52px;height:52px}
#menu[data-look=calendar] .now b{font-size:19px}
/* Notices are slips that come and go, not buttons. */
#toast.px{background:var(--cocoa);color:#FFF3DC;border:2px solid var(--ink);border-left:8px solid var(--gold);border-radius:6px;box-shadow:0 3px 8px #0006;text-align:left}
/* Settings, in four groups. */
#settings h3{grid-column:1/-1;margin:12px 0 0;font:400 13px 'Dela Gothic One',sans-serif;color:#8A3A22;border-bottom:2px dashed #D9B98C;padding-bottom:2px}
#settings .row[role=group] button{border-radius:0;margin:0;box-shadow:none;border-width:2px}
#settings .row[role=group]{gap:0}
#settings .row[role=group] b{margin-right:8px}
#settings .row[role=group] button:first-of-type{border-radius:10px 0 0 10px}
#settings .row[role=group] button:last-of-type{border-radius:0 10px 10px 0}
.still button.px,.still #banner{transition:none;animation:none}.still button.px:hover .ico{animation:none!important}
#money{padding:2px 10px 4px;font-size:14px;font-weight:900}
#bag{min-width:0;width:48px;height:48px;min-height:0;padding:0;border-radius:50%;display:flex;align-items:center;justify-content:center}
#menu{position:fixed;inset:0;background:#2a1c1899;display:flex;align-items:center;justify-content:center;z-index:5}
#menu-note{margin:8px 0 0;font-size:13px;white-space:pre-line}
#menu-rows{display:grid;gap:10px;margin-top:10px;padding-bottom:4px}
#menu-rows button{display:flex;align-items:center;gap:10px;text-align:left;padding:6px 10px;min-height:48px}
#menu-rows button:disabled{opacity:.55;cursor:default}
#menu-rows .pic{flex:none;width:34px;height:34px;object-fit:contain;image-rendering:pixelated}
#menu-rows .words{flex:1;display:flex;flex-direction:column;min-width:0}
#menu-rows b{font-size:16px}
#menu-rows small{font-size:12px;color:#57433B}
#menu-rows em{font-style:normal;font-weight:900;white-space:nowrap}
#toast{position:fixed;left:50%;top:108px;transform:translateX(-50%);padding:6px 14px;font-size:13px;max-width:calc(100% - 40px);width:max-content;text-align:center;z-index:6;pointer-events:none}
@media (max-width:520px),(max-height:420px){#side{gap:8px}#bag,#gear{width:42px;height:42px}}
@media (max-height:420px){#side{flex-wrap:wrap-reverse;justify-content:flex-start;align-items:flex-start;max-width:330px}#toast{top:8px}#menu .sheet{width:min(560px,calc(100% - 20px))}#menu-rows{grid-template-columns:1fr 1fr;gap:8px}#menu-note{margin-top:2px}#menu-rows button.go{grid-column:1/-1}}

/* A short line must not cover a list or the sign. */
body:has(#menu:not([hidden])) #toast{top:auto;bottom:8px}
@media (max-width:520px){#toast{top:200px}}

/* The radar and the full map. */
#mini{position:fixed;left:14px;bottom:14px;padding:3px;border:2px solid #1B1230;border-radius:14px;background:#1b1230cc;box-shadow:0 3px 0 #1B1230;pointer-events:auto}
#mini span{display:none}
#little{width:200px;height:auto;border-radius:10px;image-rendering:auto}
.swapped #mini{left:auto;right:14px}
@media (pointer:coarse){#mini{bottom:138px}#little{width:126px}.large #mini{bottom:164px}body:has(#talk:not([hidden])) #mini{visibility:hidden}}
@media (pointer:coarse) and (max-height:420px){#mini,.large #mini,.swapped #mini{position:static}#little{width:96px}}
#map{position:fixed;inset:0;background:#231A3C;z-index:5}
#big{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
#bar{position:absolute;top:10px;left:10px;right:10px;display:flex;align-items:center;gap:8px;color:#fff;pointer-events:none}
#bar button{flex:none;pointer-events:auto;min-width:44px;padding:4px 10px}
#bar .title{min-width:0;font-size:20px;color:#fff;text-shadow:0 2px 0 #1B1230}
#map-hint{flex:1;font-size:12px;text-shadow:0 1px 0 #1B1230}
@media (max-width:520px){#map-hint{visibility:hidden;min-width:0;overflow:hidden;white-space:nowrap}#bar{gap:6px}#bar .title{font-size:15px}#bar button{font-size:13px;min-width:40px}}
@media (max-width:340px){#bar{gap:4px;left:6px;right:6px}#bar button{min-width:36px;padding:4px 7px}}
#places{position:absolute;right:10px;top:68px;bottom:10px;width:170px;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:2px 2px 6px}
#places button{flex:none;font-size:13px}
@media (orientation:portrait){#places{left:0;right:0;top:auto;bottom:0;width:auto;flex-direction:row;padding:6px 10px 14px;background:#1b1230cc}#places button{white-space:nowrap}}
@media (max-height:420px){#places{top:56px;width:150px;gap:5px}#places button{min-height:34px}}
#loading{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#1E1440;color:#fff;z-index:9;font-weight:900}
#view:focus{outline:none}
/* Listening mode: the words wait until they are asked for, or until a reply is chosen. */
/* The app's own box: the next house on each street as a practice square, and its pages as a shelf of pictures. */
#menu[data-look=pages] #menu-rows{grid-template-columns:repeat(4,1fr);gap:10px 8px}
#menu[data-look=pages] button.house{grid-column:1/-1;gap:12px;padding:8px 10px;background:#FFF8E8}
.house .square{flex:none;display:grid;place-items:center;width:58px;height:58px;border:3px solid var(--ink);border-radius:6px;background:linear-gradient(90deg,transparent 48%,#E7B9A8 48% 52%,transparent 52%),linear-gradient(transparent 48%,#E7B9A8 48% 52%,transparent 52%),#fff;font:600 38px/1 'Klee One','Noto Sans JP',serif;color:var(--ink)}
#menu[data-look=pages] .house b{font-size:18px}
#menu[data-look=pages] .house small{font-size:13px}
.tiles{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}
.tiles i{display:grid;place-items:center;width:22px;height:22px;border:2px dashed #C3A779;border-radius:5px;font:600 14px/1 'Klee One','Noto Sans JP',serif;font-style:normal}
.tiles i:first-child{border:2px solid var(--ink);background:var(--gold)}
#menu[data-look=pages] #menu-rows button.tile{flex-direction:column;justify-content:center;gap:4px;padding:9px 2px 7px;text-align:center}
#menu[data-look=pages] .tile .pic{width:36px;height:36px}
#menu[data-look=pages] .tile .words{flex:none}
#menu[data-look=pages] .tile b{font-size:12px}
/* A few things to do with someone: a card each, picture first. */
#menu[data-look=choices] #menu-rows{grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}
#menu[data-look=choices] #menu-rows button{flex-direction:column;justify-content:flex-start;gap:6px;padding:10px 6px;text-align:center}
#menu[data-look=choices] #menu-rows button::before{display:none}
#menu[data-look=choices] .pic{width:44px;height:44px}
#menu[data-look=choices] .words{flex:none}
#menu[data-look=choices] #menu-rows b{font-size:15px}
#menu[data-look=choices] #menu-rows button.quest{grid-column:1/-1;flex-direction:row;justify-content:center;background:var(--gold)}
#menu[data-look=choices] .quest .pic{width:30px;height:30px}
@media (hover:hover){#menu[data-look=pages] button:hover .pic,#menu[data-look=choices] button:hover .pic{animation:hop .4s steps(3) 1}#menu[data-look=pages] button.house:hover .square{rotate:-4deg}}
@media (max-height:460px){#menu[data-look=pages] #menu-rows{grid-template-columns:repeat(8,1fr)}#menu[data-look=pages] button.house{grid-column:span 4;gap:8px}}
@keyframes hop{50%{translate:0 -5px}}
.still #menu button:hover .pic{animation:none!important}.still button.house:hover .square{rotate:none!important}
@media (prefers-reduced-motion:reduce){#menu button:hover .pic{animation:none!important}#menu button.house:hover .square{rotate:none!important}}
.nerve[hidden]{display:none}.nerve{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:4px 10px;margin:8px 0 0;font-weight:900;font-size:13px}
.nerve span{display:flex;gap:4px}
.nerve i{width:26px;height:12px;border:2px solid var(--ink);border-radius:3px;background:#fff}
.nerve i.on{background:var(--coral)}
.nerve .his i.on{background:var(--cocoa)}
.unseen-row{display:none;flex-wrap:wrap;align-items:center;gap:8px;margin:4px 0}
.unseen-row .said{flex:1 0 100%;font-weight:700}
.unseen-row button{display:flex;align-items:center;gap:6px;min-height:40px;padding:2px 12px;font-size:13px}.unseen-row svg{width:18px;height:18px}
.unseen .unseen-row{display:flex}
.unseen #ja,.unseen #romaji,.unseen #en,.unseen #dialect,.unseen #menu-ja,.unseen #menu-note{display:none!important}
#mic[hidden]{display:none}
#menu #mic[aria-pressed=true]{background:var(--gold)}
#menu .head #mic:not([hidden])+#close-menu{margin-left:8px}
</style></head><body>
<div id="loading">よみこみ ちゅう… Loading</div><canvas id="view" tabindex="0" role="application" aria-label="A town seen from above, with Tama the cat. Walk with the arrow keys or W, A, S and D, or tap where to go. Press E to talk or go in, M for the map, Space to jump, and hold Shift or the Run button to run."></canvas>
<div id="top"><div id="card"><i></i><i></i><div class="board"><div id="where-ja" lang="ja"></div><div id="where"></div><div id="found" role="img"></div><div id="goal"></div></div><button id="next" class="px" type="button" hidden></button></div><div id="side"><button id="mini" class="px" type="button" aria-label="Open the map"><canvas id="little"></canvas><span>Map</span></button><div id="money" class="px"><span id="yen"></span></div><button id="bag" class="px" type="button" aria-label="Your bag" title="Your bag"><svg class="ico" viewBox="0 0 12 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM7 0h1v1h-1zM3 1h1v1h-1zM8 1h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM5 2h1v1h-1zM6 2h1v1h-1zM7 2h1v1h-1zM8 2h1v1h-1zM9 2h1v1h-1zM1 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM5 3h1v1h-1zM6 3h1v1h-1zM7 3h1v1h-1zM8 3h1v1h-1zM9 3h1v1h-1zM10 3h1v1h-1zM1 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM7 4h1v1h-1zM8 4h1v1h-1zM9 4h1v1h-1zM10 4h1v1h-1zM1 5h1v1h-1zM2 5h1v1h-1zM3 5h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM6 5h1v1h-1zM7 5h1v1h-1zM8 5h1v1h-1zM9 5h1v1h-1zM10 5h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM7 6h1v1h-1zM8 6h1v1h-1zM9 6h1v1h-1zM10 6h1v1h-1zM2 7h1v1h-1zM3 7h1v1h-1zM4 7h1v1h-1zM5 7h1v1h-1zM6 7h1v1h-1zM7 7h1v1h-1zM8 7h1v1h-1zM9 7h1v1h-1z"/></svg></button><button id="out" class="px" type="button" hidden>Leave</button><button id="gear" class="px" type="button" aria-label="Settings" title="Settings"><svg class="ico" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM7 0h1v1h-1zM1 1h1v1h-1zM2 1h1v1h-1zM4 1h1v1h-1zM5 1h1v1h-1zM6 1h1v1h-1zM7 1h1v1h-1zM9 1h1v1h-1zM10 1h1v1h-1zM1 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM5 2h1v1h-1zM6 2h1v1h-1zM7 2h1v1h-1zM8 2h1v1h-1zM9 2h1v1h-1zM10 2h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM7 3h1v1h-1zM8 3h1v1h-1zM9 3h1v1h-1zM0 4h1v1h-1zM1 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM8 4h1v1h-1zM9 4h1v1h-1zM10 4h1v1h-1zM11 4h1v1h-1zM0 5h1v1h-1zM1 5h1v1h-1zM2 5h1v1h-1zM9 5h1v1h-1zM10 5h1v1h-1zM11 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM9 6h1v1h-1zM10 6h1v1h-1zM11 6h1v1h-1zM0 7h1v1h-1zM1 7h1v1h-1zM2 7h1v1h-1zM3 7h1v1h-1zM8 7h1v1h-1zM9 7h1v1h-1zM10 7h1v1h-1zM11 7h1v1h-1zM2 8h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM9 8h1v1h-1zM1 9h1v1h-1zM2 9h1v1h-1zM3 9h1v1h-1zM4 9h1v1h-1zM5 9h1v1h-1zM6 9h1v1h-1zM7 9h1v1h-1zM8 9h1v1h-1zM9 9h1v1h-1zM10 9h1v1h-1zM1 10h1v1h-1zM2 10h1v1h-1zM4 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM9 10h1v1h-1zM10 10h1v1h-1zM4 11h1v1h-1zM5 11h1v1h-1zM6 11h1v1h-1zM7 11h1v1h-1z"/></svg></button></div></div>
<div id="settings" hidden role="dialog" aria-label="Settings"><div class="px sheet"><div class="noren" aria-hidden="true"></div><div class="head"><b class="title">Settings</b><button id="close-settings" class="px x" type="button" aria-label="Close" title="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg></button></div><div class="rows"><h3>Sound</h3><div class="row"><label for="vol-music"><b>Music</b></label><input id="vol-music" type="range" min="0" max="100" step="10"><span id="vol-music-is" class="is"></span></div><div class="row"><label for="vol-effects"><b>Effects</b></label><input id="vol-effects" type="range" min="0" max="100" step="10"><span id="vol-effects-is" class="is"></span></div><div class="row"><label for="vol-voice"><b>Voice</b></label><input id="vol-voice" type="range" min="0" max="100" step="10"><span id="vol-voice-is" class="is"></span></div><h3>View</h3><div class="row" role="group" aria-label="Camera"><b>Camera</b><button class="px" type="button" data-set="camera">Close</button><button class="px" type="button" data-set="camera">Normal</button><button class="px" type="button" data-set="camera">Far</button></div><div class="row" role="group" aria-label="Time"><b>Time</b><button class="px" type="button" data-set="time">Auto</button><button class="px" type="button" data-set="time">Day</button><button class="px" type="button" data-set="time">Evening</button><button class="px" type="button" data-set="time">Night</button></div><div class="row" role="group" aria-label="Weather"><b>Weather</b><button class="px" type="button" data-set="weather">Auto</button><button class="px" type="button" data-set="weather">Clear</button></div><h3>Words</h3><div class="row" role="group" aria-label="Romaji"><b>Romaji</b><button class="px" type="button" data-set="romaji">On</button><button class="px" type="button" data-set="romaji">Off</button></div><div class="row" role="group" aria-label="Meaning"><b>Meaning</b><button class="px" type="button" data-set="english">On</button><button class="px" type="button" data-set="english">Off</button></div><div class="row" role="group" aria-label="Listening"><b>Listening</b><button class="px" type="button" data-set="listening">Off</button><button class="px" type="button" data-set="listening">On</button></div><div class="row" role="group" aria-label="Story help" id="story-row"><b>Story help</b><button class="px" type="button" data-set="story">My level</button><button class="px" type="button" data-set="story">Full help</button></div><div class="row" role="group" aria-label="Petals"><b>Petals</b><button class="px" type="button" data-set="petals">On</button><button class="px" type="button" data-set="petals">Off</button></div><h3>Controls</h3><div class="row" role="group" aria-label="Buttons"><b>Buttons</b><button class="px" type="button" data-set="buttons">Normal</button><button class="px" type="button" data-set="buttons">Large</button></div><div class="row" role="group" aria-label="Joystick"><b>Joystick</b><button class="px" type="button" data-set="stick">Left</button><button class="px" type="button" data-set="stick">Right</button></div></div><button id="reset" class="px" type="button">Back to the usual</button></div></div>
<audio id="theme" src="${process.env.THEME ?? "/music/theme.mp3"}" loop preload="none"></audio>
<div id="menu" hidden role="dialog" aria-labelledby="menu-title"><div class="px sheet"><div class="noren" aria-hidden="true"></div><div class="head"><canvas id="menu-face" width="14" height="14" aria-hidden="true" hidden></canvas><b class="title" id="menu-title"></b><button id="mic" class="px x" type="button" hidden aria-pressed="false" aria-label="Speak your reply" title="Speak your reply"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="6" y="1.5" width="4" height="8" rx="2" fill="currentColor"/><path d="M3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg></button><button id="close-menu" class="px x" type="button" aria-label="Close" title="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg></button></div><p id="menu-status" hidden></p><div id="menu-speech" class="speech" hidden><div id="menu-ja" lang="ja"></div><button id="menu-again" class="px again" type="button" aria-label="Hear it again" title="Hear it again"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3.5v11L5 10H2z" fill="currentColor"/><path d="M11 5.5q2.2 2.5 0 5M12.8 3.6q3.8 4.4 0 8.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg></button></div><div class="unseen-row"><span class="said">Listen. The words are hidden.</span><button class="px" type="button" data-slow><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 11q0-6 5.500-6t5.500 6z" fill="currentColor"/><circle cx="14" cy="9" r="1.800" fill="currentColor"/><path d="M4 11v2M10 11v2" stroke="currentColor" stroke-width="2"/></svg>Slowly</button><button class="px" type="button" data-show><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8q7-8 14 0-7 8-14 0z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="8" r="2.4" fill="currentColor"/></svg>Show the words</button></div><p id="menu-note" hidden></p><div id="menu-nerve" class="nerve" hidden></div><div id="menu-rows"></div></div></div>
<div id="toast" class="px" role="status" hidden></div>
<div id="map" hidden role="dialog" aria-label="Map"><canvas id="big" role="img" aria-label="Map of the town. Drag to move, tap to mark a route."></canvas><div id="bar"><b class="title" id="region">Map</b><span id="map-hint">Tap to mark a route</span><button id="to-japan" class="px" type="button">Japan</button><button id="zoom-out" class="px" type="button" aria-label="Zoom out">−</button><button id="zoom-in" class="px" type="button" aria-label="Zoom in">+</button><button id="unmark" class="px" type="button" hidden>Clear route</button><button id="close-map" class="px" type="button">Close</button></div><div id="places"></div></div>
<div id="banner" aria-hidden="true" hidden><b lang="ja"></b><span></span></div>
<div id="hint" class="px" hidden></div>
<div id="near-said" role="status"></div>
<div id="stick" class="px" role="img" aria-label="Joystick"><span id="knob"></span></div>
<div id="keys"><button id="sprint" class="px" type="button" aria-pressed="false"><svg class="ico" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M0 1h1v1h-1zM3 1h1v1h-1zM4 1h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM7 2h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM5 3h1v1h-1zM6 3h1v1h-1zM0 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM3 5h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM6 5h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM6 6h1v1h-1zM7 6h1v1h-1zM0 7h1v1h-1zM1 7h1v1h-1zM2 7h1v1h-1zM7 7h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1z"/></svg><span>Run</span></button><button id="jump" class="px" type="button"><svg class="ico" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M4 0h1v1h-1zM5 0h1v1h-1zM3 1h1v1h-1zM4 1h1v1h-1zM5 1h1v1h-1zM6 1h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM5 2h1v1h-1zM6 2h1v1h-1zM7 2h1v1h-1zM1 3h1v1h-1zM2 3h1v1h-1zM4 3h1v1h-1zM5 3h1v1h-1zM7 3h1v1h-1zM8 3h1v1h-1zM4 4h1v1h-1zM5 4h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM1 8h1v1h-1zM2 8h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM5 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1z"/></svg><span>Jump</span></button><button id="act" class="px" type="button" disabled data-kind="Talk"><b data-for="Talk"><svg class="ico" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM7 0h1v1h-1zM8 0h1v1h-1zM0 1h1v1h-1zM1 1h1v1h-1zM2 1h1v1h-1zM3 1h1v1h-1zM4 1h1v1h-1zM5 1h1v1h-1zM6 1h1v1h-1zM7 1h1v1h-1zM8 1h1v1h-1zM9 1h1v1h-1zM0 2h1v1h-1zM1 2h1v1h-1zM3 2h1v1h-1zM6 2h1v1h-1zM8 2h1v1h-1zM9 2h1v1h-1zM0 3h1v1h-1zM1 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM5 3h1v1h-1zM6 3h1v1h-1zM7 3h1v1h-1zM8 3h1v1h-1zM9 3h1v1h-1zM0 4h1v1h-1zM1 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM5 4h1v1h-1zM6 4h1v1h-1zM7 4h1v1h-1zM8 4h1v1h-1zM9 4h1v1h-1zM1 5h1v1h-1zM2 5h1v1h-1zM3 5h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM6 5h1v1h-1zM7 5h1v1h-1zM8 5h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM2 7h1v1h-1zM3 7h1v1h-1zM2 8h1v1h-1z"/></svg></b><b data-for="Go in"><svg class="ico" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM7 0h1v1h-1zM1 1h1v1h-1zM2 1h1v1h-1zM3 1h1v1h-1zM4 1h1v1h-1zM5 1h1v1h-1zM6 1h1v1h-1zM7 1h1v1h-1zM8 1h1v1h-1zM1 2h1v1h-1zM2 2h1v1h-1zM7 2h1v1h-1zM8 2h1v1h-1zM1 3h1v1h-1zM2 3h1v1h-1zM7 3h1v1h-1zM8 3h1v1h-1zM1 4h1v1h-1zM2 4h1v1h-1zM7 4h1v1h-1zM8 4h1v1h-1zM1 5h1v1h-1zM2 5h1v1h-1zM6 5h1v1h-1zM7 5h1v1h-1zM8 5h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM7 6h1v1h-1zM8 6h1v1h-1zM1 7h1v1h-1zM2 7h1v1h-1zM7 7h1v1h-1zM8 7h1v1h-1zM0 8h1v1h-1zM1 8h1v1h-1zM2 8h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM5 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM9 8h1v1h-1z"/></svg></b><b data-for="Read"><svg class="ico" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M0 0h1v1h-1zM1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM7 0h1v1h-1zM8 0h1v1h-1zM9 0h1v1h-1zM0 1h1v1h-1zM9 1h1v1h-1zM0 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM5 2h1v1h-1zM6 2h1v1h-1zM7 2h1v1h-1zM9 2h1v1h-1zM0 3h1v1h-1zM9 3h1v1h-1zM0 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM5 4h1v1h-1zM9 4h1v1h-1zM0 5h1v1h-1zM1 5h1v1h-1zM2 5h1v1h-1zM3 5h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM6 5h1v1h-1zM7 5h1v1h-1zM8 5h1v1h-1zM9 5h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM4 7h1v1h-1zM5 7h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM5 8h1v1h-1zM6 8h1v1h-1z"/></svg></b><b data-for="Close"><svg class="ico" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M1 1h1v1h-1zM2 1h1v1h-1zM7 1h1v1h-1zM8 1h1v1h-1zM1 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM6 2h1v1h-1zM7 2h1v1h-1zM8 2h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM5 3h1v1h-1zM6 3h1v1h-1zM7 3h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM5 4h1v1h-1zM6 4h1v1h-1zM3 5h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM6 5h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM7 6h1v1h-1zM1 7h1v1h-1zM2 7h1v1h-1zM3 7h1v1h-1zM6 7h1v1h-1zM7 7h1v1h-1zM8 7h1v1h-1zM1 8h1v1h-1zM2 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1z"/></svg></b><b data-for="Use"><svg class="ico" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M4 0h1v1h-1zM5 0h1v1h-1zM4 1h1v1h-1zM5 1h1v1h-1zM1 2h1v1h-1zM2 2h1v1h-1zM4 2h1v1h-1zM5 2h1v1h-1zM7 2h1v1h-1zM8 2h1v1h-1zM1 3h1v1h-1zM2 3h1v1h-1zM4 3h1v1h-1zM5 3h1v1h-1zM7 3h1v1h-1zM8 3h1v1h-1zM1 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM5 4h1v1h-1zM6 4h1v1h-1zM7 4h1v1h-1zM8 4h1v1h-1zM0 5h1v1h-1zM1 5h1v1h-1zM2 5h1v1h-1zM3 5h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM6 5h1v1h-1zM7 5h1v1h-1zM8 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM7 6h1v1h-1zM8 6h1v1h-1zM9 6h1v1h-1zM1 7h1v1h-1zM2 7h1v1h-1zM3 7h1v1h-1zM4 7h1v1h-1zM5 7h1v1h-1zM6 7h1v1h-1zM7 7h1v1h-1zM8 7h1v1h-1zM2 8h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM5 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1z"/></svg></b><span id="act-is">Talk</span></button></div>
<div id="talk" class="px" hidden aria-live="polite"><div class="head"><canvas id="face" width="14" height="14" aria-hidden="true"></canvas><div id="who"></div><button id="shut" class="px x" type="button" aria-label="Close" title="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg></button></div><div class="speech"><div id="ja" lang="ja"></div><button id="hear" class="px again" type="button" aria-label="Hear it again" title="Hear it again"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3.5v11L5 10H2z" fill="currentColor"/><path d="M11 5.5q2.2 2.5 0 5M12.8 3.6q3.8 4.4 0 8.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg></button></div><div class="unseen-row"><span class="said">Listen. The words are hidden.</span><button class="px" type="button" data-slow><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 11q0-6 5.500-6t5.500 6z" fill="currentColor"/><circle cx="14" cy="9" r="1.800" fill="currentColor"/><path d="M4 11v2M10 11v2" stroke="currentColor" stroke-width="2"/></svg>Slowly</button><button class="px" type="button" data-show><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8q7-8 14 0-7 8-14 0z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="8" r="2.4" fill="currentColor"/></svg>Show the words</button></div><div id="romaji"></div><div id="en"></div><div id="dialect" hidden></div><button id="more" class="px go" type="button" hidden>Chat</button></div>
<script>${js}</script></body></html>`;
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "index.html"), html);
console.log(html.length);

if (process.env.PACKS) {
  const from = path.join(R, "public/voices/town/r");
  const to = path.join(OUT, process.env.VOICES, "packs");
  fs.mkdirSync(to, { recursive: true });
  const index = {};
  for (const who of fs.readdirSync(from)) {
    let at = 0;
    index[who] = {};
    const parts = fs.readdirSync(path.join(from, who)).map((name) => {
      const bytes = fs.readFileSync(path.join(from, who, name));
      index[who][name] = [at, bytes.length];
      at += bytes.length;
      return bytes;
    });
    fs.writeFileSync(path.join(to, `${who}.mp3`), Buffer.concat(parts));
  }
  fs.writeFileSync(path.join(to, "index.json"), JSON.stringify(index));
}
