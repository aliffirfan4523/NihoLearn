/** The clothes shop, the souvenir shop and the post office. */
import { tamaStep } from "@/lib/street/room-art";
import { wornArt } from "@/lib/street/town-art";
import type { GoodId } from "@/lib/street/goods";
import { actor, art, make, label, type Room, type RoomMaker, type Row } from "./api";
import {
  good, OWN, L, ask, reply, tell, basket, lookIn, shelfMenu, checkout, unpaid, stand, onWall, sign, spot, box, fine, counter, gondola,
  register, plant, clock, posterArt, colours as C, wallet, lowMoney, yen, payTray, coins, BAG_QUESTION, pointQuestion, type Ware, type Line,
} from "./shops-kit";

/* ── Clothes ── */
const WEAR = [good("hat"), good("scarf"), good("glasses"), OWN.ribbon];
/** Japanese uses a different verb for putting on each thing: kana and romaji of "is wearing". */
const WEARING: Record<string, [string, string]> = { hat: ["かぶって", "kabutte"], scarf: ["まいて", "maite"], glasses: ["かけて", "kakete"] };
/** Tama as the mirror shows her, with the thing on. */
function reflected(w: Ware | null) {
  const cat = art(tamaStep("stand"));
  return make(20, 16, (g) => {
    g.translate(20, 1);
    g.scale(-1, 1);
    g.drawImage(cat, 0, 0);
    if (!w) return;
    if (w.id === OWN.ribbon.id) {
      g.fillStyle = C.DEEP_PINK; g.fillRect(10, 0, 3, 3); g.fillRect(15, 0, 3, 3);
      g.fillStyle = C.RED; g.fillRect(13, 1, 2, 2);
    } else g.drawImage(art(wornArt(w.id as GoodId)), 0, 0);
  });
}
const rack = (kind: number) => make(54, 40, (_, r) => {
  r(2, 4, 50, 2, C.STONE); r(3, 4, 2, 34, C.STONE); r(49, 4, 2, 34, C.STONE); r(1, 37, 8, 3, C.INK); r(45, 37, 8, 3, C.INK);
  const tops = [[C.CORAL, C.BLUE, C.GOLD, C.WISTERIA], [C.PINK, C.DARK_WISTERIA, C.WHITE, C.RED]][kind];
  tops.forEach((c, i) => {
    const x = 6 + i * 11;
    r(x + 4, 6, 1, 3, C.INK); box(r, x, 9, 10, 20, c); r(x + 1, 10, 2, 10, "#FFFFFF66"); r(x + 3, 9, 4, 3, C.CREAM);
  });
});
/** Hats, scarves, glasses and ribbons on a low table, with prices. */
const wearTable = () => fine(92, 34, (g, r) => {
  box(r, 0, 12, 92, 18, C.WOOD); r(1, 13, 90, 2, "#E0B080");
  WEAR.forEach((w, i) => {
    const cx = 13 + i * 22;
    g.drawImage(w.icon, Math.round(cx - w.icon.width / 2), 15 - w.icon.height);
    box(r, cx - 9, 19, 18, 8, C.WHITE);
    g.fillStyle = C.INK; g.font = "900 5px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`¥${w.price}`, cx, 23.2);
  });
  r(3, 30, 4, 4, C.INK); r(85, 30, 4, 4, C.INK);
});
const fittingRoom = (open: boolean) => make(46, 62, (_, r) => {
  box(r, 0, 0, 46, 62, C.DARK_WOOD); r(4, 6, 38, 52, "#E6DDF8"); r(1, 58, 44, 3, C.WOOD);
  if (open) { box(r, 10, 12, 26, 44, "#CFE6FF"); r(13, 15, 3, 24, C.WHITE); r(18, 15, 1, 16, C.WHITE); }
  r(3, 4, 40, 2, C.GOLD);
  for (let i = 0; i < (open ? 2 : 10); i++) { r(4 + i * 4, 6, 4, 50, i % 2 ? C.DEEP_PINK : C.PINK); }
  if (open) for (const x of [36, 39]) r(x, 6, 3, 50, C.DEEP_PINK);
});
const bigMirror = () => make(26, 50, (_, r) => { box(r, 0, 0, 26, 46, C.GOLD); box(r, 3, 3, 20, 40, "#CFE6FF"); r(6, 6, 2, 22, C.WHITE); r(10, 6, 1, 14, C.WHITE); r(3, 46, 3, 4, C.DARK_WOOD); r(20, 46, 3, 4, C.DARK_WOOD); });

