import { g } from "./glossary";
import type { Story } from "./model";
import { ask, line, part } from "./write";

// Written by Claude, each for one of Aliff's songs. The plot of Yuki's Lullaby is Aliff's own.
// The part headings carry the second of the song where that part of the story is played.
// None of them has been checked by a fluent speaker yet.

export const songStories: Story[] = [
  {
    id: "story_long_way_home",
    level: "N5",
    title: [g.toomawari],
    titleEnglish: "The Long Way Home",
    description: "A girl, an old green bike, and a road she has never taken.",
    checkedBy: null,
    song: { file: "the-long-way-home", seconds: 398 },
    lines: [
      part("The same days", 0, line(
        [g.nagi, g.wa, " ", g.juurokusai, g.desu, "。", g.chiisai, " ", g.machi, g.niPlace, " ", g.hitoride, " ", g.sundeimasu, "。"],
        "Nagi is sixteen. She lives alone in a small town.",
        ["Why 住んでいます?", "ています is for something that goes on being true: she lives there now."]
      )),
      line([g.asaKanji, "、", g.gakkou2, g.he, " ", g.ikimasu2, "。", g.kaeri, g.niTime, "、", g.konbini, g.de, " ", g.onigiri, g.wo, " ", g.kaimasu, "。"], "In the morning she goes to school. On the way home she buys a rice ball at the convenience store."),
      line([g.yoru, "、", g.gohan, g.wo, " ", g.tabete2, "、", g.nemasu, "。"], "At night she eats, and goes to bed."),
      line(
        [g.mainichiKanji, "、", g.onaji, g.desu, "。", g.sabishiku, g.wa, " ", g.arimasen, "。", g.demo, "、", g.tanoshiku, g.mo, " ", g.arimasen, "。"],
        "Every day is the same. She isn’t lonely. But she isn’t having fun, either.",
        ["Why も?", "楽しくも ありません adds one more “not”: not lonely, and not having fun either."]
      ),
      part("The shed", 27, line(
        [g.aruhi, "、", g.baikuya, g.no, " ", g.ojiisan, g.ga, " ", g.iimashita, "。「", g.kono, " ", g.baiku, "、", g.irimasen, g.ka, "。」"],
        "One day the old man at the bike shop said, “Would you like this bike?”",
        ["Why いりませんか?", "いります is “need”. Asked with ません, it becomes a kind offer: “wouldn’t you like it?”"]
      )),
      line([g.furukute, "、", g.chiisai, " ", g.midori, g.no, " ", g.baiku, g.deshita, "。"], "It was an old, small, green bike."),
      line(
        ["「", g.mada, " ", g.hashirimasu, g.yo, "。", g.iku, " ", g.spot, g.ga, " ", g.nai, g.dake, g.desu, "。」"],
        "“It still runs. It just has nowhere to go.”",
        ["Why だけ?", "だけ means “only, just”. There is only one thing wrong with the bike."]
      ),
      line([g.nagi, g.wa, " ", g.otoshidama, g.deUsing, " ", g.baiku, g.wo, " ", g.kaimashita, "。"], "Nagi bought the bike with her New Year’s money."),
      part("Twice round the block", 54, line(
        [g.saisho2, g.no, " ", g.yoru, "、", g.nagi, g.wa, " ", g.ieKanji, g.no, " ", g.mawari, g.woPath, " ", g.nikai, " ", g.hashirimashita, "。"],
        "On the first night Nagi rode around the block twice.",
        ["Why を here?", "を also marks the place you move along or around."]
      )),
      line([g.yonpun, g.deLimit, " ", g.owarimashita, "。"], "It was over in four minutes."),
      part("As far as the river", 78, line(
        [g.tsugi, g.no, " ", g.yoru, g.wa, "、", g.kawa, g.made, " ", g.ikimashita, "。"],
        "The next night she went as far as the river.",
        ["Why まで?", "まで marks how far you go: “as far as the river”."]
      )),
      line([g.enjin, g.wo, " ", g.tomemashita, "。", g.totemo, " ", g.shizuka, g.desu, "。"], "She stopped the engine. It is very quiet."),
      line([g.nagi, g.wa, " ", g.kawa, g.no, " ", g.soba, g.de, " ", g.onigiri, g.wo, " ", g.tabemashita, "。"], "Nagi ate her rice ball beside the river."),
      line(
        [g.itsumo, g.no, " ", g.onigiri, g.desu, "。", g.demo, "、", g.itsumo, g.yori, " ", g.oishii, g.desu, "。"],
        "It is the usual rice ball. But it tastes better than usual.",
        ["Why より?", "より means “than”: いつもより is “more than usual”."]
      ),
      part("Small things", 136, line([g.sorekara, "、", g.nagi, g.wa, " ", g.iroirona, " ", g.kotoThings, g.wo, " ", g.shirimashita, "。"], "After that, Nagi got to know all sorts of things.")),
      line([g.panya, g.wa, " ", g.asaKanji, " ", g.goji, g.niTime, " ", g.akimasu, "。"], "The bakery opens at five in the morning."),
      line([g.tsumetai, " ", g.kaze2, g.wa, "、", g.sode, g.karaFrom, " ", g.hairimasu, "。"], "The cold wind gets in through your sleeves."),
      line([g.nagi, g.wa, " ", g.tebukuro, g.wo, " ", g.kaimashita, "。", g.sorekara, "、", g.suitou, g.to, " ", g.koppu, g.mo, " ", g.kaimashita, "。"], "Nagi bought some gloves. After that she bought a flask, and cups too."),
      line(
        [g.koppu, g.wa, " ", g.futatsu, " ", g.kaimashita, "。", g.doushite, g.deshou, "。", g.nagi, g.niAble, g.mo, " ", g.wakarimasen, "。"],
        "She bought two cups. I wonder why. Even Nagi doesn’t know.",
        ["Why ナギに?", "With わかります, に can mark the person who understands, or doesn’t."]
      ),
      part("The second cup", 183, line([g.aki, g.no, " ", g.ame, g.no, " ", g.hi, "、", g.basutei, g.niPlace, " ", g.onaji, " ", g.kurasu, g.no, " ", g.fumi, g.san, g.ga, " ", g.imashita, "。"], "One rainy day in autumn, Fumi from her class was at the bus stop.")),
      line(
        [g.mouNoMore, " ", g.basu, g.wa, " ", g.arimasen, "。", g.nagi, g.wa, " ", g.baiku, g.wo, " ", g.tomemashita, "。"],
        "There were no more buses. Nagi stopped the bike.",
        ["Why もう?", "With a “not” word, もう means “no more, not any longer”."]
      ),
      line(
        [g.futari, g.wa, " ", g.nanimo, " ", g.iimasen, "。"],
        "Neither of them says anything.",
        ["Why 何も?", "何 is “what”. 何も with a “not” verb is “nothing”."]
      ),
      line([g.nagi, g.wa, " ", g.futatsu, g.no, " ", g.koppu, g.niGoal, " ", g.ocha, g.wo, " ", g.iremashita, "。「", g.douzo, "。」"], "Nagi poured two cups of tea. “Here you are.”"),
      line(["「", g.atatakai, g.desu, g.ne, "。」", g.toQuote, " ", g.fumi, g.san, g.ga, " ", g.iimashita, "。"], "“It’s warm,” said Fumi."),
      line(
        ["「", g.nagi, g.san, g.no, " ", g.baiku, g.no, " ", g.oto, "、", g.maiasa2, " ", g.kiiteimasu, g.yo, "。」"],
        "“I hear your bike every morning, you know.”",
        ["Why ナギさんの?", "Japanese often uses the name where English says “your”, even to the person’s face."]
      ),
      part("Over the pass", 247, line([g.haru, g.no, " ", g.nichiyoubi, "、", g.nagi, g.wa, " ", g.hayakuEarly, " ", g.okimashita, "。", g.soto, g.wa, " ", g.mada, " ", g.kurai, g.desu, "。"], "One Sunday in spring, Nagi got up early. It is still dark outside.")),
      line([g.hitoride, " ", g.yama, g.no, " ", g.michi, g.woPath, " ", g.noborimashita, "。"], "She went up the mountain road, alone."),
      part("It was this close", 288, line([g.yama, g.no, " ", g.ue, g.de, "、", g.baiku, g.wo, " ", g.tomemashita, "。"], "At the top of the mountain, she stopped the bike.")),
      line(
        [g.umi, g.desu, "。", g.umi, g.ga, " ", g.miemasu, "。"],
        "It is the sea. She can see the sea.",
        ["Why が?", "With 見えます, “can be seen”, the thing you see takes が, not を."]
      ),
      line([g.nagi, g.wa, " ", g.zuttoTime, " ", g.kono, " ", g.machi, g.niPlace, " ", g.sundeimasu, "。", g.demo, "、", g.shirimasen, g.deshita, "。"], "Nagi has always lived in this town. But she didn’t know."),
      line(
        ["「", g.aa, "。", g.konnani, " ", g.chikakatta, g.ndaSee, "。」"],
        "“Oh. It was this close.”",
        ["Why んだ?", "んだ can show that you have just understood something."]
      ),
      part("The long way home", 319, line([g.kaeri, g.wa, "、", g.shiranai, " ", g.michi, g.woPath, " ", g.hashirimashita, "。", g.toomawari, g.desu, "。"], "On the way home she rode along roads she didn’t know. It was the long way round.")),
      line([g.basutei, g.niPlace, "、", g.fumi, g.san, g.ga, " ", g.imashita, "。"], "Fumi was at the bus stop."),
      line(["「", g.baiku, g.no, " ", g.oto, g.wo, " ", g.kikimashita, "。", g.dakara, "、", g.matteimashita, g.yo, "。」"], "“I heard your bike. So I waited for you.”"),
      line(["「", g.umi, g.wo, " ", g.mimashita, "。」", g.toQuote, " ", g.nagi, g.wa, " ", g.iimashita, "。"], "“I saw the sea,” said Nagi."),
      line(["「", g.doko, g.de, "？」"], "“Where?”"),
      line(["「", g.sugu, " ", g.soko, g.desu, "。」"], "“Just there.”"),
      line([g.nagi, g.wa, " ", g.koppu, g.wo, " ", g.futatsu, " ", g.dashimashita, "。"], "Nagi took out two cups."),
    ],
    questions: [
      ask("What was the matter with the old bike?", ["It would not run", "It had nowhere to go", "It was too big", "It cost too much"], 1, "The old man says 行く ところが ないだけです, it just has nowhere to go."),
      ask("How many cups did Nagi buy?", ["One", "Two", "Three", "Four"], 1, "The story says コップは 二つ 買いました."),
      ask("How does Fumi know about the bike?", ["She saw it at school", "She hears it every morning", "The old man told her", "She has the same one"], 1, "Fumi says 毎朝 聞いていますよ."),
      ask("What did Nagi see from the top of the mountain?", ["A river", "A bakery", "The sea", "Her school"], 2, "At the top she says 海が 見えます, so close to home."),
      ask("What does 遠回り mean here?", ["The road up", "The long way round", "The last bus", "A short cut"], 1, "She went home by roads she did not know: 知らない 道を 走りました."),
    ],
  },
  {
    id: "story_two_knocks",
    level: "N5",
    title: [g.nokku, " ", g.futatsu],
    titleEnglish: "Two Knocks",
    description: "A girl with no voice, her grandfather, and a piano with one silent key.",
    checkedBy: null,
    song: { file: "two-knocks", seconds: 433 },
    note: "A sad story, with a death in the family.",
    lines: [
      part("The wall", 0, line(
        [g.koto2, g.wa, " ", g.umareta, " ", g.toki, g.karaSince, "、", g.koe, g.ga, " ", g.demasen, "。"],
        "Koto has had no voice since she was born.",
        ["Why 生まれた ときから?", "A plain verb can go before とき to say which time you mean: “from the time she was born”."]
      )),
      line(
        [g.ojiisan, g.wa, " ", g.piano, g.wo, " ", g.naosu, " ", g.hito, g.desu, "。"],
        "Her grandfather is a man who mends pianos.",
        ["Why 直す 人?", "A plain verb in front of a noun describes it: a person who mends."]
      ),
      line([g.ojiisan, g.wa, " ", g.koto2, g.niPerson, " ", g.nokku, g.no, " ", g.kotoba2, g.wo, " ", g.oshiemashita, "。"], "He taught Koto a language of knocks."),
      line([g.nokku, " ", g.hitotsu, g.wa, " 「", g.iie, "」。", g.futatsu, g.wa, " 「", g.hai, "」。", g.mittsuKanji, g.wa, " 「", g.koko, g.niPlace, " ", g.iruThere, g.yo, "」。"], "One knock is “no”. Two is “yes”. Three is “I’m here”."),
      line([g.maiban, "、", g.ojiisan, g.wa, " ", g.tonari, g.no, " ", g.heyaKanji, g.karaFrom, " ", g.sankai, " ", g.nokkushimasu, "。"], "Every night, her grandfather knocks three times from the next room."),
      line([g.koto2, g.mo, " ", g.sankai, " ", g.nokkushimasu, "。", g.sorekara, "、", g.futari, g.wa, " ", g.nemasu, "。"], "Koto knocks three times, too. Then the two of them go to sleep."),
      line(
        [g.ojiisan, g.wa, " ", g.koto2, g.niPerson, " ", g.uta, g.mo, " ", g.oshiemashita, "。", g.demo, "、", g.saigo2, g.no, " ", g.oto, g.wa, " ", g.hikimasen, "。"],
        "He taught her a tune, too. But he never plays the last note.",
        ["Why ひきません?", "ひく is the verb for playing the piano, the guitar and other things with keys or strings."]
      ),
      line(["「", g.soko, g.wa, " ", g.koto2, g.no, " ", g.basho, g.da, g.yo, "。」"], "“That place is yours, Koto.”"),
      line([g.koto2, g.wa, " ", g.piano, g.wo, " ", g.sankai, " ", g.nokkushimashita, "。"], "Koto knocked on the piano three times."),
      part("At school", 90, line(
        [g.gakkou2, g.dewa, "、", g.daremo, " ", g.koto2, g.toWith, " ", g.hanashimasen, "。"],
        "At school, nobody talks to Koto.",
        ["Why だれも?", "だれ is “who”. だれも with a “not” verb is “nobody”."]
      )),
      line([g.koto2, g.wa, " ", g.tsukue, g.wo, " ", g.nokkushimashita, "。", g.demo, "、", g.daremo, " ", g.mimasen, "。"], "Koto knocked on her desk. But nobody looks."),
      part("The old music room", 119, line([g.sangai, g.niPlace, "、", g.furui, " ", g.piano, g.ga, " ", g.arimasu, "。", g.koto2, g.wa, " ", g.mainichiKanji, " ", g.hitoride, " ", g.hikimasu, "。"], "On the third floor there is an old piano. Koto plays it every day, alone.")),
      line(
        [g.hitotsu, g.dake, "、", g.oto, g.ga, " ", g.denai, " ", g.kenban, g.ga, " ", g.arimasu, "。"],
        "There is just one key that makes no sound.",
        ["Why 出ない?", "In front of a noun, 出ません turns into the plain form 出ない: a key that makes no sound."]
      ),
      line(["「", g.watashi, g.toSame, " ", g.onaji, g.da, "。」", g.toQuote, " ", g.koto2, g.wa, " ", g.omoimashita, "。", g.koto2, g.wa, " ", g.sono, " ", g.kenban, g.gaLike, " ", g.suki, g.desu, "。"], "“It’s the same as me,” thought Koto. She likes that key."),
      part("Twice", 158, line([g.aruhi, "、", g.dareka2, g.ga, " ", g.doa, g.wo, " ", g.nokkushimashita, "。", g.futatsu, "。「", g.hai, "」", g.desu, "。"], "One day somebody knocked on the door. Twice. That is “yes”.")),
      line([g.doa, g.no, " ", g.soto, g.niPlace, "、", g.itsuki, g.kun, g.ga, " ", g.imashita, "。"], "Itsuki was outside the door."),
      line(
        [g.itsuki, g.kun, g.wa, " ", g.mimi, g.ga, " ", g.amari, " ", g.kikoemasen, "。"],
        "He can’t hear very well.",
        ["Why あまり?", "あまり with a “not” word means “not very”."]
      ),
      line([g.itsuki, g.kun, g.wa, " ", g.piano, g.niGoal, " ", g.te, g.wo, " ", g.okimashita2, "。", g.te, g.deUsing, " ", g.oto, g.wo, " ", g.kikimasu, "。"], "He put his hand on the piano. He listens with his hand."),
      part("A year", 170, line([g.tsuginohi, g.mo, "、", g.sono, " ", g.tsuginohi, g.mo, "、", g.itsuki, g.kun, g.wa, " ", g.kimashita, "。"], "He came the next day, and the day after that.")),
      line([g.itsuki, g.kun, g.wa, " ", g.nooto, g.niGoal, " ", g.kakimasu, "。「", g.ame, "。", g.demo, "、", g.ieKanji, g.no, " ", g.nakaKanji, "。」"], "He writes in his notebook. “Rain. But indoors.”"),
      line([g.koto2, g.wa, " ", g.nikai, " ", g.nokkushimasu, "。「", g.hai, "」。"], "Koto knocks twice. “Yes.”"),
      line(
        [g.itsuki, g.kun, g.wa, "、", g.takai, " ", g.oto, g.ga, " ", g.mouNoMore, " ", g.kikoemasen, "。", g.dakara, "、", g.koto2, g.wa, " ", g.hikui, " ", g.oto, g.deUsing, " ", g.hikimasu, "。"],
        "He can’t hear high notes any more. So Koto plays in low notes.",
        ["Why だから?", "だから starts a sentence with “so”. The reason comes just before it."]
      ),
      line([g.aruban, "、", g.ojiisan, g.ga, " ", g.kikimashita, "。「", g.sono, " ", g.ko, g.wa, "、", g.dono, " ", g.oto, g.gaLike, " ", g.suki, "？」"], "One evening her grandfather asked, “Which note does that boy like?”"),
      line(
        [g.koto2, g.wa, " ", g.ichiban2, " ", g.hikui, " ", g.oto, g.wo, " ", g.hikimashita, "。"],
        "Koto played the lowest note.",
        ["Why いちばん?", "いちばん in front of a describing word means “the most”: the lowest of all."]
      ),
      part("Winter", 224, line(
        [g.fuyu, "、", g.ojiisan, g.ga, " ", g.byouki, g.niResult, " ", g.narimashita, "。"],
        "In winter, her grandfather fell ill.",
        ["Why に なりました?", "に なる means “become”: 病気に なる is “become ill”."]
      )),
      line([g.saigo2, g.no, " ", g.yoru, "、", g.koto2, g.wa, " ", g.beddo, g.wo, " ", g.sankai, " ", g.nokkushimashita, "。「", g.koko, g.niPlace, " ", g.iruThere, g.yo, "。」"], "On the last night, Koto knocked on the bed three times. “I’m here.”"),
      line([g.ojiisan, g.no, " ", g.te, g.ga, " ", g.ugokimashita, "。", g.hitotsu, "。", g.futatsu, "。"], "Her grandfather’s hand moved. One. Two."),
      line([g.mittsume, g.wa, "、", g.kimasen, g.deshita, "。"], "The third one did not come."),
      part("Spring", 275, line(
        [g.haru, "、", g.itsuki, g.kun, g.no, " ", g.mimi, g.wa, " ", g.kikoenakunarimashita, "。"],
        "In spring, Itsuki’s ears stopped hearing.",
        ["Why なくなりました?", "なく なる after a verb means “not any more”: he could hear before, and now he can’t."]
      )),
      line([g.itsuki, g.kun, g.wa, " ", g.nooto, g.niGoal, " ", g.kakimashita, "。"], "Itsuki wrote in his notebook."),
      line(
        ["「", g.sotsugyou, g.no, " ", g.konsaato, g.de, "、", g.hiite, g.kudasai, "。", g.boku, g.wa, " ", g.sugu, " ", g.soba, g.niPlace, " ", g.imasu, "。」"],
        "“Please play at the graduation concert. I’ll be right beside you.”",
        ["Why ひいてください?", "The て form with ください is a polite “please do”."]
      ),
      line([g.koto2, g.wa, " ", g.tsukue, g.wo, " ", g.nikai, " ", g.nokkushimashita, "。"], "Koto knocked on her desk twice."),
      part("The hall", 306, line([g.konsaato, g.no, " ", g.hi, "、", g.hito, g.ga, " ", g.yonhyakunin, " ", g.imashita, "。"], "On the day of the concert, there were four hundred people.")),
      line([g.itsuki, g.kun, g.wa, " ", g.yuka, g.niPlace, " ", g.suwatte, "、", g.senaka, g.wo, " ", g.piano, g.niGoal, " ", g.tsukemashita, "。"], "Itsuki sat on the floor and put his back against the piano."),
      line([g.koto2, g.wa, " ", g.furui, " ", g.piano, g.wo, " ", g.hikimashita, "。", g.ame, g.no, " ", g.uta, "。", g.fuyu, g.no, " ", g.uta, "。", g.ojiisan, g.no, " ", g.uta, "。"], "Koto played the old piano. A song of rain. A song of winter. Her grandfather’s song."),
      line([g.saigo2, g.wa, "、", g.oto, g.ga, " ", g.denai, " ", g.kenban, g.desu, "。", g.koto2, g.wa, " ", g.yukkuri, " ", g.oshimashita, "。"], "Last of all is the key that makes no sound. Koto pressed it slowly."),
      line([g.darenimo2, "、", g.nanimo, " ", g.kikoemasen, "。"], "Nobody can hear anything."),
      part("The note", 393, line([g.demo, "、", g.itsuki, g.kun, g.ga, " ", g.piano, g.wo, " ", g.nokkushimashita, "。", g.hitotsu, "。", g.futatsu, "。", g.mittsuKanji, "。"], "But Itsuki knocked on the piano. One. Two. Three.")),
      line([g.koto2, g.wa, " ", g.piano, g.niGoal, " ", g.te, g.wo, " ", g.okimashita2, "。", g.totemo, " ", g.hikui, " ", g.oto, g.desu, "。", g.te, g.deUsing, " ", g.wakarimasu2, "。"], "Koto put her hand on the piano. It is a very low note. She can feel it with her hand."),
      line([g.piano, g.no, " ", g.nakaKanji, g.niPlace, "、", g.chiisai, " ", g.kami, g.ga, " ", g.arimashita, "。", g.ojiisan, g.no, " ", g.ji, g.desu, "。"], "Inside the piano there was a small piece of paper, in her grandfather’s handwriting."),
      line(
        ["「", g.ano, " ", g.ko, g.no, " ", g.te, g.no, " ", g.tameno, " ", g.oto, g.da, g.yo, "。", g.watashi, g.wa, " ", g.koko, g.niPlace, " ", g.iruThere, g.yo, "。」"],
        "“This note is for that boy’s hands. I’m here.”",
        ["Why の ための?", "Aの ための B is “a B made for A”: a note made for his hands."]
      ),
      line([g.koto2, g.wa, " ", g.piano, g.wo, " ", g.sankai, " ", g.nokkushimashita, "。"], "Koto knocked on the piano three times."),
    ],
    questions: [
      ask("What do three knocks mean?", ["No", "Yes", "I’m here", "Good night"], 2, "The grandfather’s three knocks say ここに いるよ, I’m here."),
      ask("Why does Koto like the silent key?", ["It is the lowest one", "It has no voice, like her", "Itsuki gave it to her", "It is new"], 1, "Koto thinks わたしと 同じだ, the same as me."),
      ask("How does Itsuki listen to the piano?", ["From outside the door", "With his hand", "Only on Sundays", "Through the wall"], 1, "The story says 手で 音を 聞きます."),
      ask("On the last night, how many knocks came back?", ["None", "One", "Two", "Three"], 2, "The third did not come: 三つ目は、来ませんでした."),
      ask("What had her grandfather done to the silent key?", ["Taken it out of the piano", "Given it a note so low that a hand can feel it", "Made it very loud", "Nothing"], 1, "His paper says あの 子の 手の ための 音だよ."),
    ],
  },
  {
    id: "story_tonari",
    level: "N4",
    title: [g.tonari2],
    titleEnglish: "Tonari (Next to You)",
    description: "One umbrella, the next seat, and a word saved for tomorrow.",
    checkedBy: null,
    song: { file: "tonari", seconds: 261 },
    lines: [
      part("Two in the morning", 0, line([g.yonaka, g.no, g.niji, "。", g.soto, g.wa, g.ame, g.deAnd, "、", g.sora, g.wa, g.nemurenai, "。"], "Two in the morning. It is raining outside, and Sora can’t sleep.")),
      line(
        [g.sumaho, g.wa, g.tsukue2, g.no, g.ue, g.niPlace, "、", g.gamen, g.wo, g.under, g.niGoal, g.shiteSet, g.oitearu, "。"],
        "His phone is on the desk, face down.",
        ["Why 置いてある?", "てある shows the result of something done on purpose: he put it that way, and it is still there."]
      ),
      line(
        [g.kangaeteiru, g.noThing, g.wa, "、", g.kasaKanji, g.no, g.kotoAbout, g.da, "。"],
        "What he is thinking about is an umbrella.",
        ["Why のは?", "The の turns “he is thinking” into a thing: “what he is thinking about”."]
      ),
      part("Just the two of us", 36, line([g.mio, g.wa, "、", g.kyoushitsu, g.de, g.sora, g.no, g.tonari2, g.no, g.seki, g.datta, "。"], "In class, Mio had the seat next to Sora’s.")),
      line(
        [g.sora, g.no, g.nooto, g.niGoal, g.nekoKanji, g.no, g.e2, g.wo, g.kaite, "、", g.keshigomu, g.wo, g.karite, "、", g.chiisaku, g.shiteMake, g.kaesu, "。"],
        "She draws cats in his notebook, borrows his eraser, and gives it back smaller.",
        ["Why 小さくして?", "小さい turns into 小さく before する: “make it small”."]
      ),
      line([g.kaerimichi, g.mo, "、", g.fumikiri, g.made, g.onaji, g.datta, "。"], "They went home the same way too, as far as the railway crossing."),
      line([g.minna, g.wa, g.fumikiri, g.de, g.matsu, g.noThing, g.gaLike, g.kirai, g.da, "。"], "Everyone hates waiting at the crossing."),
      line(
        [g.demo, g.sora, g.wa, "、", g.nagai, g.densha, g.ga, g.kurebaiinoni, "、", g.toQuote, g.itsumo, g.omotteita, "。"],
        "But Sora always thought, I wish a long train would come.",
        ["Why ばいいのに?", "ばいいのに is a wish about something you can’t decide yourself: “if only it would”."]
      ),
      line([g.rokugatsu, g.no, g.yuugata, "、", g.kyuuni, g.ame, g.ga, g.futtekita, "。", g.kasaKanji, g.wo, g.motteita, g.noThing, g.wa, "、", g.sora, g.dake, g.datta, "。"], "One evening in June it suddenly started to rain. Sora was the only one with an umbrella."),
      line([g.kasaKanji, g.wo, g.mio, g.no, g.hou, g.he, g.katamuketa, g.karaBecause, "、", g.ieKanji, g.niGoal, g.tsuita, g.toki, "、", g.sora, g.no, g.migi, g.no, g.kata2, g.wa, g.bishobisho, g.datta, "。"], "He tilted it towards Mio, so when he got home his right shoulder was soaked."),
      line([g.soredemo, "、", g.zuttoTime, g.waratteita, "。"], "Even so, he was smiling the whole time."),
      line([g.sora, g.wa, "、", g.shinyuu, g.no, g.kenta, g.niPerson, g.dake, g.zenbu, g.hanashita, "。"], "He told only his best friend, Kenta, everything."),
      line(
        ["「", g.jaa, "、", g.iebaii, g.jan, "。」「", g.un, "。", g.ashita, g.iu, "。」"],
        "“Then why don’t you just tell her?” “Yeah. I’ll tell her tomorrow.”",
        ["Why 言えばいい?", "ばいい after a verb is simple advice: “you only have to say it”."]
      ),
      line([g.sora, g.wa, g.ichinenkan, "、", g.mainichiKanji, g.sou, g.itteita, "。"], "He had been saying that every day for a year."),
      part("Someone else", 92, line([g.sumaho, g.ga, g.furueta, "。", g.kenta, g.karaFrom, g.datta, "。"], "His phone buzzed. It was from Kenta.")),
      line(["「", g.hanashitai, g.kotoThings, g.ga, g.aru, "。", g.okoranaide, g.kiiteListen, "。」"], "“There’s something I want to tell you. Don’t be angry.”"),
      line(
        ["「", g.mio, g.toWith, g.tsukiau, g.kotoninatta, "。」"],
        "“Mio and I are going out.”",
        ["Why ことになった?", "ことになる says how things have turned out, as if nobody chose it. Kenta is trying to say it gently."]
      ),
      line([g.sora, g.wa, "、", g.gamen, g.ga, g.kuraku, g.naru, g.made, g.yonda, "。", g.sorekara, "、", g.mouIchido, g.yonda, "。"], "Sora read it until the screen went dark. Then he read it again."),
      line([g.tsuginohi, "、", g.eki, g.no, g.mae, g.no, g.benchi, g.niPlace, g.futari, g.ga, g.ita, "。", g.mio, g.wa, g.tanoshisouni, g.waratteita, "。"], "The next day the two of them were on the bench in front of the station. Mio was laughing happily."),
      line([g.kenta, g.wa, g.warukunai, "。「", g.ashita, "」", g.janakute, "、「", g.kyou, "」", g.ittaSay, g.dake, g.da, "。"], "Kenta did nothing wrong. He just said it “today” and not “tomorrow”."),
      part("Down", 128, line([g.sorekara, "、", g.sora, g.wa, g.darenimo, g.henji, g.wo, g.shinakunatta, "。"], "After that, Sora stopped answering anyone.")),
      line(
        [g.kyoushitsu, g.dewa, "、", g.mio, g.wa, g.mada, g.tonari2, g.niPlace, g.iruThere, "。", g.tatta2, g.yonjussenchi, g.nanoni, "、", g.totemo, g.tooi, "。"],
        "In class, Mio is still next to him. It is only forty centimetres, and yet so far away.",
        ["Why なのに?", "のに is “although”. After a noun it needs な: “although it is only forty centimetres”."]
      ),
      line(["「", g.daijoubuOk, "？」", g.toQuote, g.mio, g.ga, g.nooto, g.niGoal, g.kaita, "。", g.tonari2, g.niPlace, g.nekoKanji, g.no, g.e2, g.mo, g.atta, "。"], "“Are you okay?” Mio wrote in his notebook. Next to it there was a cat, too."),
      line(["「", g.daijoubuOk, "。」", g.toQuote, g.sora, g.wa, g.kaita, "。"], "“I’m okay,” wrote Sora."),
      part("Everything at once", 156, line(
        [g.sonoyoru, "、", g.sora, g.wa, g.kasaKanji, g.wo, g.motte, g.soto, g.niGoal, g.detaLeft, "。", g.kigatsukuto, "、", g.itsumo, g.no, g.fumikiri, g.no, g.mae, g.niPlace, g.ita, "。"],
        "That night Sora took his umbrella and went out. Before he knew it, he was at the usual crossing.",
        ["Why 気がつくと?", "気がつく is “notice”. With と it means “when he noticed”, for something you do without thinking."]
      )),
      line([g.ame, g.ga, g.dondon, g.tsuyoku, g.naru, "。", g.fumikiri, g.ga, g.narihajimeta, "。"], "The rain gets heavier and heavier. The crossing began to ring."),
      line([g.sora, g.wa, g.itsumo, g.no, g.basho, g.de, "、", g.densha, g.ga, g.tooru, g.noThing, g.wo, g.matta, "。"], "Sora stood in his usual place and waited for the train to go by."),
      line([g.nagai, g.densha, g.ga, g.kita, "。", g.ookina, g.oto, g.no, g.nakaKanji, g.de, "、", g.sora, g.wa, g.sakenda, "。"], "A long train came. In all that noise, Sora shouted."),
      line(["「", g.suki, g.da, "！", g.zuttoTime, g.suki, g.datta, "！」"], "“I love you! I always have!”"),
      line([g.darenimo, g.kikoenakatta, "。", g.akarui, g.mado, g.ga, "、", g.ikutsumo, g.toorisugiteitta, "。"], "Nobody heard. The bright windows went by, one after another."),
      part("Still here", 212, line([g.densha, g.ga, g.itte, "、", g.shizuka, g.niResult, g.natta, "。", g.mukou, g.niwa, g.daremo2, g.inai, "。"], "The train was gone, and it was quiet. There is nobody on the other side.")),
      line([g.ichinenkan, "、", g.zuttoTime, g.kowakatta, "。"], "For a whole year, he had been afraid of this."),
      line(
        [g.demo, "、", g.hontouni, g.sou, g.nattemo, "、", g.sora, g.wa, g.chanto, g.koko, g.niPlace, g.tatteiru, "。"],
        "But now that it has really happened, Sora is still standing here.",
        ["Why なっても?", "ても means “even if” or “even when”."]
      ),
      line([g.samui, g.shi, "、", g.onaka, g.mo, g.suita, "。", g.sore, g.ga, g.sukoshi, g.fushigi, g.datta, "。"], "He was cold, and hungry too. That felt a little strange."),
      line([g.sora2, g.ga, g.akaruku, g.nattekita, "。", g.dokoka, g.de, g.tori, g.ga, g.naiteiru, "。"], "The sky was getting light. Somewhere a bird is singing."),
      line([g.sora, g.wa, g.kigatsuita, "。", g.migi, g.no, g.kata2, g.ga, "、", g.mata, g.bishobisho, g.da, "。"], "Sora noticed something. His right shoulder is soaked again."),
      line(
        [g.kasaKanji, g.wo, "、", g.daremo2, g.inai, g.tonari2, g.no, g.hou, g.he, g.katamuketeita, g.noda, "。"],
        "He had been tilting the umbrella towards the empty place beside him.",
        ["Why のだ?", "のだ explains what came just before: this is why his shoulder was wet."]
      ),
      line([g.sora, g.wa, g.tonari2, g.wo, g.sukoshi, g.mita, "。", g.sorekara, "、", g.kasaKanji, g.wo, g.jibun, g.no, g.ue, g.niGoal, g.modoshite, "、", g.ieKanji, g.niGoal, g.kaetta, "。"], "Sora looked at the place beside him for a moment. Then he moved the umbrella back over himself, and went home."),
    ],
    questions: [
      ask("Why did Sora’s right shoulder get wet in June?", ["He had no umbrella", "He tilted the umbrella towards Mio", "He fell over", "He gave the umbrella away"], 1, "The story says 傘をミオのほうへ傾けた."),
      ask("When was Sora going to tell Mio how he felt?", ["On her birthday", "Tomorrow, every day for a year", "At the station", "In the summer"], 1, "He tells Kenta あした言う, and says it every day for a year."),
      ask("What did Kenta’s message say?", ["He was moving away", "He and Mio were going out", "He had lost his phone", "He was angry with Sora"], 1, "Kenta writes ミオと付き合うことになった."),
      ask("Who heard Sora at the crossing?", ["Mio", "Kenta", "Nobody", "The driver"], 2, "The train was too loud: 誰にも聞こえなかった."),
      ask("What does he do with the umbrella at the end?", ["Leaves it at the crossing", "Gives it to Mio", "Moves it back over himself", "Throws it away"], 2, "The last line says 傘を自分の上に戻して."),
    ],
  },
  {
    id: "story_senko_hanabi",
    level: "N4",
    title: [g.senkouhanabi],
    titleEnglish: "Senko Hanabi (Sparklers)",
    description: "A summer festival, a tiny firework, and a wish put off for a year.",
    checkedBy: null,
    song: { file: "senko-hanabi", seconds: 255 },
    lines: [
      part("The festival", 0, line([g.saka, g.no, g.ue, g.made, "、", g.taiko, g.no, g.oto, g.ga, g.kikoetekuru, "。", g.konya, g.wa, g.hanabitaikai, g.da, "。"], "The sound of drums comes all the way up the hill. Tonight is the fireworks festival.")),
      line(
        [g.nao2, g.no, g.poketto, g.niwa, "、", g.senkouhanabi, g.ga, g.hitofukuro, g.haitteiru, "。", g.gogatsu, g.niTime, g.katta, g.monoKana, g.da, "。"],
        "In Nao’s pocket is a packet of sparklers. He bought it in May.",
        ["Why 買ったもの?", "A plain verb in front of もの describes it: “a thing he bought”."]
      ),
      part("Alone", 18, line(
        [g.nao2, g.wa, g.hitoride, g.yatai, g.no, g.aidaSpace, g.woPath, g.aruita, "。", g.minna, "、", g.futarizure, g.niLook, g.mieru, "。"],
        "Nao walked between the stalls alone. Everyone looks like half of a pair.",
        ["Why に見える?", "に見える means “look like”."]
      )),
      line(["「", g.ohitori, "？」", g.toQuote, g.yatai, g.no, g.ojisan, g.ga, g.kiita, "。「", g.hai, "、", g.hitori, g.desu, "。」"], "“Just the one?” asked the man at a stall. “Yes, just one.”"),
      part("Last summer", 54, line([g.kyonen, g.no, g.natsu, g.wa, "、", g.futari, g.datta, "。"], "Last summer, there were two of them.")),
      line(
        [g.ookina, g.hanabi, g.ga, g.owatte, "、", g.minna, g.ga, g.kaetta, g.ato, "、", g.nao2, g.toQuote, g.akari2, g.wa, g.kawa, g.no, g.soba, g.niPlace, g.nokotta, "。"],
        "When the big fireworks were over and everyone had gone home, Nao and Akari stayed by the river.",
        ["Why 帰ったあと?", "The past form with あと means “after”: after everyone went home."]
      ),
      line(
        ["「", g.saigo, g.made, g.ochinakattara, "、", g.negai, g.ga, g.kanau, g.ndatte, "。」", g.toQuote, g.akari2, g.ga, g.ittaSay, "。"],
        "“They say that if it never falls, your wish comes true,” said Akari.",
        ["Why んだって?", "んだって passes on something you heard: “they say”."]
      ),
      line([g.akari2, g.no, g.fire, g.no, g.tama2, g.ga, g.furuehajimeta, "。「", g.a, "、", g.ochiru, "、", g.ochiru, "！」"], "Akari’s little ball of fire began to shake. “Ah, it’s going to fall, it’s going to fall!”"),
      line([g.akari2, g.wa, g.jibun, g.no, g.fire, g.wo, "、", g.nao2, g.no, g.fire, g.niGoal, g.sotto, g.kuttsuketa, "。", g.futatsu, g.no, g.fire, g.wa, "、", g.hitotsu, g.niResult, g.natta, "。"], "She gently touched her fire to Nao’s. The two fires became one."),
      line(["「", g.hora, "、", g.korede, g.onaji, g.fire, g.da, g.ne, "。」"], "“Look, now it’s the same fire.”"),
      line(
        ["「", g.nani, g.wo, g.onegaishita, g.noAsk, "？」", g.toQuote, g.kikarete, "、", g.nao2, g.wa, g.sukoshi, g.damatta, "。"],
        "“What did you wish for?” she asked him, and Nao was quiet for a moment.",
        ["Why 聞かれて?", "聞かれる is the “be done to” form of 聞く: Nao was asked."]
      ),
      line(["「", g.rainen, "、", g.oshieru, g.yo, "。」"], "“I’ll tell you next year.”"),
      part("Footsteps", 90, line(["「", g.nao2, "！」", g.karankoron, g.toSound, "、", g.geta, g.no, g.oto, g.ga, g.chikazuitekita, "。"], "“Nao!” Clip-clop, the sound of wooden sandals came closer.")),
      line([g.aoi2, g.yukata, g.no, g.akari2, g.datta, "。", g.tonari2, g.niwa, "、", g.tomodachi, g.no, g.daichi, g.ga, g.ita, "。"], "It was Akari, in a blue yukata. Next to her was their friend Daichi."),
      line(
        [g.daichi, g.wa, "、", g.kakigoori, g.wo, g.futatsutomo, g.motteita, "。", g.akari2, g.no, g.te, g.ga, "、", g.daichi, g.no, g.ude, g.wo, g.tsukandeita, g.karaBecause, g.da, "。"],
        "Daichi was carrying both cups of shaved ice. That was because Akari’s hand was holding his arm.",
        ["Why からだ?", "A sentence that ends in からだ gives the reason for the one before it."]
      ),
      line(["「", g.futari, g.deGroup, g.sagashiteta, g.nda, g.yo, "。」", g.toQuote, g.akari2, g.ga, g.ittaSay, "。"], "“The two of us were looking for you,” said Akari."),
      line(["「", g.isshoniKanji, g.miyou, g.yo, "。」", g.toQuote, g.daichi, g.mo, g.ittaSay, "。", g.hontouni, g.yasashii, g.koe, g.datta, "。"], "“Come and watch with us,” said Daichi. His voice was truly kind."),
      line(
        ["「", g.sakini, g.ittete, "。", g.atode2, g.iku, g.karaBecause, "。」"],
        "“You go on ahead. I’ll come later.”",
        ["Why 行ってて?", "It is 行っていて, said quickly: “go, and be there”."]
      ),
      line([g.karankoron, "。", g.nao2, g.wa, "、", g.geta, g.no, g.oto, g.ga, g.kikoenakunaru, g.made, g.tatteita2, "。"], "Clip-clop. Nao stood there until he could no longer hear the sandals."),
      part("Two voices", 108, line([g.futari, g.wa, g.onaji, g.kingyo, g.wo, g.mite, "、", g.onaji, g.toki, g.niTime, g.warau, "。"], "The two of them look at the same goldfish, and laugh at the same moment.")),
      line([g.totemo, g.oniai, g.da, "。", g.sore, g.ga, g.ichiban, g.tsurakatta, "。"], "They make such a good couple. That was the hardest part."),
      part("Smoke", 126, line([g.hanabi, g.ga, g.hajimatta, "。", g.kemuri, g.ga, g.me, g.niGoal, g.haitte, "、", g.nanimokamo, g.bonyari, g.mieta, "。"], "The fireworks began. The smoke got into his eyes, and everything looked blurred.")),
      part("The finale", 153, line([g.saigo, g.niTime, "、", g.sora2, g.ga, g.zenbu, "、", g.kiniro, g.niResult, g.natta, "。", g.minna, g.ga, g.ue, g.wo, g.miteita, "。"], "At the end, the whole sky turned gold. Everyone was looking up.")),
      line([g.nao2, g.dake, g.wa, "、", g.akari2, g.wo, g.miteita, "。"], "Only Nao was looking at Akari."),
      line(
        ["「", g.rainen, g.mo, "、", g.tonari2, g.niPlace, g.itehoshii, "。", g.sore, g.ga, "、", g.kyonen, g.no, g.negai, g.datta, "。」"],
        "“I want you next to me next year, too. That was my wish last year.”",
        ["Why いてほしい?", "てほしい says what you want someone else to do. たい is only for what you want to do yourself."]
      ),
      line(
        [g.demo, "、", g.hanabi, g.no, g.oto, g.ga, g.ookisugite, "、", g.jibun, g.no, g.koe, g.mo, g.kikoenakatta, "。"],
        "But the fireworks were too loud, and he couldn’t even hear his own voice.",
        ["Why 大きすぎて?", "すぎる after a describing word means “too”: too loud."]
      ),
      line(
        [g.akari2, g.wa, g.sora2, g.wo, g.mita, g.mama, "、", g.daichi, g.no, g.te, g.wo, g.nigitta, "。"],
        "Still looking up at the sky, Akari took Daichi’s hand.",
        ["Why 見たまま?", "まま means that nothing changes: she kept on looking at the sky."]
      ),
      part("One big one, one small one", 207, line([g.saigo, g.no, g.hanabi, g.ga, g.kiete, "、", g.daremo2, g.inakunatta, "。"], "The last firework went out, and everyone was gone.")),
      line([g.nao2, g.wa, g.kyonen, g.toSame, g.onaji, g.ishi, g.niGoal, g.suwatte2, "、", g.senkouhanabi, g.niGoal, g.fire, g.wo, g.tsuketa, "。"], "Nao sat down on the same stone as last year, and lit a sparkler."),
      line([g.chiisai, g.fire, g.no, g.tama2, g.ga, g.umarete, "、", g.pachipachi, g.toSound, g.hana, g.ga, g.saita, "。"], "A small ball of fire was born, and with a crackle it bloomed."),
      line([g.ochinakattara, "、", g.negai, g.ga, g.kanau, "。"], "If it doesn’t fall, the wish comes true."),
      line(
        ["「", g.rainen, g.mo, "、", g.akari2, g.ga, g.anna, g.kao, g.deState, g.waratteimasuyouni, "。", g.tonari2, g.ga, g.whoeverItIs, "。」"],
        "“Next year too, may Akari be laughing with a face like that. Whoever is next to her.”",
        ["Why ますように?", "ますように is how you word a wish or a prayer: “may it be so”."]
      ),
      line([g.hontouni, g.sou, g.omotteiru, g.jibun, g.niCause, "、", g.nao2, g.wa, g.sukoshi, g.odoroita, "。"], "Nao was a little surprised to find that he truly meant it."),
      part("The ember falls", 239, line([g.fire, g.no, g.tama2, g.wa, "、", g.potori, g.toSound, g.kawa, g.niGoal, g.ochita, "。"], "The little ball of fire dropped into the river.")),
      line([g.kurai, g.nakaKanji, g.de, "、", g.mushi, g.ga, g.mata, g.nakihajimeta, "。"], "In the dark, the insects began to sing again."),
      line([g.fukuro, g.niwa, "、", g.senkouhanabi, g.ga, g.atoMore, g.kyuuhon, g.aru, "。", g.nao2, g.wa, g.sore, g.wo, g.daijini, g.shimatta, "。", g.rainen, g.no, g.natsu, g.no, g.tameni, "。"], "There are nine sparklers left in the packet. Nao put them away with care. For next summer."),
    ],
    questions: [
      ask("Last year, what did Nao say about his wish?", ["That he had none", "That he would tell her next year", "That it had come true", "That he had forgotten it"], 1, "He says 来年、教えるよ."),
      ask("Who is with Akari this summer?", ["Nobody", "Her mother", "Daichi", "The man from the stall"], 2, "The story says 隣には、友だちのダイチがいた."),
      ask("Why does nobody hear what Nao says?", ["He only thinks it", "The fireworks are too loud", "He is on the hill", "The drums begin"], 1, "The story says 花火の音が大きすぎて."),
      ask("What does Nao wish for this year?", ["That Akari comes back to him", "That Akari is laughing next year too", "That the fire never falls", "That he wins a goldfish"], 1, "He wishes アカリがあんな顔で笑っていますように, whoever is next to her."),
      ask("What does he do with the nine sparklers that are left?", ["Lights them", "Gives them to Akari", "Drops them in the river", "Keeps them for next summer"], 3, "He puts them away 来年の夏のために."),
    ],
  },
  {
    id: "story_last_bus",
    level: "N4",
    title: [g.saishuubasu],
    titleEnglish: "The Last Bus",
    description: "Two children wait for their mother at the last stop, night after night.",
    checkedBy: null,
    song: { file: "the-last-bus", seconds: 434 },
    note: "A very sad story, with the death of a child.",
    lines: [
      part("The stop", 0, line([g.umi, g.no, g.chikaku, g.niPlace, "、", g.furui, g.basutei2, g.ga, g.aru, "。", g.saishuubasu, g.wa, "、", g.maiban, g.kujiyonjuppun, g.niTime, g.kuru, "。"], "Near the sea there is an old bus stop. The last bus comes at 9:40 every night.")),
      line([g.basu, g.wa, g.mijikai, g.uta, g.wo, g.nagasu, "。", g.demo, "、", g.teepu, g.ga, g.furui, g.karaBecause, "、", g.itsumo, g.saigo, g.no, g.oto, g.no, g.mae, g.de, g.tomaru, "。"], "The bus plays a short tune. But the tape is old, so it always stops just before the last note."),
      part("Wait here", 25, line([g.haru2, g.wa, g.kyuusai, "、", g.imouto, g.no, g.mei, g.wa, g.gosai, g.datta, "。"], "Haru was nine, and his little sister Mei was five.")),
      line([g.okaasan, g.wa, g.akai, g.mafuraa, g.wo, g.totte, "、", g.futari, g.no, g.kubi, g.niGoal, g.isshoniKanji, g.maita, "。"], "Their mother took off her red scarf and wound it around both their necks together."),
      line(
        ["「", g.koko, g.de, g.mattete, g.ne, "。", g.saishuubasu, g.deUsing, g.kaettekuru, g.karaBecause, "。」"],
        "“Wait here for me. I’ll come back on the last bus.”",
        ["Why 待ってて?", "It is 待っていて, said quickly: “keep on waiting”."]
      ),
      line([g.kujiyonjuppun, "、", g.basu, g.ga, g.kita, "。", g.doa, g.ga, g.aitaIntr, "。", g.demo, "、", g.daremo2, g.orinakatta, "。"], "At 9:40 the bus came. The door opened. But nobody got off."),
      line(["「", g.kitto, g.ashita, g.da, g.yo, "。」", g.toQuote, g.haru2, g.wa, g.ittaSay, "。"], "“It’ll be tomorrow, I’m sure,” said Haru."),
      part("Every night", 55, line([g.futari, g.wa, g.maiban, "、", g.basutei2, g.he, g.itta, "。"], "Every night the two of them went to the bus stop.")),
      line([g.pan, g.wo, g.hitotsu, g.katte, "、", g.hanbun, g.niResult, g.suru, "。", g.ookii, g.hou, g.wa, "、", g.itsumo, g.mei, g.niPerson, g.ageta, "。"], "They buy one bun and split it in half. The bigger half always went to Mei."),
      line([g.haru2, g.wa, g.mei, g.niPerson, "、", g.basutei2, g.no, g.namae, g.wo, g.oshieta, "。「", g.gakkoumae, "、", g.yuubinkyokumae, "、", g.oohashi, "、", g.matsuzaka, "。", g.sorekara, "、", g.koko, "。」"], "Haru taught Mei the names of the stops. “The school, the post office, Ohashi, Matsuzaka. And then here.”"),
      line(["「", g.basu, "、", g.kita, "？」", g.toQuote, g.mei, g.ga, g.kiku, "。「", g.mousugu, "。」", g.toQuote, g.haru2, g.wa, g.kotaeru, "。"], "“Did the bus come?” asks Mei. “Almost,” answers Haru."),
      line(["「", g.kita, "？」「", g.mousugu, "。」"], "“Did it come?” “Almost.”"),
      line([g.toshiwototta, g.untenshu, g.wa, "、", g.maiban, g.futari, g.wo, g.miteita, "。", g.demo, "、", g.nanimo, g.kikanakatta, "。"], "The old driver saw the two of them every night. But he didn’t ask them anything."),
      part("The fever", 98, line(
        [g.juuichigatsu, g.no, g.owari, "、", g.yuki2, g.ga, g.furihajimeta, "。", g.mei, g.wa, "、", g.pan, g.wo, g.tabenakatta, "。"],
        "At the end of November it began to snow. Mei didn’t eat her bun.",
        ["Why 降り始めた?", "始める after a verb means “begin to”."]
      )),
      line([g.odeko, g.ga, "、", g.totemo, g.atsui2, "。"], "Her forehead is very hot."),
      line([g.mouNoMore, g.basu, g.wa, g.nai, "。", g.haru2, g.wa, g.mei, g.wo, g.onbushite, "、", g.mafuraa, g.deUsing, g.musunde, "、", g.machi, g.no, g.isha, g.made, g.arukihajimeta, "。"], "There are no more buses. Haru took Mei on his back, tied her there with the scarf, and began to walk to the doctor in town."),
      line([g.matsuzaka, "。", g.yuki2, g.wa, "、", g.mou, g.kutsu, g.no, g.ue, g.made, g.aru, "。"], "Matsuzaka. The snow is already over his shoes."),
      line(
        ["「", g.oniichan, "、", g.basu, "、", g.kita, "？」", g.senaka2, g.karaFrom, "、", g.chiisai, g.koe, g.ga, g.shitaVoice, "。「", g.mousugu, "。」"],
        "“Haru, did the bus come?” said a small voice from his back. “Almost.”",
        ["Why 声がした?", "する with が is used for things you hear, smell or feel: a voice was heard."]
      ),
      line([g.oohashi, "。「", g.basu, "、", g.kita, "？」「", g.mousugu, g.da, g.yo, "、", g.mei, "。", g.mousugu, "。」"], "Ohashi. “Did the bus come?” “Almost, Mei. Almost.”"),
      line([g.isha, g.no, g.ieKanji, g.no, g.akari, g.ga, g.mieta, "。「", g.hora, "、", g.mousugu, g.da, "。", g.mei, "、", g.mouikkai, g.kiiteAsk, "。」"], "He could see the light of the doctor’s house. “Look, almost. Mei, ask me one more time.”"),
      part("The door", 132, line([g.henji, g.wa, g.nakatta, "。"], "There was no answer.")),
      part("The old driver", 144, line(
        [g.tsugi, g.no, g.yoru, "、", g.basutei2, g.niwa, g.kodomo, g.ga, g.hitori, g.shika, g.inakattaThere, "。"],
        "The next night, there was only one child at the bus stop.",
        ["Why しか?", "しか with a “not” word means “only”, and that it is fewer than there should be."]
      )),
      line([g.untenshu, g.no, g.tamura, g.san, g.wa, g.basu, g.woLeave, g.orite, "、", g.haru2, g.no, g.tonari2, g.niGoal, g.suwatta, "。"], "Tamura, the driver, got off the bus and sat down next to Haru."),
      line(
        ["「", g.maiban, "、", g.miteita, "。", g.miteita, g.noni, "、", g.kikanakatta, "。」"],
        "“I saw you every night. I saw you, and I didn’t ask.”",
        ["Why のに?", "のに is “even though”, with regret: he saw them, and still did nothing."]
      ),
      line([g.tamura, g.san, g.wa, g.haru2, g.wo, g.ieKanji, g.niGoal, g.tsuretekaette, "、", g.juuninenkan, "、", g.maiasa2, g.gohan, g.wo, g.tsukutta, "。"], "Tamura took Haru home, and made his breakfast every morning for twelve years."),
      line([g.basu, g.no, g.unten, g.mo, g.oshietekureta, "。「", g.doa, g.wo, g.aketaraYou, "、", g.kanarazu, g.kiku, g.nda, "。", g.doko, g.made, g.ikimasu2, g.ka, "、", g.tte, "。」"], "He taught him to drive the bus, too. “When you open the door, always ask: how far are you going?”"),
      line([g.haru2, g.ga, g.untenshu, g.niResult, g.natta, g.shuu, g.niTime, "、", g.tamura, g.san, g.wa, g.shizukani, g.nakunatta, "。"], "In the week that Haru became a driver, Tamura died peacefully."),
      part("The route", 194, line([g.haru2, g.wa, g.onaji, g.michi, g.woPath, g.hashitta, "。", g.maiban, "、", g.saigo, g.no, g.basutei2, g.made, g.noru, g.onnanohito, g.ga, g.ita, "。", g.aoi, g.san, g.da, "。"], "Haru drove the same road. Every night there was a woman who rode to the very last stop. Her name was Aoi.")),
      line(
        ["「", g.umi, g.gaLike, g.suki, g.nandesu, "。」「", g.kurakute, "、", g.miemasen, g.yo, "。」"],
        "“I like the sea, you see.” “It’s too dark to see it.”",
        ["Why 暗くて?", "The て form can give a reason: it is dark, so you can’t see it."]
      ),
      line([g.aoi, g.san, g.wa, g.akaku, g.natta, "。"], "Aoi turned red."),
      line([g.futari, g.wa, g.kekkonshite, "、", g.onnanoko, g.ga, g.umareta, "。", g.namae, g.wa, g.hina, "。", g.waraigoe, g.ga, "、", g.mei, g.niMatch, g.sokkuri, g.datta, "。"], "They got married, and a girl was born. Her name was Hina. Her laugh was just like Mei’s."),
      part("Forgetting", 251, line([g.sanjussai, g.no, g.toki, "、", g.haru2, g.wa, g.sukoshizutsu, g.wasurehajimeta, "。"], "When he was thirty, Haru slowly began to forget.")),
      line(
        ["「", g.gakkoumae, "、", g.yuubinkyokumae, "、", g.oohashi, "。」", g.tsugi, g.no, g.namae, g.ga, g.detekonai, "。"],
        "“The school, the post office, Ohashi…” The next name won’t come.",
        ["Why 出てこない?", "出てくる is “come out”. When a word won’t come to you, Japanese says it doesn’t come out."]
      ),
      line([g.tsuginiNext, "、", g.aoi, g.no, g.namae, "。", g.sorekara, "、", g.hina, g.no, g.namae, "。"], "Next it was Aoi’s name. After that, Hina’s name."),
      line([g.isha, g.wa, "「", g.naorimasen, "」", g.toQuote, g.ittaSay, "。"], "“It can’t be cured,” said the doctor."),
      part("Snow", 309, line([g.yuki2, g.no, g.yoru, "、", g.haru2, g.ga, g.ieKanji, g.karaFrom, g.inakunatta, "。", g.akai, g.mafuraa, g.mo, g.nakatta, "。"], "One snowy night, Haru was gone from the house. The red scarf was gone, too.")),
      line([g.aoi, g.wa, g.hashitta, "。", g.haru2, g.wa, "、", g.doko, g.de, g.matteiru, g.ndarou, "。"], "Aoi ran. Where would he be waiting?"),
      part("The old stop", 321, line([g.haru2, g.wa, "、", g.ano, g.basutei2, g.niGoal, g.suwatteita, "。"], "Haru was sitting at that bus stop.")),
      line([g.hanbun, g.niResult, g.shita, g.pan, g.no, g.ookii, g.hou, g.wo, "、", g.daremo2, g.inai, g.tonari2, g.niGoal, g.sashidashiteita, "。"], "He was holding out the bigger half of a bun to the empty place beside him."),
      line([g.haru2, g.wa, g.aoi, g.wo, g.mite, g.waratta, "。", g.demo, "、", g.dare, g.nanokaWho, g.wakaranai2, "。"], "Haru looked at Aoi and smiled. But he doesn’t know who she is."),
      line(["「", g.imouto, g.ga, g.neteiru, g.ndesu, "。", g.haha, g.wa, "、", g.saishuubasu, g.deUsing, g.kimasu, "。」"], "“My little sister is asleep. Our mother is coming on the last bus.”"),
      line([g.sorekara, "、", g.chiisai, g.koe, g.deState, g.kiita, "。「", g.basu, "、", g.kimashita, g.ka, "。」"], "Then he asked in a small voice, “Did the bus come?”"),
      line([g.aoi, g.wa, g.haru2, g.no, g.tsumetai, g.te, g.wo, g.nigitta, "。「", g.mousugu, "。」"], "Aoi held his cold hand. “Almost.”"),
      line([g.haru2, g.wa, g.unazuite, "、", g.aoi, g.no, g.kata2, g.de, g.me, g.wo, g.tojita, "。"], "Haru nodded, and closed his eyes on her shoulder."),
      part("The last bus", 363, line([g.kujiyonjuppun, "。", g.yuki2, g.no, g.nakaKanji, g.woPath, "、", g.daremo2, g.notteinai, g.basu, g.ga, g.kita, "。"], "9:40. Through the snow came a bus with nobody on it.")),
      line([g.ano, g.uta, g.ga, g.nagarete, "、", g.saigo, g.no, g.oto, g.made, "、", g.chanto, g.kikoeta, "。"], "That tune played, and it could be heard all the way to the last note."),
      part("The doors open", 371, line(["「", g.oniichan, "、", g.okiteAsk, "。", g.basu, "、", g.kita, "？」"], "“Haru, wake up. Did the bus come?”")),
      line([g.mei, g.ga, g.tonari2, g.de, g.waratteita, "。", g.haru2, g.wa, g.kyuusai, g.datta, "。"], "Mei was laughing beside him. Haru was nine."),
      line(["「", g.un, "。", g.kita, g.yo, "。」"], "“Yes. It came.”"),
      line([g.doa, g.no, g.nakaKanji, g.karaFrom, "、", g.tamura, g.san, g.ga, g.kiita, "。「", g.ofutarisan, "、", g.doko, g.made, g.ikimasu2, g.ka, "。」"], "From inside the door, Tamura asked, “How far are you two going?”"),
      part("Home", 405, line([g.haru, "、", g.aoi, g.toQuote, g.hina, g.wa, "、", g.ano, g.basutei2, g.de, g.pan, g.wo, g.hanbun, g.niResult, g.shita, "。"], "In spring, Aoi and Hina split a bun in half at that bus stop.")),
      line([g.aoi, g.ga, g.utauto, "、", g.hina, g.ga, g.ittaSay, "。「", g.okaasan, "、", g.sono, g.uta, "、", g.saigo, g.made, g.aru, g.ndaSee, g.ne, "。」"], "When Aoi sang, Hina said, “Mum, that song has an ending after all.”"),
    ],
    questions: [
      ask("Why does the bus’s tune always stop early?", ["The driver turns it off", "The tape is old", "It is too loud", "The bus is late"], 1, "The story says テープが古いから."),
      ask("What does Haru answer every time Mei asks about the bus?", ["“It came.”", "“Tomorrow.”", "“Almost.”", "“I don’t know.”"], 2, "Haru answers もうすぐ, every time."),
      ask("Where was Haru carrying Mei in the snow?", ["To the station", "To the doctor in town", "To school", "Home"], 1, "The story says 町の医者まで歩き始めた."),
      ask("What does Tamura tell Haru to ask everyone who gets on?", ["Are you cold?", "How far are you going?", "Who are you waiting for?", "Have you eaten?"], 1, "He says to ask どこまで行きますか."),
      ask("What is different about the tune at the end?", ["It is louder", "It has new words", "It reaches its last note", "Nobody hears it"], 2, "The story says 最後の音まで、ちゃんと聞こえた."),
    ],
  },
  {
    id: "story_voicemail",
    level: "N3",
    title: [g.rusuden],
    titleEnglish: "Voicemail",
    description: "A brother who calls every night, and a message nobody has played.",
    checkedBy: null,
    song: { file: "voicemail", seconds: 474 },
    note: "A very sad story, with deaths in the family.",
    lines: [
      part("The water", 0, line([g.ren, g.ga, g.nanasai, g.no, g.toshi, "、", g.kawa, g.no, g.mizu, g.ga, g.hitobande, g.machi, g.wo, g.nomikonda, "。"], "The year Ren was seven, the river swallowed the town in a single night.")),
      line(
        [g.asaKanji, g.niResult, g.natte, "、", g.yane, g.no, g.ue, g.niPlace, g.nokotteita, g.noThing, g.wa, "、", g.ren, g.toQuote, g.juugosai, g.no, g.ani, "、", g.sora, g.no, g.futari, g.dake, g.datta, "。"],
        "When morning came, the only two left on the roof were Ren and his fifteen-year-old brother, Sora.",
        ["Why のは?", "のは puts the important part last: “the ones who were left were…”."]
      ),
      part("Every night", 21, line(
        [g.sora, g.wa, g.gakkou2, g.wo, g.yame, "、", g.juuhassai, g.da, g.toQuote, g.usowotsuite, "、", g.yoru, g.no, g.gyosen, g.de, g.hatarakihajimeta, "。"],
        "Sora left school, lied that he was eighteen, and started work on a night fishing boat.",
        ["Why やめ、?", "In writing, a verb without its ます can join two actions, just like やめて."]
      )),
      line(
        [g.fune, g.ga, g.deru, g.mae, g.niTime, "、", g.sora, g.wa, g.kanarazu, g.minato, g.no, g.koushuudenwa, g.karaFrom, g.denwa, g.wo, g.kaketekita, "。"],
        "Before the boat went out, Sora always called from the payphone at the harbour.",
        ["Why かけてきた?", "てくる shows that the action comes towards the person we are following: he called Ren."]
      ),
      line(["「", g.gohan2, "、", g.tabeta, "？」「", g.un, "。」"], "“Have you eaten?” “Yes.”"),
      line(
        ["「", g.kagiLock, "、", g.shimero, g.yo, "。」"],
        "“Lock the door.”",
        ["Why 閉めろ?", "It is the command form of 閉める. Between brothers it sounds rough, but caring."]
      ),
      line([g.ren, g.wa, g.doa, g.made, g.hashitteiki, "、", g.kachitto, g.kagiLock, g.wo, g.shimete, "、", g.mata, g.hashitte, g.modotta, "。"], "Ren would run to the door, lock it with a click, and run back."),
      line(["「", g.yoshi, "。", g.asaKanji, g.niwaBy, g.kaeru, g.karaBecause, "。」"], "“Good. I’ll be home by morning.”"),
      line([g.soshite, "、", g.sora, g.wa, g.hontouni, "、", g.maiasa2, g.kaettekita2, "。"], "And every morning, Sora really did come home."),
      part("Fish", 71, line([g.ren, g.wa, g.gakkou2, g.no, g.piano, g.niMatch, g.muchuu, g.niResult, g.nari, "、", g.yagate, g.machi, g.de, g.ichiban, g.jouzu2, g.niResult, g.natta, "。"], "Ren fell in love with the school piano, and in time he became the best player in town.")),
      line(
        [g.keredomo, "、", g.ookiku, g.naru, g.nitsurete, "、", g.ani, g.no, g.kotoAbout, g.ga, g.hazukashiku, g.natta, "。"],
        "But as he grew up, he became ashamed of his brother.",
        ["Why につれて?", "につれて ties two changes together: the older he got, the more ashamed he was."]
      ),
      line(
        [g.sakana2, g.no, g.nioi, g.mo, "、", g.kizudarake, g.no, g.te, g.mo, "。"],
        "Of the smell of fish, and of the hands covered in cuts.",
        ["Why だらけ?", "だらけ after a noun means “covered in”, and it is nothing good."]
      ),
      line(["「", g.gohan2, "、", g.tabeta, "？」「", g.tabeta, "。", g.renshuuchuu, g.da, g.karaBecause, "。」"], "“Have you eaten?” “Yes. I’m practising.”"),
      line(
        [g.ren, g.wa, g.saigo, g.made, g.kikazuniListen, "、", g.denwa, g.wo, g.kiru, g.youninatta, "。"],
        "Ren began to hang up without hearing him out.",
        ["Why 聞かずに?", "ずに is the written way to say ないで: “without listening”."]
      ),
      part("The concert", 105, line([g.juunanasai, g.no, g.konsaato, g.no, g.yoru, g.wa, "、", g.kaze2, g.ga, g.tsuyokatta, "。"], "On the night of his concert, when he was seventeen, the wind was strong.")),
      line([g.ensou, g.no, g.tochuude, g.ushiro2, g.no, g.doa, g.ga, g.hiraki, "、", g.nureta, g.nagagutsu, g.no, g.oto, g.ga, g.hooru, g.niGoal, g.hibiita, "。"], "While he was playing, the back door opened, and the sound of wet boots echoed through the hall."),
      line([g.owattekara, "、", g.shigotogi, g.no, g.sora, g.ga, "、", g.ureshisouni, g.chikazuitekita, "。"], "When it was over, Sora came up to him in his work clothes, looking happy."),
      line(["「", g.dare, "？」", g.toQuote, g.tomodachi, g.ga, g.kiita, "。"], "“Who’s that?” asked a friend."),
      line(["「", g.shiranai, g.hito, "。」", g.toQuote, g.ren, g.wa, g.kotaeta, "。"], "“Nobody I know,” answered Ren."),
      line([g.sora, g.niwaPerson, "、", g.kikoeteita, "。"], "Sora had heard."),
      line(
        [g.soredemo, g.sora, g.wa, g.waratta, g.mama, "、", g.tanin, g.no, g.youni, g.fukaku, g.atama, g.wo, g.sagete, "、", g.ame, g.no, g.nakaKanji, g.he, g.deteitta, "。"],
        "Even so, Sora went on smiling. He bowed deeply, like a stranger, and walked out into the rain.",
        ["Why 笑ったまま?", "まま means that nothing changes: the smile stayed on his face."]
      ),
      part("Let it ring", 143, line([g.sonoyoru, g.mo, "、", g.itsumo, g.no, g.jikan, g.niTime, g.denwa, g.ga, g.natta2, "。"], "That night too, the phone rang at the usual time.")),
      line(
        [g.ren, g.wa, g.denakatta, "。", g.ayamaru, g.noThing, g.wa, g.ashita, g.deii, "、", g.toQuote, g.omotta, "。"],
        "Ren didn’t pick up. He could apologise tomorrow, he thought.",
        ["Why 出なかった?", "電話に出る is “answer the phone”. The word 電話 is left out, because it is clear."]
      ),
      line([g.yoake, g.mae, g.niTime, "、", g.fune, g.wa, g.shizunda, "。"], "Before dawn, the boat went down."),
      part("The bank book", 202, line([g.ani, g.no, g.hikidashi, g.karaFrom, "、", g.tsuuchou, g.ga, g.detekita, "。"], "In his brother’s drawer there was a bank book.")),
      line([g.juunenkan, "、", g.maishuu, g.sukoshizutsu, g.tameta, g.okane, g.datta, "。"], "It was money saved up little by little, every week for ten years."),
      line([g.hyoushi, g.niwa, "、", g.hetana, g.ji, g.deUsing, "「", g.ren, g.no, g.piano, "」", g.toQuote, g.kaiteatta, "。"], "On the cover, in clumsy handwriting, it said “Ren’s piano”."),
      line([g.rusubandenwa, g.no, g.akai, g.ranpu, g.ga, g.hikatteita, "。", g.dengon, g.ga, g.ikken, "、", g.nokotteiru, "。"], "The red light on the answering machine was shining. There is one message left."),
      line(
        [g.ren, g.wa, "、", g.doushitemo, g.kiku, g.kotogadekinakatta, "。", g.ani, g.no, g.saigo, g.no, g.kotoba, g.wo, g.shiru, g.noThing, g.gaLike, "、", g.kowakatta, "。"],
        "Ren could not bring himself to listen. He was afraid to know his brother’s last words.",
        ["Why どうしても?", "With a “not” verb, どうしても means “no matter how hard he tried”."]
      ),
      part("Hana", 234, line([g.ren, g.wa, g.sono, g.okane, g.deUsing, g.piano, g.wo, g.kaiAnd, "、", g.pianisuto, g.niResult, g.natta, "。"], "With that money Ren bought a piano, and he became a pianist.")),
      line(
        [g.hakushu, g.no, g.nakaKanji, g.demoEven, "、", g.densha, g.no, g.nakaKanji, g.demoEven, "、", g.tooku, g.de, g.naritsuzukeru, g.denwa, g.no, g.oto, g.ga, g.kikoeta, "。"],
        "Even in the middle of applause, even on a train, he could hear a phone, far away, that kept on ringing.",
        ["Why 鳴り続ける?", "続ける after a verb means “go on doing”: the phone never stops."]
      ),
      line([g.yagate, g.hana2, g.toWith, g.kekkonshi, "、", g.otokonoko, g.ga, g.umareta, "。"], "In time he married Hana, and a boy was born."),
      line(
        [g.namae, g.wo, g.kikarete, "、", g.ren, g.wa, "「", g.sora, "」", g.toQuote, g.kotaeteita, "。"],
        "When someone asked the baby’s name, Ren had already answered: “Sora.”",
        ["Why 答えていた?", "ていた can show that something had happened before he had time to think."]
      ),
      part("Little Sora", 272, line([g.aruban, "、", g.shigotosaki, g.karaFrom, g.ieKanji, g.niGoal, g.denwa, g.wo, g.kaketeCall, "、", g.ren, g.wa, g.jibun, g.no, g.kotoba, g.niCause, g.odoroita, "。"], "One evening he called home from work, and was startled by his own words.")),
      line(["「", g.gohan2, "、", g.tabeta, "？", g.kagiLock, "、", g.shimero, g.yo, "。", g.asaKanji, g.niwaBy, g.kaeru, g.karaBecause, "。」"], "“Have you eaten? Lock the door. I’ll be home by morning.”"),
      part("The last night", 298, line([g.musuko, g.wa, "、", g.nanasai, g.no, g.fuyu, g.niTime, g.omoi, g.byouki, g.niResult, g.natta, "。"], "In the winter when he was seven, his son fell seriously ill.")),
      line([g.saigo, g.no, g.yoru, "、", g.musuko, g.ga, g.kiita, "。「", g.mukou, g.dewa, "、", g.boku, "、", g.hitori, "？」"], "On the last night his son asked, “Over there, will I be alone?”"),
      line(
        ["「", g.hitori, g.janaiNot, g.yo, "。", g.otousan, g.no, g.oniisan, g.ga, "、", g.minato, g.de, g.matteitekureru, "。」"],
        "“You won’t be alone. My big brother will be waiting for you at the harbour.”",
        ["Why 待っていてくれる?", "てくれる shows that someone does it for you, out of kindness."]
      ),
      line(["「", g.nagagutsu, g.wo, g.haiteiru, g.karaBecause, "、", g.sugu, g.wakaru, g.yo, "。」"], "“He’ll be wearing boots, so you’ll know him at once.”"),
      part("Play", 348, line([g.nagai, g.nengetsu, g.ga, g.sugi, "、", g.ren, g.wa, g.umi, g.no, g.soba, g.no, g.chiisana, g.ieKanji, g.de, "、", g.hitoride, g.kurashiteita, "。"], "Many years went by, and Ren was living alone in a small house by the sea.")),
      line([g.aruyoru, "、", g.ren, g.wa, g.toutou, "、", g.saiseibotan, g.wo, g.oshita, "。"], "One night, at long last, Ren pressed the play button."),
      line([g.nami, g.no, g.oto, "。", g.sorekara, "、", g.wakai, g.koe, "。"], "The sound of waves. Then a young voice."),
      line(["「", g.ren, "、", g.gohan2, "、", g.tabeta, "？", g.kyou, g.no, g.piano, "、", g.sugoku, g.yokatta, g.yo, "。", g.zuttoTime, "、", g.ushiro2, g.de, g.kiiteta, "。」"], "“Ren, have you eaten? You were so good on the piano today. I was at the back, listening, the whole time.”"),
      line(
        [g.zuttoTime, "。", g.sora, g.wa, g.okurete, g.kita, g.nodehanakatta, "。"],
        "The whole time. Sora had not come late.",
        ["Why のではなかった?", "のではない corrects an idea: “it was not that he came late”."]
      ),
      line([g.kaze2, g.deCause, g.aitaIntr, g.doa, g.wo, "、", g.shime, g.niPurpose, g.itta, g.dake, g.datta, g.noda, "。"], "The wind had blown the door open, and he had only gone to close it."),
      line(["「", g.kagiLock, "、", g.chanto, g.shimero, g.yo, "。", g.asaKanji, g.niwaBy, "、", g.kaeru, g.karaBecause, "。」"], "“Lock the door properly. I’ll be home by morning.”"),
      part("Morning", 400, line(
        [g.ren, g.wa, g.yukkuri, g.tachiagari, "、", g.doa, g.no, g.mae, g.niGoal, g.itta, "。", g.kagiLock, g.wa, "、", g.mou, g.shimatteita, "。"],
        "Ren got up slowly and went to the door. It was already locked.",
        ["Why 閉まっていた?", "閉める is “close it”. 閉まる is “be closed”, and ていた says how things already were."]
      )),
      line(
        [g.gojuunenkan, "、", g.iwareta, g.toorini, g.shimetekita, "。", g.demo, "、", g.koredeha, g.ani, g.ga, g.hairenai, "。"],
        "For fifty years he had locked it, just as he was told. But like this, his brother can’t come in.",
        ["Why とおりに?", "とおりに means “exactly as”: exactly as he was told."]
      ),
      line([g.ren, g.wa, "、", g.umaretehajimete, g.kagiLock, g.wo, g.aketa, g.mama, "、", g.isu, g.niGoal, g.suwatta, "。"], "For the first time in his life, Ren left the door unlocked, and sat down in a chair."),
      line([g.mado, g.no, g.soto, g.ga, g.akaruku, g.naru, g.koro, "、", g.utoutoshiteita, g.ren, g.no, g.mimi, g.niGoal, "、", g.nagagutsu, g.no, g.oto, g.toQuote, "、", g.chiisana, g.ashioto, g.ga, g.kikoetekita, "。"], "As it grew light outside the window, half asleep, Ren heard the sound of boots, and of small footsteps."),
    ],
    questions: [
      ask("What did Sora do every night before his boat left?", ["He made dinner", "He called Ren", "He went to a concert", "He wrote a letter"], 1, "The story says 必ず港の公衆電話から電話をかけてきた."),
      ask("What did Ren say when his friend asked who Sora was?", ["My brother", "A fisherman", "Nobody I know", "My teacher"], 2, "Ren answers 知らない人, and Sora hears it."),
      ask("What was the money in the bank book for?", ["A new boat", "Ren’s piano", "School", "A house by the sea"], 1, "On the cover it says レンのピアノ."),
      ask("Why had the door opened during the concert?", ["Sora came late", "The wind blew it open", "A friend went out", "It was broken"], 1, "The story says 風で開いたドアを、閉めに行っただけだった."),
      ask("Why does Ren leave the door unlocked at the end?", ["He has lost the key", "So that his brother can come in", "The lock is broken", "He is going out"], 1, "He thinks これでは兄が入れない."),
    ],
  },
  {
    id: "story_yukis_lullaby",
    level: "N3",
    title: [g.yukiTitle, g.no, g.komoriuta],
    titleEnglish: "Yuki’s Lullaby",
    description: "One lullaby, one music box, and a boy who is always the last one awake.",
    checkedBy: null,
    song: { file: "yukis-lullaby", seconds: 462 },
    note: "A very sad story, with hunger, deaths in the family and a knife attack.",
    lines: [
      part("Home", 0, line([g.yuki, g.no, g.ieKanji, g.niwa, "、", g.furui, g.orugooru, g.ga, g.atta, "。", g.haha, g.ga, g.neji, g.wo, g.makuto, "、", g.itsumo, g.onaji, g.komoriuta, g.ga, g.nagareta, "。"], "In Yuki’s home there was an old music box. When his mother wound it up, it always played the same lullaby.")),
      line(
        [g.yoru, "、", g.akari, g.wo, g.keshita, g.heyaKanji, g.de, "、", g.kazoku, g.wa, g.chiisana, g.koe, g.deState, g.utau, "。", g.utatteiru, g.hito, g.wa, "、", g.mada, g.okiteiru, g.hito, g.da, "。"],
        "At night, with the lights out, the family sings in small voices. Whoever is singing is still awake.",
        ["Why 起きている?", "起きる is “wake up”. 起きている is how things are after that: “be awake”."]
      ),
      line([g.yonsai, g.no, g.otouto, g.no, g.riku, g.ga, g.ichiban, g.sakini, g.nete, "、", g.tsuginiNext, g.rokusai, g.no, g.imouto, g.no, g.nana, g.ga, g.neru, "。"], "His four-year-old brother, Riku, falls asleep first, and then his six-year-old sister, Nana."),
      line([g.jussai, g.no, g.yuki, g.wa, "、", g.itsumo, g.saigo, g.made, g.okiteita, "。"], "Yuki, who was ten, always stayed awake until the very end."),
      part("The telephone", 46, line(
        [g.aru, g.ame, g.no, g.hi, "、", g.denwa, g.ga, g.natta2, "。", g.shigotochuu, g.no, g.chichi, g.ga, "、", g.kuruma, g.no, g.jiko, g.deCause, g.nakunatta, g.noda, "。"],
        "One rainy day, the telephone rang. His father had died in a car accident at work.",
        ["Why のだ?", "のだ explains what came just before: this is what the call was about."]
      )),
      line([g.haha, g.wa, g.kokoro, g.no, g.byouki, g.niResult, g.nari, "、", g.okiagarenakunatta, "。"], "His mother fell into a depression, and could no longer get up."),
      line([g.yonkagetsugo, g.no, g.asaKanji, "、", g.haha, g.wa, g.inakunari, "、", g.tatanda, g.futon, g.no, g.ue, g.niPlace, "、", g.orugooru, g.dake, g.ga, g.nokotteita, "。"], "One morning four months later she was gone, and only the music box was left, on the folded bedding."),
      part("The street", 64, line(
        [g.yachin, g.ga, g.haraezu, "、", g.sannin, g.wa, g.heyaKanji, g.woLeave, g.detaLeft, "。"],
        "They couldn’t pay the rent, and the three of them left the room.",
        ["Why 払えず?", "ず is the written form of なくて: “could not pay, and so…”."]
      )),
      line(
        [g.yuki, g.wa, g.akikan, g.ya, g.gomi, g.wo, g.atsumete, g.uri, "、", g.soredemo, g.tarinai, g.hi, g.wa, "、", g.eki, g.no, g.mae, g.de, "、", g.shiranai, g.hito, g.niPerson, g.atama, g.wo, g.sageta, "。"],
        "Yuki collected tin cans and rubbish and sold them, and on the days when that wasn’t enough, he bowed his head to strangers in front of the station.",
        ["Why 頭を下げた?", "頭を下げる is “bow”, and also “beg, ask humbly”. Here it is both."]
      ),
      line([g.ichinichi, g.hataraite, "、", g.onigiri, g.ga, g.ikko, "。", g.sore, g.wo, g.mittsuKanji, g.niResult, g.waketa, "。"], "A whole day’s work came to one rice ball. He divided it into three."),
      line([g.yoru, g.wa, g.hashi, g.no, g.under, g.de, "、", g.sannin, g.deGroup, g.kuttsuite, g.neta, "。"], "At night the three of them slept huddled together under a bridge."),
      line(["「", g.okiteru, "？」", g.toQuote, g.yuki, g.ga, g.kikutoHe, "、", g.futari, g.wa, g.uta, g.deUsing, g.kotaeta, "。"], "“Are you awake?” Yuki would ask, and the two of them would answer with the song."),
      part("Winter", 112, line([g.fuyu, g.niResult, g.naruto, "、", g.riku, g.ga, g.yasete, "、", g.shizuka, g.niResult, g.natta, "。"], "When winter came, Riku grew thin, and quiet.")),
      line([g.aruyoru, "、", g.uta, g.deUsing, g.kotaeta, g.noThing, g.wa, "、", g.nana, g.dake, g.datta, "。"], "One night, only Nana answered with the song."),
      line(
        ["「", g.riku, g.wa, "、", g.nechattaGone, g.yo, "。」", g.toQuote, g.nana, g.ga, g.ittaSay, "。", g.bothOfThem, "、", g.wakatteita, "。"],
        "“Riku’s gone to sleep,” said Nana. They both knew.",
        ["Why 寝ちゃった?", "ちゃった is short for てしまった: it has happened, and it can’t be undone."]
      ),
      line([g.sanshuukango, "、", g.yuki, g.wa, g.atatakai2, g.onigiri, g.wo, g.motte, g.hashitte, g.kaetta, "。", g.kyou, g.wa, "、", g.marugoto, g.ikko, g.da, "。"], "Three weeks later, Yuki ran back with a warm rice ball. Today it is a whole one."),
      line(["「", g.nana, "、", g.okiteru, "？」"], "“Nana, are you awake?”"),
      line(
        [g.henji, g.wa, g.nakatta, "。", g.yuki, g.wa, g.asaKanji, g.made, "、", g.sanninbun, g.no, g.uta, g.wo, g.hitoride, g.utatta, "。"],
        "There was no answer. Until morning, Yuki sang the song for all three of them, alone.",
        ["Why 三人分?", "分 after a number of people means “enough for”: three people’s share."]
      ),
      part("By the fire", 157, line([g.jidouhanbaiki, g.no, g.ura, g.de, g.neteita, g.yuki, g.wo, "、", g.kinjo, g.no, g.roufuufu, g.ga, g.mitsuketa, "。"], "An old couple from the neighbourhood found Yuki asleep behind a vending machine.")),
      line(
        [g.obaasan, g.wa, "、", g.namae, g.mo, g.kikazuni, "、", g.tada, g.hitotsu, g.dake, g.kiita, "。「", g.gohan2, "、", g.tabeta, g.kai2, "。」"],
        "Without even asking his name, the old woman asked just one thing. “Have you eaten?”",
        ["Why かい?", "かい is a soft か. Older people often use it when they speak kindly."]
      ),
      line([g.yuki, g.wa, g.sanbaiBowls, g.tabete2, "、", g.yonhaime, g.wo, g.kossori, g.poketto, g.niGoal, g.ireta, "。"], "Yuki ate three bowls of rice, and secretly put the fourth in his pocket."),
      line(
        [g.tsuginohi, "、", g.poketto, g.no, g.nakaKanji, g.niwa, "、", g.kireina, g.nuno, g.ga, g.nuitsuketeatta, "。", g.obaasan, g.wa, "、", g.nanimo, g.iwanakatta, "。"],
        "The next day, a clean cloth had been sewn into his pocket. The old woman said nothing.",
        ["Why 縫いつけてあった?", "てある shows the result of something done on purpose. We see the cloth, and guess who sewed it."]
      ),
      line([g.fuyu, g.no, g.yoru, "、", g.yuki, g.ga, g.ano, g.uta, g.wo, g.kuchizusamuto, "、", g.ojiisan, g.ga, g.gitaa, g.deUsing, "、", g.obaasan, g.ga, g.kurarinetto, g.deUsing, g.awasetekureta, "。"], "On winter nights, when Yuki hummed that song, the old man would join in on the guitar, and the old woman on the clarinet."),
      part("Two goodbyes", 199, line([g.shiawase, g.wa, "、", g.nagaku, g.wa, g.tsuzukanakatta, "。", g.yuki, g.ga, g.juugosai, g.no, g.toshi, "、", g.futari, g.wa, g.toshiwototte, "、", g.tsuzuketeRow, g.nakunatta, "。"], "The happiness did not last long. In the year Yuki was fifteen, the two of them died of old age, one soon after the other.")),
      line(["「", g.gohan2, "、", g.tabeta, g.kai2, "。」", g.sore, g.ga, "、", g.obaasan, g.no, g.saigo, g.no, g.kotoba, g.datta, "。"], "“Have you eaten?” Those were the old woman’s last words."),
      part("Work", 206, line([g.yuki, g.wa, g.hitoride, g.hataraki, "、", g.nijuuissai, g.no, g.toki, "、", g.gakkou2, g.no, g.kyuushoku, g.wo, g.tsukuru, g.shigoto, g.wo, g.mitsuketa, "。"], "Yuki worked on his own, and at twenty-one he found a job cooking school lunches.")),
      part("Kaho", 214, line([g.haitatsugakari, g.no, g.kaho, g.wa, "、", g.suguni, g.kigatsuita, "。", g.kono, g.atarashii, g.ryourinin, g.wa, "、", g.mainichiKanji, g.kanarazu, g.futatsu, g.ooku, g.tsukuru, "。"], "Kaho, who made the deliveries, noticed right away. Every single day, this new cook makes two too many.")),
      line([g.yuugata, "、", g.yuki, g.wa, g.sono, g.futatsu, g.wo, "、", g.ano, g.hashi, g.no, g.under, g.niGoal, g.oiteita, "。"], "In the evening, Yuki would leave those two under that bridge."),
      line(["「", g.dare, g.no, g.bun, "？」", g.toQuote, g.kaho, g.ga, g.kiita, "。", g.yuki, g.wa, "、", g.hajimete, g.zenbu, g.hanashita, "。"], "“Who are they for?” asked Kaho. For the first time, Yuki told someone everything."),
      line(
        [g.shizukadatta, g.heyaKanji, g.no, g.isu, g.wa, g.futatsu, g.niResult, g.nari, "、", g.yuki, g.wa, "、", g.jibun, g.ga, g.uta, g.wo, g.kuchizusandeiru, g.kotoFact, g.niMatch, g.kizuita, "。"],
        "The quiet room now had two chairs, and Yuki noticed that he was humming the song.",
        ["Why こと?", "こと turns a whole sentence into a thing you can notice: “the fact that he was humming”."]
      ),
      part("The ward", 260, line([g.tokoroga, g.aruhi, "、", g.yuki, g.wa, g.shigotochuu, g.niTime, g.taoreta, "。"], "But one day, Yuki collapsed at work.")),
      line(
        [g.byouin, g.de, "、", g.isha, g.wa, g.ittaSay, "。「", g.gan, g.desu, "。", g.atoMore, g.sankagetsu, g.hodoAbout, g.desu, "。」"],
        "At the hospital, the doctor said, “It is cancer. You have about three months.”",
        ["Why ほど?", "After an amount, ほど means “about”."]
      ),
      line(
        ["「", g.gomen, "。」", g.toQuote, g.yuki, g.wa, g.ittaSay, "。「", g.zuttoTime, "、", g.nokoru, g.hou, g.datta, g.karaBecause, "。", g.sakini, g.iku, g.hou, g.no, g.kimochi, g.ga, "、", g.wakaranai2, g.nda, "。」"],
        "“I’m sorry,” said Yuki. “I’ve always been the one who stays. I don’t know what it is like to be the one who goes first.”",
        ["Why ほう?", "ほう picks one side of two: the one who stays, and the one who goes."]
      ),
      line(["「", g.jaa, "、", g.mada, g.ikanaide, "。」", g.toQuote, g.kaho, g.wa, g.ittaSay, "。「", g.yaru, g.kotoThings, g.ga, "、", g.takusan, g.aru, g.nda, g.karaBecause, "。」"], "“Then don’t go yet,” said Kaho. “There’s so much we have to do.”"),
      part("Two months", 291, line([g.futari, g.wa, g.keeki, g.wo, g.marugoto, g.tabe, "、", g.ame, g.no, g.umi, g.wo, g.mite, "、", g.hiru, g.made, g.neta, "。", g.soushite, "、", g.nikagetsu, g.ga, g.sugita, "。"], "They ate a whole cake, looked at the sea in the rain, and slept until noon. And so two months went by.")),
      line([g.kaho, g.wa, g.sanjukken, g.no, g.mise, g.woPath, g.mawatte, "、", g.ano, g.uta, g.no, g.orugooru, g.wo, g.mitsuketa, "。"], "Kaho went round thirty shops, and found a music box with that song."),
      part("The thirtieth floor", 328, line([g.doyoubi, "、", g.futari, g.wa, g.takai, g.biru, g.no, g.sanjukkai, g.niPlace, g.ita, "。", g.kaho, g.wa, "、", g.purezento, g.no, g.orugooru, g.wo, g.yuki, g.no, g.poketto, g.niGoal, g.ireta, "。"], "On Saturday they were on the thirtieth floor of a tall building. Kaho put the music box, her present, into Yuki’s pocket.")),
      line([g.sono, g.toki, "、", g.naifu, g.wo, g.motta, g.otoko, g.ga, g.arawareta, "。"], "At that moment, a man with a knife appeared."),
      line([g.isshun, g.no, g.kotoThings, g.datta, "。", g.kaho, g.wa, g.mune, g.niGoal, g.te, g.wo, g.atete, "、", g.shizukani, g.taoreta, "。"], "It took only an instant. Kaho put a hand to her chest, and quietly fell."),
      line([g.otoko, g.no, g.mae, g.niwa, "、", g.chiisana, g.ane, g.toQuote, g.otouto, g.ga, g.tatteita2, "。"], "In front of the man stood a little girl and her younger brother."),
      line(
        ["「", g.kono, g.futari, g.dake, g.wa, "。」", g.yuki, g.wa, g.nokotta, g.chikara, g.wo, g.zenbu, g.dashiteUse, g.hashitta, "。"],
        "“Not these two.” Yuki ran with all the strength he had left.",
        ["Why だけは?", "だけは means “these at least, whatever happens”."]
      ),
      line([g.otoko, g.toQuote, g.yuki, g.wa, "、", g.mado, g.no, g.mukou, g.he, g.kietaVanish, "。"], "The man and Yuki vanished beyond the window."),
      part("Snow", 351, line(
        [g.yuki2, g.ga, g.furihajimeteita, "。", g.poketto, g.no, g.nakaKanji, g.de, "、", g.orugooru, g.ga, g.naridashita, "。"],
        "It had begun to snow. Inside his pocket, the music box began to play.",
        ["Why 鳴り出した?", "出す after a verb means “begin to”, all of a sudden."]
      )),
      part("Everyone", 379, line([g.kigatsukuto, "、", g.gohan2, g.no, g.ii, g.nioi, g.ga, g.shitaSmell, "。", g.akari, g.no, g.tsuita2, g.heyaKanji, g.karaFrom, "、", g.ano, g.uta, g.ga, g.kikoeru, "。"], "The next thing he knew, there was a good smell of rice. From a room with the lights on, he can hear that song.")),
      line(["「", g.gohan2, "、", g.tabeta, g.kai2, "。」", g.toQuote, g.obaasan, g.ga, g.waratta, "。", g.chichi, g.mo, "、", g.ojiisan, g.mo, "、", g.kaho, g.mo, g.ita, "。"], "“Have you eaten?” smiled the old woman. His father was there, and the old man, and Kaho."),
      line(
        [g.poketto, g.niwa, "、", g.atatakai2, g.onigiri, g.ga, g.futatsu, g.haitteita, "。", g.yuki, g.wa, g.nana, g.toQuote, g.riku, g.niPerson, "、", g.marugoto, g.ikkozutsu, g.watashita, "。"],
        "In his pocket there were two warm rice balls. Yuki gave Nana and Riku a whole one each.",
        ["Why ずつ?", "ずつ after a number means “each”: one each."]
      ),
      line([g.doa, g.no, g.soto, g.niPlace, "、", g.haha, g.ga, g.tatteita2, "。「", g.okaasan, "、", g.aiteru, g.yo, "。」"], "Outside the door stood his mother. “Mum, it’s open.”"),
      line(
        [g.minna, g.ga, g.utatteiru, "。", g.mouNoMore, "、", g.saigo, g.made, g.okiteinakutemoii, "。"],
        "Everyone is singing. He doesn’t have to stay awake until the end any more.",
        ["Why なくてもいい?", "なくてもいい means “don’t have to”."]
      ),
      line([g.yuki, g.wa, g.hajimete, "、", g.ichiban, g.sakini, g.nemutta, "。"], "For the first time, Yuki was the first to fall asleep."),
      part("The box winds down", 421, line([g.sonoyoru, "、", g.tasukatta, g.onnanoko, g.wa, "、", g.yuki2, g.no, g.nakaKanji, g.de, g.kiita, g.uta, g.wo, "、", g.otouto, g.toWith, g.isshoniKanji, g.kuchizusanda, "。"], "That night, the girl who had been saved hummed the song she had heard in the snow, together with her little brother.")),
      line([g.tochuude, "、", g.otouto, g.no, g.koe, g.ga, g.tomatta, "。", g.onnanoko, g.wa, g.isoide, g.kao, g.wo, g.chikazuketa, "。"], "Halfway through, her brother’s voice stopped. She quickly bent down close to him."),
      line([g.otouto, g.wa, "、", g.tada, g.nemutteiru, g.dake, g.datta, "。"], "He was only sleeping."),
    ],
    questions: [
      ask("In Yuki’s family, what does it mean when someone is singing?", ["They are hungry", "They are still awake", "They are sad", "They are going out"], 1, "The story says 歌っている人は、まだ起きている人だ."),
      ask("What was the first thing the old woman asked Yuki?", ["His name", "Where his mother was", "If he had eaten", "If he could sing"], 2, "She asks ご飯、食べたかい, without even asking his name."),
      ask("Yuki makes two lunches too many every day. Who are they for?", ["The old couple", "His sister and brother", "Kaho", "The man with the knife"], 1, "He leaves them あの橋の下に, where the three of them used to sleep."),
      ask("What did Kaho find after thirty shops?", ["A clarinet", "A music box with that song", "A whole cake", "A warm coat"], 1, "The story says あの歌のオルゴールを見つけた."),
      ask("Why does the girl bend down to her brother at the end?", ["He is crying", "He has stopped singing", "He is cold", "He is hungry"], 1, "His voice stopped, but ただ眠っているだけだった, he was only sleeping."),
    ],
  },
];
