/** Things to do on the street of the first town: vending machines, post boxes, stalls, the fountain, the shrine gate, the pond and the pier. */
import type { Game, Row } from "./rooms/api";

/** `x`, `y` is where Tama stands to use it. */
export interface Outdoor { x: number; y: number; name: string; act(): void }
type Word = readonly [ja: string, romaji: string, en: string];

export const VENDING: [number, number][] = [[250, 626], [618, 806], [1348, 626], [1716, 806], [868, 700], [1100, 700]];
export const POSTBOXES: [number, number][] = [[430, 626], [1532, 806], [870, 650], [700, 986]];
export const BENCHES: [number, number][] = [[1180, 236], [1400, 262], [1640, 236], [940, 760], [1030, 760]];
export const STALLS = [1300, 1400, 1500, 1680, 1780, 1880];

const today = () => new Date().toDateString();
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const shuffled = <T,>(list: readonly T[]) => list.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

export function outdoorSpots(game: Game, listOpen: () => boolean): Outdoor[] {
  const flags = game.save.flags as Record<string, unknown>;
  const say = (who: string, [ja, romaji, en]: Word) => { game.closeMenu(); game.say(who, ja, romaji, en); };
  const short = () => { game.chime("bad"); game.toast("おかねが たりません。(Not enough money.)"); };
  const choice = ([ja, romaji, en]: Word, pickIt: () => void, end?: string, disabled?: boolean): Row => ({ label: ja, sub: `${romaji}, ${en}`, end, disabled, pick: pickIt });

  /* ── Vending machine: money in, then a button. Blue is cold, red is warm. ── */
  const DRINKS: { id: string; word: Word; yen: number; warm?: boolean }[] = [
    { id: "out_water", word: ["みず", "mizu", "water"], yen: 110 },
    { id: "tea", word: ["おちゃ", "ocha", "tea"], yen: 140 },
    { id: "out_juice", word: ["ジュース", "juusu", "juice"], yen: 160 },
    { id: "out_coffee", word: ["コーヒー", "koohii", "coffee"], yen: 130, warm: true },
    { id: "out_cocoa", word: ["ココア", "kokoa", "cocoa"], yen: 150, warm: true },
  ];
  const vend = () => {
    game.menu("じどうはんばいき (vending machine)", DRINKS.map((d) => choice([`${d.warm ? "あったか〜い" : "つめた〜い"} ${d.word[0]}`, d.word[1], `${d.warm ? "warm" : "cold"} ${d.word[2]}`], () => {
      if (!game.pay(d.yen)) return short();
      if (d.id !== "tea") game.item(d.id, { ja: d.word[0], romaji: d.word[1], en: d.word[2] });
      game.give(d.id);
      game.chime("coin");
      // Some machines in Japan give a second one away on a lucky number.
      const lucky = Math.random() < 0.1;
      if (lucky) { game.give(d.id); game.chime("bell"); }
      say("じどうはんばいき", lucky
        ? ["ガコン！ あたり！ もう いっぽん！", "Gakon! Atari! Mou ippon!", "Clunk! A winner! One more bottle!"]
        : ["ガコン！ ありがとうございました。", "Gakon! Arigatou gozaimashita.", `Clunk! Thank you. The ${d.word[2]} is in your bag.`]);
    }, `¥${d.yen}`)));
  };

  /* ── Post box: a postcard and its stamp go to Grandma, who answers on another day. ── */
  const LINES: Word[] = [
    ["げんきです。", "Genki desu.", "I am well."],
    ["にほんごは たのしいです。", "Nihongo wa tanoshii desu.", "Japanese is fun."],
    ["また あいましょう。", "Mata aimashou.", "Let's meet again."],
  ];
  const post = () => {
    const sent = flags.outdoor_post as string | undefined;
    if (sent && sent !== today()) {
      delete flags.outdoor_post;
      game.earn(500);
      game.chime("coin");
      return say("おばあちゃんの てがみ", ["はがき ありがとう。おこづかいです。", "Hagaki arigatou. Okozukai desu.", "Thank you for the postcard. Here is some pocket money: ¥500."]);
    }
    if (sent) return say("ポスト", ["きょうは もう だしました。", "Kyou wa mou dashimashita.", "You have posted today. Grandma's answer comes another day."]);
    const has = (id: string) => (game.save.bag[id] ?? 0) > 0;
    if (!has("postcard") || !has("stamps")) return say("ポスト", ["はがきと きってが いります。", "Hagaki to kitte ga irimasu.", "You need a postcard and a stamp. The post office sells them."]);
    game.menu("はがきに かく (write your postcard)", LINES.map((line) => choice(line, () => {
      if (!game.take("postcard") || !game.take("stamps")) return;
      flags.outdoor_post = today();
      game.keep();
      game.chime("good");
      say("ポスト", ["ポトン。はがきを だしました。", "Poton. Hagaki o dashimashita.", `Plop. You posted: ${line[2]}`]);
    })), "Grandma reads it. Choose one line.");
  };

  /* ── Festival stalls: each sells one thing, counted with ひとつ, ふたつ, みっつ. ── */
  const FOODS: { id: string; word: Word; yen: number }[] = [
    { id: "out_takoyaki", word: ["たこやき", "takoyaki", "octopus balls"], yen: 400 },
    { id: "out_wataame", word: ["わたあめ", "wataame", "candy floss"], yen: 300 },
    { id: "out_yakisoba", word: ["やきそば", "yakisoba", "fried noodles"], yen: 500 },
    { id: "out_ringoame", word: ["りんごあめ", "ringoame", "a candy apple"], yen: 350 },
    { id: "out_taiyaki", word: ["たいやき", "taiyaki", "a fish-shaped cake"], yen: 200 },
    { id: "out_frank", word: ["フランクフルト", "furankufuruto", "a sausage on a stick"], yen: 250 },
  ];
  const COUNTS: Word[] = [["ひとつ", "hitotsu", "one"], ["ふたつ", "futatsu", "two"], ["みっつ", "mittsu", "three"]];
  const stall = (i: number) => () => {
    const food = FOODS[i % FOODS.length];
    const [ja, romaji, en] = food.word;
    const want = 1 + Math.floor(Math.random() * 3);
    const [cJa, cRomaji, cEn] = COUNTS[want - 1];
    // Say the order first: the list opens on it, so it stays readable.
    game.say("やたい (stall)", `いらっしゃい！ ${ja}、${want * food.yen}えんだよ。`, `Irasshai! ${romaji}, ${want * food.yen} en da yo.`, `Welcome! Ask for ${cEn.toUpperCase()}: that is ¥${want * food.yen}.`);
    game.menu(`${ja} の やたい`, shuffled(COUNTS).map(([nJa, nRomaji]) => ({ label: `${ja}を ${nJa} ください。`, sub: `${romaji} o ${nRomaji} kudasai`, pick: () => {
      if (nJa !== cJa) { game.chime("bad"); return game.toast(`ちがいます。${cJa} = ${cRomaji} (${cEn}).`); }
      if (!game.pay(want * food.yen)) return short();
      game.item(food.id, { ja, romaji, en });
      game.give(food.id, want);
      say("やたい (stall)", ["はい、どうぞ！ まいど！", "Hai, douzo! Maido!", "Here you are! Thanks, come again!"]);
    } })), `¥${food.yen} each.`);
  };

  /* ── The fountain: a coin and a wish, which ends in ますように. ── */
  const WISHES: Word[] = [
    ["にほんごが じょうずに なりますように。", "Nihongo ga jouzu ni narimasu you ni.", "May my Japanese get good."],
    ["みんなが げんきで いられますように。", "Minna ga genki de iraremasu you ni.", "May everyone stay well."],
    ["おいしい さかなが たべられますように。", "Oishii sakana ga taberaremasu you ni.", "May I get to eat tasty fish."],
  ];
  const fountain = () => game.menu("ふんすい (fountain)", WISHES.map((w) => choice(w, () => {
    if (!game.pay(5)) return short();
    game.chime("coin");
    say("タマ", w);
  }, "¥5")), "Toss a five yen coin. ごえん (five yen) sounds like ごえん, a good tie with others.");

  /* ── The shrine gate in the park: how to pass under it. ── */
  const torii = () => game.menu("とりい (shrine gate)", shuffled<[Word, boolean]>([
    [["おじぎをして、みちの はしを あるく", "ojigi o shite, michi no hashi o aruku", "bow, then walk at the side of the path"], true],
    [["まんなかを はしる", "mannaka o hashiru", "run through the middle"], false],
    [["とりいに のぼる", "torii ni noboru", "climb the gate"], false],
  ]).map(([w, right]) => choice(w, () => {
    if (!right) { game.chime("bad"); return game.toast("それは だめです。(Not like that.)"); }
    const first = flags.outdoor_torii !== today();
    if (first) { flags.outdoor_torii = today(); game.earn(100); }
    game.chime("good");
    say("タマ", ["ぺこり。まんなかは かみさまの みちです。", "Pekori. Mannaka wa kamisama no michi desu.", `Bow. The middle of the path is left for the gods.${first ? " You found ¥100 on the way." : ""}`]);
  })), "How do you go through?");

  /* ── The pond: food for the carp. ── */
  const pond = () => game.menu("いけ (pond)", [
    choice(["こいに えさを あげる", "koi ni esa o ageru", "feed the carp"], () => {
      if (!game.pay(50)) return short();
      game.chime("pickup");
      const n = 2 + Math.floor(Math.random() * 4);
      const counted = ["にひき", "さんびき", "よんひき", "ごひき"][n - 2], read = ["nihiki", "sanbiki", "yonhiki", "gohiki"][n - 2];
      say("いけ", [`こいが ${counted} きました！`, `Koi ga ${read} kimashita!`, `${n} carp came to eat!`]);
    }, "¥50"),
  ]);

  /* ── The pier: cast, wait, and pull the moment it bites. ── */
  const FISH: Word[] = [["いわし", "iwashi", "a sardine"], ["あじ", "aji", "a horse mackerel"], ["たい", "tai", "a sea bream"], ["たこ", "tako", "an octopus"], ["ながぐつ", "nagagutsu", "a rubber boot"]];
  let cast = 0;
  const fish = () => {
    const mine = ++cast;
    let biting = false;
    const show = (rows: Row[], note: string) => game.menu("つり (fishing)", rows, note);
    const wait = () => {
      show([choice(["ひく", "hiku", "pull"], () => {
        if (biting) return;
        cast++;
        say("つり", ["はやすぎました。", "Hayasugimashita.", "Too early. The fish swam off."]);
      })], "まって… (wait for the bite)");
      setTimeout(() => {
        if (mine !== cast || !listOpen()) return;
        biting = true;
        game.chime("bell");
        show([choice(["ひく！", "hiku", "pull!"], () => {
          if (mine !== cast) return;
          cast++;
          const [ja, romaji, en] = pick(FISH);
          const boot = ja === "ながぐつ";
          game.item(`out_${romaji}`, { ja, romaji, en });
          game.give(`out_${romaji}`);
          game.chime(boot ? "bad" : "good");
          say("つり", [`${ja}が つれました！`, `${romaji[0].toUpperCase() + romaji.slice(1)} ga tsuremashita!`, `You caught ${en}!`]);
        })], "いま！ (now!)");
        setTimeout(() => {
          if (mine !== cast || !listOpen()) return;
          cast++;
          say("つり", ["にげられました。", "Nigeraremashita.", "It got away."]);
        }, 2000);
      }, 1200 + Math.random() * 2500);
    };
    wait();
  };

  return [
    ...VENDING.map(([x, y]) => ({ x, y: y + 7, name: "じはんき", act: vend })),
    ...POSTBOXES.map(([x, y]) => ({ x, y: y + 7, name: "ポスト", act: post })),
    ...STALLS.map((x, i) => ({ x, y: 996, name: FOODS[i].word[0], act: stall(i) })),
    { x: 985, y: 764, name: "ふんすい", act: fountain },
    { x: 1080, y: 148, name: "とりい", act: torii },
    { x: 1420, y: 224, name: "いけ", act: pond },
    { x: 1590, y: 1280, name: "つり", act: fish },
  ];
}