const clothes: RoomMaker = (game) => {
  lowMoney(game);
  const b = basket("かご", "basket");
  const mori = actor("mori", 56, 138);
  const WHO = "もり (clothes shop)";
  let wearing: Ware | null = null, showing = 0, picture = reflected(null);

  const booth = { img: fittingRoom(false), x: 236, base: 84, block: [46, 20] as [number, number] };

  const look = (w: Ware) => {
    wearing = w;
    picture = reflected(w);
    showing = 10;
    booth.img = fittingRoom(true);
    game.chime("good");
    tell(game, WHO, L(`${w.ja}、よく おにあいですよ！`, `${w.romaji}, yoku oniai desu yo`, `The ${w.ja === "めがね" ? "glasses look" : `${w.en.replace(/^a /, "")} looks`} very good on you!`), mori);
  };
  const tryOn = () => {
    if (!b.items.length) return tell(game, WHO, L("さきに、ふくを えらんで ください。", "saki ni, fuku o erande kudasai", "Please choose something first."), mori);
    ask(game, WHO, L("いらっしゃいませ。なにか おさがしですか。", "irasshaimase. nanika osagashi desu ka", "Welcome. Are you looking for something?"), [
      reply(L("しちゃくしても いいですか。", "shichaku shite mo ii desu ka", "May I try this on?"), () =>
        ask(game, WHO, L("はい、どうぞ。くつを ぬいで おあがり ください。", "hai, douzo. kutsu o nuide oagari kudasai", "Yes, go ahead. Please take your shoes off to step in."),
          [...new Set(b.items)].map((w): Row => ({ label: w.ja, sub: `${w.romaji}, ${w.en}`, icon: reflected(w), end: yen(w.price), pick: () => look(w) })),
          "かがみの まえで えらんで ください。(Choose one in front of the mirror.)")),
    ]);
  };

  const room: Room = {
    ja: "ふくや", name: "Clothes shop", w: 280, h: 200,
    floor: ["#FFF0F2", "#F8DDE3"], wall: "#F2B0C0",
    people: [mori],
    things: [
      stand(rack(0), 46, 80, 14), stand(rack(1), 108, 80, 14),
      sign("あたらしい ふく", 76, 24, C.DEEP_PINK, C.WHITE),
      stand(bigMirror(), 172, 78, 12),
      booth,
      sign("しちゃくしつ", 236, 20, C.CREAM, C.INK, 7),
      stand(wearTable(), 162, 140, 16),
      stand(counter(72, C.CREAM, C.DEEP_PINK), 56, 158, 16),
      { img: register(), x: 42, base: 144 },
      stand(plant(), 258, 184, 8),
      stand(rack(1), 242, 156, 10),
    ],
    spots: [
      spot(162, 149, "Take", "ぼうし・マフラー", () => shelfMenu(game, "ぼうし・マフラー・めがね", WEAR, b), { mark: 108 }),
      spot(236, 94, "Try on", "しちゃくしつ", tryOn, { mark: 46 }),
      spot(56, 167, "Pay", "レジ", () => {
        if (!b.items.length) return tell(game, WHO, L("いらっしゃいませ。ごゆっくり どうぞ。", "irasshaimase. goyukkuri douzo", "Welcome. Take your time."), mori);
        checkout(game, {
          who: WHO, face: mori, basket: b, key: "clothes", questions: [pointQuestion(game, "clothes"), BAG_QUESTION],
          paid: (bought) => {
            const w = wearing && bought.includes(wearing) ? wearing : bought[0];
            ask(game, WHO, L("このまま おつかいに なりますか。", "kono mama otsukai ni narimasu ka", "Will you use it right away?"), [
              reply(L("はい、このままで。", "hai, kono mama de", "Yes, as it is."), () => {
                game.save.flags.shops_wearing = w.id; game.keep(); look(w);
              }, { icon: reflected(w) }),
              reply(L("いいえ、ふくろに いれて ください。", "iie, fukuro ni irete kudasai", "No, please put it in a bag."), () =>
                tell(game, WHO, L("ありがとう ございました。", "arigatou gozaimashita", "Thank you very much."), mori)),
            ]);
          },
        });
      }, { mark: 120 }),
      spot(172, 88, "Look", "かがみ", () => {
        const w = WEAR.find((x) => x.id === game.save.flags.shops_wearing) ?? null;
        picture = reflected(wearing = w);
        showing = 10;
        tell(game, "かがみ (mirror)", w
          ? L(`たまは ${w.ja}を ${WEARING[w.id]?.[0] ?? "つけて"} います。`, `tama wa ${w.romaji} o ${WEARING[w.id]?.[1] ?? "tsukete"} imasu`, `Tama has ${w.en} on.`)
          : L("かがみに たまが うつって います。", "kagami ni tama ga utsutte imasu", "Tama is in the mirror."));
      }, { mark: 34 }),
    ],
    update(dt) {
      if (showing <= 0) return;
      showing -= dt;
      if (showing <= 0) booth.img = fittingRoom(false);
    },
    draw(g) {
      if (showing <= 0) return;
      // The mirror, close up, near the top of whatever the screen shows so the talk box does not cover it.
      const m = g.getTransform(), y = Math.max(-14, Math.round(-m.f / m.d) + 2), x = Math.round((g.canvas.width / 2 - m.e) / m.a) - 37;
      g.translate(x - 150, 0);
      g.fillStyle = C.INK; g.fillRect(150, y, 74, 60);
      g.fillStyle = C.GOLD; g.fillRect(151, y + 1, 72, 58);
      g.fillStyle = "#CFE6FF"; g.fillRect(155, y + 5, 64, 50);
      g.fillStyle = C.WHITE; g.fillRect(158, y + 8, 3, 24); g.fillRect(163, y + 8, 1, 15);
      g.imageSmoothingEnabled = false;
      g.drawImage(picture, 157, y + 6, 60, 48);
      g.translate(150 - x, 0);
    },
    leave: unpaid(game, b, WHO, mori),
  };
  return room;
};

/* ── Souvenir shop ── */
const sampleTable = () => make(40, 24, (_, r) => {
  box(r, 0, 8, 40, 16, C.RED); r(2, 12, 36, 2, C.GOLD);
  box(r, 6, 2, 28, 9, C.CREAM); for (const x of [9, 16, 23]) box(r, x, 3, 6, 5, C.WOOD);
});
const curtain = () => fine(60, 26, (g, r) => {
  r(0, 0, 60, 2, C.DARK_WOOD);
  for (let i = 0; i < 4; i++) box(r, i * 15, 2, 14, 22, C.DARK_WISTERIA);
  g.fillStyle = C.WHITE; g.font = "900 11px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  ["お", "み", "や", "げ"].forEach((c, i) => g.fillText(c, 7 + i * 15, 13));
});

const TASTES = [
  { ...L("おまんじゅう", "omanjuu", "sweet bun"), taste: L("あまいです。", "amai desu", "It's sweet.") },
  { ...L("せんべい", "senbei", "rice cracker"), taste: L("しょっぱいです。", "shoppai desu", "It's salty.") },
  { ...L("うめぼし", "umeboshi", "pickled plum"), taste: L("すっぱいです。", "suppai desu", "It's sour.") },
];

const souvenir: RoomMaker = (game) => {
  lowMoney(game);
  const b = basket("かご", "basket");
  const fujita = actor("fujita", 56, 138);
  const WHO = "ふじた (souvenir shop)";
  const lucky = [good("daruma"), good("luckyCat")], eats = [good("cracker"), OWN.manju], small = [OWN.keychain, good("postcard")];
  const take = (title: string, wares: Ware[]) => () => shelfMenu(game, title, wares, b);
  let wrapped = false, tasted = 0;
  const taste = () => {
    const t = TASTES[tasted % TASTES.length];
    ask(game, WHO, L(`${t.ja}の ししょくは いかがですか。`, `${t.romaji} no shishoku wa ikaga desu ka`, `Would you like to taste the ${t.en}?`), [
      reply(L("いただきます。", "itadakimasu", "said before eating"), () => {
        game.chime("pickup");
        const answer = (note = "") => ask(game, WHO, L("どんな あじですか。", "donna aji desu ka", "What does it taste like?"),
          TASTES.map((a) => reply(a.taste, () => {
            if (a !== t) { game.chime("bad"); return answer(`✗ 「${a.taste.ja}」じゃ ないです。もう いちど！ (Not that. Try again!)`); }
            tasted++;
            game.chime("good");
            tell(game, WHO, L("そうですね！あちらに ありますよ。", "sou desu ne! achira ni arimasu yo", "That's right! You can find it over there."), fujita);
          })), note || "もぐもぐ… (munch, munch)");
        answer();
      }),
      reply(L("いいえ、だいじょうぶです。", "iie, daijoubu desu", "No, I'm fine."), () => game.closeMenu()),
    ]);
  };
  const room: Room = {
    ja: "おみやげや", name: "Souvenir shop", w: 270, h: 200,
    floor: ["#F6E2C4", "#EDD3AC"], wall: "#C98F62",
    people: [fujita, actor("tourist", 236, 172)],
    things: [
      stand(gondola(72, lucky), 48, 80, 18),
      stand(gondola(72, eats), 135, 80, 18),
      stand(gondola(60, small), 222, 80, 18),
      onWall(curtain(), 135, 30),
      sign("えんぎもの", 48, 26, C.RED, C.WHITE, 7), sign("うみの おみやげ", 222, 26, C.BLUE, C.WHITE, 7),
      stand(sampleTable(), 180, 138, 14),
      sign("ししょく どうぞ", 180, 108, C.CREAM, C.INK, 6),
      stand(counter(72), 56, 158, 16),
      { img: register(), x: 42, base: 144 },
      stand(plant(), 18, 188, 8),
    ],
    spots: [
      spot(48, 89, "Take", "だるま・まねきねこ", take("えんぎもの (lucky things)", lucky), { mark: 40 }),
      spot(135, 89, "Take", "おかし", take("おかし (sweets and crackers)", eats), { mark: 40 }),
      spot(222, 89, "Take", "こもの", take("こもの (small things)", small), { mark: 40 }),
      spot(180, 147, "Taste", "ししょく", taste, { mark: 100 }),
      spot(56, 167, "Pay", "レジ", () => checkout(game, {
        who: WHO, face: fujita, basket: b,
        questions: (wrapped = false, [{
          line: L("プレゼントようですか。", "purezento you desu ka", "Is it a present?"),
          answers: [
            { ...L("はい、つつんで ください。", "hai, tsutsunde kudasai", "Yes, please wrap it."), then: () => { wrapped = true; } },
            L("いいえ、じぶんようです。", "iie, jibun you desu", "No, it's for me."),
          ],
        }, BAG_QUESTION]),
        paid: () => {
          tell(game, WHO, wrapped
            ? L("おまたせしました。ありがとう ございました。", "omatase shimashita. arigatou gozaimashita", "Sorry to keep you waiting. Thank you very much.")
            : L("ありがとう ございました。おきを つけて。", "arigatou gozaimashita. oki o tsukete", "Thank you very much. Take care."), fujita);
        },
      }), { mark: 120 }),
    ],
    leave: unpaid(game, b, WHO, fujita),
  };
  return room;
};

/* ── Post office ── */
const postCounter = () => fine(150, 26, (g, r) => {
  box(r, 0, 0, 150, 26, "#D8D4E4"); box(r, 0, 0, 150, 9, C.CREAM); r(1, 14, 148, 5, C.RED);
  g.fillStyle = C.WHITE; g.font = "900 5px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("〒 ゆうびん", 75, 16.8);
  // A scale for parcels, a tray for money.
  box(r, 108, 1, 24, 6, C.STONE); r(112, 3, 16, 1, C.INK);
  box(r, 22, 2, 18, 5, C.BLUE);
});
const postBox = () => fine(26, 40, (g, r) => {
  box(r, 3, 6, 20, 28, C.RED); box(r, 1, 2, 24, 7, C.RED); r(3, 3, 20, 1, "#F06A7B");
  r(7, 13, 12, 2, C.INK); box(r, 6, 19, 14, 10, C.CREAM);
  g.fillStyle = C.INK; g.font = "900 8px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("〒", 13, 24.5);
  box(r, 8, 33, 10, 7, C.DARK_CORAL);
});
const numberMachine = () => fine(26, 34, (g, r) => {
  box(r, 1, 0, 24, 16, C.STONE); box(r, 3, 2, 20, 7, C.WHITE);
  g.fillStyle = C.INK; g.font = "900 4px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ばんごう", 13, 5.7);
  box(r, 9, 10, 8, 4, C.RED); r(11, 16, 4, 14, C.DARK_WOOD); box(r, 6, 29, 14, 5, C.DARK_WOOD);
});
const desk = () => make(52, 30, (_, r) => {
  box(r, 0, 4, 52, 14, C.WOOD); r(1, 5, 50, 2, "#E0B080"); box(r, 4, 17, 5, 13, C.DARK_WOOD); box(r, 43, 17, 5, 13, C.DARK_WOOD);
  box(r, 10, 7, 14, 9, C.WHITE); r(13, 10, 8, 1, C.STONE); r(13, 12, 6, 1, C.STONE);
  box(r, 32, 2, 7, 11, C.DARK_WISTERIA); r(34, 0, 1, 5, C.INK); r(37, 0, 1, 5, C.GOLD);
});
const bench = () => make(48, 18, (_, r) => { box(r, 0, 0, 48, 8, C.BLUE); r(2, 2, 44, 1, C.LIGHT_BLUE); box(r, 0, 8, 48, 4, C.DARK_WISTERIA); r(3, 12, 3, 6, C.INK); r(42, 12, 3, 6, C.INK); });

const MESSAGES: Line[] = [
  L("げんきですか。わたしは げんきです。", "genki desu ka. watashi wa genki desu", "How are you? I am well."),
  L("うみは とても きれいです。", "umi wa totemo kirei desu", "The sea is very beautiful."),
  L("また あいましょう。", "mata aimashou", "Let's meet again."),
];
const FRIENDS: Line[] = [L("おばあちゃん", "obaachan", "Grandma"), L("ともだち", "tomodachi", "a friend"), L("せんせい", "sensei", "the teacher")];
const EXPRESS = 300;

const post: RoomMaker = (game) => {
  lowMoney(game);
  const hayashi = actor("hayashi", 150, 82);
  const WHO = "はやし (post office)";
  const b = basket("トレー", "tray");
  const sold = [good("stamps"), good("postcard"), good("envelope")];
  const flags = game.save.flags;
  const have = (id: string) => game.save.bag[id] ?? 0;
  // The number: 0 none yet, above 0 while waiting.
  let mine = 0, called = false, wait = 0;

  /** To post something takes a postcard or an envelope, and a stamp. Returns what is missing. */
  const missing = (paper: GoodId) => !have(paper) ? paper : !have("stamps") ? "stamps" : null;
  const lack = (what: string) => {
    const w = sold.find((x) => x.id === what)!;
    tell(game, WHO, L(`${w.ja}が ないようですね。`, `${w.romaji} ga nai you desu ne`, `It looks like you don't have ${w.en}.`), hayashi);
  };
  const post_ = (paper: GoodId, extra: number) => {
    game.take(paper); game.take("stamps");
    flags.shops_sent = Number(flags.shops_sent ?? 0) + 1;
    delete flags.shops_letter;
    game.keep();
    game.chime("good");
    return extra;
  };

  const write = () => {
    if (!have("postcard") && !have("envelope")) return tell(game, "つくえ (desk)", L("はがきか ふうとうを かって ください。", "hagaki ka fuutou o katte kudasai", "Please buy a postcard or an envelope."));
    ask(game, "つくえ (desk)", L("だれに かきますか。", "dare ni kakimasu ka", "Who will you write to?"), FRIENDS.map((f) => reply(f, () =>
      ask(game, "つくえ (desk)", L("なにを かきますか。", "nani o kakimasu ka", "What will you write?"), MESSAGES.map((m) => reply(m, () => {
        flags.shops_letter = f.ja;
        game.keep();
        tell(game, "つくえ (desk)", L(`${f.ja}へ。${m.ja}`, `${f.romaji} e. ${m.romaji}`, `To ${f.en}. ${m.en}`));
        game.toast("てがみを かきました。まどぐちか ポストへ。");
      }))))));
  };
  const written_ = () => {
    if (flags.shops_letter) return true;
    tell(game, WHO, L("さきに、つくえで てがみを かいて ください。", "saki ni, tsukue de tegami o kaite kudasai", "Please write your letter at the desk first."), hayashi);
    return false;
  };

  const send = () => {
    if (!written_()) return;
    const kinds = [good("postcard"), good("envelope")];
    ask(game, WHO, L("なにを おくりますか。", "nani o okurimasu ka", "What are you sending?"), kinds.map((w) => reply(L(`${w.ja}です。`, `${w.romaji} desu`, `It's ${w.en}.`), () => {
      const no = missing(w.id as GoodId);
      if (no) return lack(no);
      ask(game, WHO, L("ふつうゆうびんで いいですか。", "futsuu yuubin de ii desu ka", "Is regular mail all right?"), [
        reply(L("ふつうで おねがいします。", "futsuu de onegai shimasu", "Ordinary, please."), () => {
          post_(w.id as GoodId, 0);
          tell(game, WHO, L("はい、おあずかりします。", "hai, oazukari shimasu", "Right, I'll take it."), hayashi);
        }),
        reply(L("そくたつで おねがいします。", "sokutatsu de onegai shimasu", "Express, please."), () => payTray(game, WHO, EXPRESS, (down) => {
          if (!game.pay(EXPRESS)) return;
          post_(w.id as GoodId, EXPRESS);
          tell(game, WHO, L("そくたつですね。おあずかりします。", "sokutatsu desu ne. oazukari shimasu", "Express, then. I'll take it."), hayashi);
          if (down > EXPRESS) game.toast(`おつり: ${coins(down - EXPRESS)}`);
        }), { end: `+${yen(EXPRESS)}` }),
      ]);
    }, { icon: w.icon, end: `×${have(w.id)}` })));
  };

  const counterMenu = () => {
    if (!called) {
      return tell(game, WHO, mine
        ? L("しょうしょう おまち ください。", "shoushou omachi kudasai", "Just a moment, please.")
        : L("ばんごうふだを おとり ください。", "bangou fuda o otori kudasai", "Please take a numbered ticket."), hayashi);
    }
    const buy = () => ask(game, WHO, L("どれに しますか。", "dore ni shimasu ka", "Which would you like?"), [
      ...sold.map((w) => reply(L(`${w.ja}を ください。`, `${w.romaji} o kudasai`, `${w.en}, please`), () => { if (b.items.length >= 20) return; b.items.push(w); game.chime("pickup"); buy(); }, { icon: w.icon, end: yen(w.price) })),
      reply(L("おかいけい おねがいします。", "okaikei onegai shimasu", "I'd like to pay."), () => checkout(game, {
        who: WHO, face: hayashi, basket: b, questions: [],
        paid: () => counterMenu(),
      }), { disabled: !b.items.length }),
      { label: `${b.ja}を みる`, sub: `see the ${b.en}`, end: `${b.items.length}こ`, pick: () => lookIn(game, b, buy) },
    ], wallet(game));
    ask(game, WHO, L("こんにちは。いらっしゃいませ。", "konnichiwa. irasshaimase", "Hello. Welcome."), [
      reply(L("きってや はがきを かいたいです。", "kitte ya hagaki o kaitai desu", "I want to buy stamps or postcards."), buy),
      reply(L("てがみを おくりたいです。", "tegami o okuritai desu", "I want to send a letter."), send),
      reply(L("だいじょうぶです。", "daijoubu desu", "Nothing, thank you."), () => tell(game, WHO, L("ありがとう ございました。", "arigatou gozaimashita", "Thank you very much."), hayashi)),
    ]);
  };

  const board = { img: label("よびだし ー", 7, C.INK, C.GOLD), x: 214, base: 28, flat: true };
  const room: Room = {
    ja: "ゆうびんきょく", name: "Post office", w: 280, h: 200,
    floor: ["#FFF6E6", "#F3E3CC"], wall: "#E58A95",
    people: [hayashi, actor("matsuda", 232, 154)],
    things: [
      stand(postCounter(), 150, 106, 18),
      sign("ゆうびんきょく 〒", 90, 24, C.RED, C.WHITE),
      board,
      onWall(clock(), 150, 34),
      onWall(posterArt((r) => { r(4, 4, 16, 11, C.WHITE); r(4, 4, 16, 1, C.RED); r(6, 7, 6, 1, C.INK); r(17, 6, 2, 2, C.RED); r(5, 19, 14, 2, C.CORAL); r(5, 23, 10, 1, C.INK); }), 30, 46),
      stand(desk(), 40, 140, 14),
      sign("きにゅうだい", 40, 104, C.CREAM, C.INK, 6),
      stand(numberMachine(), 196, 176, 10),
      stand(bench(), 236, 148, 8),
      stand(postBox(), 98, 168, 12),
      sign("ポスト", 98, 126, C.RED, C.WHITE, 6),
    ],
    spots: [
      spot(150, 115, "Talk", "まどぐち", counterMenu, { mark: 52 }),
      spot(196, 186, "Take", "ばんごうふだ", () => {
        if (mine) return game.toast(`あなたの ばんごうは ${mine}ばんです。`);
        mine = 3; wait = 4;
        game.chime("pickup");
        tell(game, "ばんごうふだ (ticket)", L("さんばんです。よばれるまで まちましょう。", "sanban desu. yobareru made machimashou", "Number three. Let's wait to be called."));
      }, { mark: 138 }),
      spot(40, 150, "Write", "てがみ", write, { mark: 98 }),
      spot(98, 177, "Post", "ポスト", () => {
        if (!written_()) return;
        const paper: GoodId = have("postcard") ? "postcard" : "envelope";
        const no = missing(paper);
        if (no) return lack(no);
        const to = String(flags.shops_letter);
        ask(game, "ポスト (post box)", L("てがみを いれますか。", "tegami o iremasu ka", "Post your letter?"), [
          reply(L("はい、いれます。", "hai, iremasu", "Yes, I will."), () => {
            post_(paper, 0);
            tell(game, "ポスト", L(`ストン！${to}に とどきますように。`, `suton! ${to === "おばあちゃん" ? "obaachan" : to === "ともだち" ? "tomodachi" : "sensei"} ni todokimasu you ni`, "Plop! May it reach them."));
          }),
          reply(L("まだです。", "mada desu", "Not yet."), () => game.closeMenu()),
        ]);
      }, { mark: 122 }),
    ],
    update(dt) {
      if (wait <= 0 || (wait -= dt) > 0) return;
      called = true;
      board.img = label("よびだし ３ばん", 7, C.INK, C.GOLD);
      game.chime("bell");
      tell(game, WHO, L("さんばんの おきゃくさま、どうぞ。", "sanban no okyakusama, douzo", "Customer number three, please."), hayashi);
    },
    leave: unpaid(game, b, WHO, hayashi),
  };
  return room;
};

export const goods: Record<string, RoomMaker> = { clothes, souvenir, post };