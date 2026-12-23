import { g } from "./glossary";
import type { Story } from "./model";
import { ask, line } from "./write";

// Written by Claude. N5 is polite and spaced out, N4 is casual, N3 is plain written Japanese with longer sentences.
// None of them has been checked by a fluent speaker yet.

export const moreStories: Story[] = [
  // ─── N5 ────────────────────────────────────────────────────────────
  {
    id: "story_borrowed_umbrella",
    level: "N5",
    title: [g.ame, g.to, " ", g.kasa],
    titleEnglish: "Rain and an Umbrella",
    description: "A sudden shower, and a kind stranger with a shop.",
    checkedBy: null,
    lines: [
      line([g.kesa, g.wa, " ", g.ii, " ", g.tenki, g.deshita, "。"], "It was nice weather this morning."),
      line(
        [g.demo, "、", g.gogo, g.karaFrom, " ", g.ame, g.ga, " ", g.furimashita, "。"],
        "But in the afternoon it started to rain.",
        ["Why 降りました?", "Rain does not “rain” in Japanese, it falls: 雨が 降る."]
      ),
      line(
        [g.watashi, g.wa, " ", g.kasa, g.ga, " ", g.arimasen, g.deshita, "。"],
        "I had no umbrella.",
        ["Why ありませんでした?", "It is the past of ありません. Put でした after it and “there is none” becomes “there was none”."]
      ),
      line(
        [g.eki, g.no, " ", g.mae, g.de, " ", g.gojuppun, " ", g.machimashita, "。"],
        "I waited for ten minutes in front of the station.",
        ["Why で, not に?", "で marks the place where you do something. に would only say where something is."]
      ),
      line(["「", g.kono, " ", g.kasa, "、", g.douzo, "。」"], "“Here, take this umbrella.”"),
      line(
        [g.onnanohito, g.ga, " ", g.kasa, g.wo, " ", g.kashitekuremashita, "。"],
        "A woman lent me her umbrella.",
        ["Why くれました?", "It shows that the woman did this for the writer, and that the writer is grateful."]
      ),
      line(["「", g.watashi, g.no, " ", g.mise, g.wa, " ", g.sugu, " ", g.soko, g.desu, "。」"], "“My shop is just over there.”"),
      line([g.sore, g.wa, " ", g.hanaya, g.deshita, "。"], "It was a flower shop."),
      line([g.ashita, "、", g.kasa, g.wo, " ", g.kaeshimasu, "。", g.sorekara, "、", g.hana, g.wo, " ", g.kaimasu, "。"], "Tomorrow I will return the umbrella. Then I will buy some flowers."),
    ],
    questions: [
      ask("When did it rain?", ["In the morning", "In the afternoon", "At night", "The day before"], 1, "Line 2 says 午後から 雨が 降りました."),
      ask("Who had an umbrella to lend?", ["A friend", "A taxi driver", "A woman with a shop nearby", "The writer’s mother"], 2, "Line 6 says 女の人が 傘を 貸してくれました."),
      ask("What will the writer do tomorrow?", ["Buy a new umbrella", "Return the umbrella", "Stay at home", "Work in the shop"], 1, "Line 9 says 傘を 返します."),
    ],
  },
  {
    id: "story_no_chopsticks",
    level: "N5",
    title: [g.konbini, g.no, " ", g.hirugohan],
    titleEnglish: "Lunch from the Convenience Store",
    description: "A quick lunch, and one small “no, thanks” too many.",
    checkedBy: null,
    lines: [
      line(
        [g.hirugohan, g.wo, " ", g.kaiBuy, g.niPurpose, "、", g.konbini, g.niGoal, " ", g.ikimashita, "。"],
        "I went to a convenience store to buy lunch.",
        ["Why 買いに?", "Take off ます, add に and a verb of going: go somewhere to do something."]
      ),
      line([g.obentou, g.to, " ", g.ocha, g.wo, " ", g.torimashita, "。"], "I picked up a boxed lunch and some tea."),
      line(["「", g.irasshaimase, "。", g.fukuroKana, g.wa, " ", g.irimasu, g.ka, "。」"], "“Welcome. Do you need a bag?”"),
      line(
        ["「", g.iie, "、", g.daijoubu, g.desu, "。」"],
        "“No, I’m fine, thanks.”",
        ["“It’s all right”?", "In a shop, だいじょうぶです is a soft way to say “no, thank you”."]
      ),
      line(["「", g.ohashi, g.wa, " ", g.irimasu, g.ka, "。」"], "“Do you need chopsticks?”"),
      line(["「", g.a, "、", g.daijoubu, g.desu, "。」"], "“Oh, I’m fine, thanks.”"),
      line(["「", g.roppyakuhachijuuen, g.desu, "。」"], "“That’s 680 yen.”"),
      line([g.senen, g.wo, " ", g.dashite, "、", g.sanbyakunijuuen, " ", g.moraimashita, "。"], "I handed over 1,000 yen and got 320 yen back."),
      line([g.kouen, g.de, " ", g.obentou, g.wo, " ", g.akemashita, "。"], "I opened my lunch in the park."),
      line(
        [g.demo, "、", g.ohashi, g.ga, " ", g.arimasen, "。", g.zenzen, " ", g.daijoubu, g.janaiPolite, "。"],
        "But there are no chopsticks. That is not fine at all.",
        ["Why ぜんぜん?", "With a “not” word after it, ぜんぜん means “not at all”."]
      ),
    ],
    questions: [
      ask("What did the writer buy?", ["Bread and coffee", "A boxed lunch and tea", "Rice balls and milk", "Only tea"], 1, "Line 2 says おべんとうと おちゃ."),
      ask("What does だいじょうぶです mean in this story?", ["Yes, please", "No, thank you", "I am sorry", "It is delicious"], 1, "In lines 4 and 6 the writer turns down the bag and the chopsticks."),
      ask("What was the problem in the park?", ["It rained", "The lunch was cold", "There were no chopsticks", "There was no seat"], 2, "Line 10 says おはしが ありません."),
    ],
  },
  {
    id: "story_park_photo",
    level: "N5",
    title: [g.kouen, g.no, " ", g.shashin],
    titleEnglish: "The Photo in the Park",
    description: "A picture for a stranger, and someone hungry in the background.",
    checkedBy: null,
    lines: [
      line([g.nichiyoubi, "、", g.tomodachi, g.toWith, " ", g.kouen, g.niGoal, " ", g.ikimashita, "。"], "On Sunday, I went to the park with a friend."),
      line(
        [g.kouen, g.niwa, " ", g.hito, g.ga, " ", g.takusan, " ", g.imashita, "。"],
        "There were a lot of people in the park.",
        ["Why いました, not ありました?", "People and animals take いる. Things and plants take ある."]
      ),
      line([g.sakura, g.no, " ", g.ki, g.no, " ", g.under, g.de, " ", g.okashi, g.wo, " ", g.tabemashita, "。"], "We ate some snacks under a cherry tree."),
      line(["「", g.sumimasen, "、", g.shashin, g.wo, " ", g.tottekudasai, "。」"], "“Excuse me, please take a photo.”"),
      line([g.otokonohito, g.ga, " ", g.watashi, g.niPerson, " ", g.kamera, g.wo, " ", g.watashimashita, "。"], "A man handed me his camera."),
      line(
        ["「", g.hai, "、", g.chiizu, "。」"],
        "“Say cheese!”",
        ["Cheese in Japan too?", "Yes. はい、チーズ is what people say just before the photo."]
      ),
      line([g.otokonohito, g.to, " ", g.watashi, g.wa, " ", g.shashin, g.wo, " ", g.mimashita, "。"], "The man and I looked at the photo."),
      line(["「", g.are, "、", g.tori, g.desu, g.ne, "。」"], "“Huh, there’s a bird.”"),
      line(
        [g.otokonohito, g.no, " ", g.ushiro, g.de, "、", g.ookii, " ", g.tori, g.ga, " ", g.watashi, g.no, " ", g.okashi, g.wo, " ", g.tabeteimashita, "。"],
        "Behind the man, a big bird was eating my snacks.",
        ["What is 食べていました?", "ています is something going on now. ていました puts it in the past: “was eating”."]
      ),
    ],
    questions: [
      ask("Who did the writer go to the park with?", ["A friend", "Their mother", "A man with a camera", "Nobody"], 0, "Line 1 says 友だちと こうえんに 行きました."),
      ask("What did the man ask for?", ["Some snacks", "The way to the station", "A photo", "A seat"], 2, "Line 4 says しゃしんを とってください."),
      ask("What was in the photo behind the man?", ["A cat", "A bird eating the snacks", "The writer’s friend", "A bus"], 1, "Line 9 says 鳥が わたしの おかしを 食べていました."),
    ],
  },
  {
    id: "story_cat_name",
    level: "N5",
    title: [g.neko, g.no, " ", g.namae],
    titleEnglish: "A Name for the Cat",
    description: "A new kitten, and three names to try.",
    checkedBy: null,
    lines: [
      line([g.tomodachi, g.no, " ", g.ieKanji, g.niPlace, "、", g.chiisai, " ", g.neko, g.ga, " ", g.imasu, "。"], "There is a small cat at my friend’s home."),
      line(
        [g.namae, g.wa, " ", g.mada, " ", g.arimasen, "。"],
        "It has no name yet.",
        ["Why まだ?", "With a “not” verb, まだ means “not yet”."]
      ),
      line(["「", g.donna, " ", g.namae, g.ga, " ", g.ii, g.desu, g.ka, "。」"], "“What kind of name would be good?”"),
      line(
        ["「", g.shiroi, g.desu, g.karaBecause, "、", g.snow, g.wa, " ", g.dou, g.desu, g.ka, "。」"],
        "“It’s white, so how about Yuki, Snow?”",
        ["Where does から go?", "After the reason. “It is white, so…”."]
      ),
      line([g.neko, g.wa, " ", g.neteimashita, "。"], "The cat was asleep."),
      line(["「", g.jaa, "、", g.tama, g.wa, " ", g.dou, g.desu, g.ka, "。」"], "“Then how about Tama?”"),
      line([g.neko, g.wa, " ", g.mada, " ", g.neteimashita, "。"], "The cat was still asleep."),
      line(["「", g.mochi, g.wa, " ", g.dou, g.desu, g.ka, "。」"], "“How about Mochi, Rice Cake?”"),
      line([g.neko, g.wa, " ", g.okimashita, "。", g.soshite, "、「", g.nyaa, "」", g.toQuote, " ", g.iimashita, "。"], "The cat woke up. Then it said “meow”."),
      line(
        ["「", g.mochi, g.ga, " ", g.suki, g.desu, g.ne, "。」"],
        "“It likes Mochi, doesn’t it?”",
        ["Why が, not を?", "すき describes the thing you like, so that thing takes が."]
      ),
      line([g.sono, " ", g.hi, g.karaSince, "、", g.neko, g.no, " ", g.namae, g.wa, " ", g.mochi, g.desu, "。"], "Since that day, the cat’s name has been Mochi."),
    ],
    questions: [
      ask("Why did the writer suggest ゆき?", ["It was winter", "The cat is white", "The cat is cold", "It is the friend’s name"], 1, "Line 4 says 白いですから, because it is white."),
      ask("What did the cat do at the name タマ?", ["It ran away", "It ate", "It went on sleeping", "It said “meow”"], 2, "Line 7 says ねこは まだ 寝ていました."),
      ask("What is the cat’s name now?", ["Yuki", "Tama", "Mochi", "It has none"], 2, "Line 11 says ねこの 名前は もちです."),
    ],
  },
  // ─── N4 ────────────────────────────────────────────────────────────
  {
    id: "story_too_short",
    level: "N4",
    title: [g.mijikai, g.hair],
    titleEnglish: "A Little Too Short",
    description: "A nap at the hairdresser’s, and what a sister thinks.",
    checkedBy: null,
    lines: [
      line(
        [g.hair, g.ga, g.nagakunattekita, g.karaBecause, "、", g.biyouin, g.niGoal, g.ikukotonishita, "。"],
        "My hair has been getting long, so I decided to go to the hairdresser’s.",
        ["What is ことにした?", "“Decided to.” You made up your own mind."]
      ),
      line(["「", g.kyou, g.wa, "、", g.doushimasuka, "？」"], "“What are we doing today?”"),
      line(
        ["「", g.sukoshidake, g.kittekudasai, "」", g.toQuote, g.ittatsumori, g.datta, "。"],
        "I believe I said, “Just cut a little, please.”",
        ["What is つもり here?", "After a past verb, it is what you believe you did. It may not be how it came across."]
      ),
      line([g.demo, "、", g.tochuude, g.nechatta, "。"], "But I fell asleep partway through."),
      line([g.megasametara, "、", g.hair, g.ga, g.sugoku, g.mijikakunatteta, "。"], "When I woke up, my hair was really short."),
      line(
        ["「", g.kirisugi, g.janaiQ, "？」", g.tte, g.iisouninatta, "。"],
        "I almost said, “Isn’t that too short?”",
        ["What is そうになった?", "It nearly happened, but it didn’t."]
      ),
      line(
        [g.ieKanji, g.niGoal, g.kaeruto, "、", g.imouto, g.ga, g.jitto, g.miteru, "。"],
        "When I get home, my little sister stares at me.",
        ["Why 見てる now?", "The story is in the past, but this moment is told as if we were there. English does it too."]
      ),
      line(["「", g.maeyori, g.zutto, g.niatteru, g.yo, "。」"], "“It suits you much better than before.”"),
      line(["「", g.honto, "？", g.jaa, "、", g.korekaramo, g.mijikakushiyou, g.kana, "。」"], "“Really? Then maybe I’ll keep it short.”"),
    ],
    questions: [
      ask("What did the writer mean to ask for?", ["A lot off", "Just a little off", "A new colour", "Only a wash"], 1, "Line 3 says 少しだけ切ってください."),
      ask("Why did nobody stop the hairdresser?", ["The writer was on the phone", "The writer fell asleep", "The writer was shy", "The writer liked it"], 1, "Line 4 says 途中で寝ちゃった."),
      ask("What does the sister think?", ["It is too short", "It looks odd", "It looks better than before", "She says nothing"], 2, "Line 8 says 前よりずっと似合ってるよ."),
    ],
  },
  {
    id: "story_secret_plan",
    level: "N4",
    title: [g.mika, g.no, g.himitsu],
    titleEnglish: "Something Is Going On",
    description: "Friends who go quiet when you walk in.",
    checkedBy: null,
    lines: [
      line([g.saikin, "、", g.mika, g.no, g.yousu, g.ga, g.okashii, "。"], "Mika has been acting odd lately."),
      line([g.watashiKanji, g.ga, g.heyaKanji, g.niGoal, g.hairuto, "、", g.kyuuni, g.hanashi, g.wo, g.yameru, "。"], "When I come into the room, she suddenly stops talking."),
      line(
        ["「", g.nan, g.no, g.hanashi, "？」", g.tte, g.kiitemo, "、「", g.nandemonai, "」", g.tte, g.iudake, "。"],
        "Even if I ask, “What were you talking about?”, she only says, “Nothing.”",
        ["What is ても?", "“Even if.” Asking does not change the answer."]
      ),
      line([g.watashiKanji, "、", g.nanika, g.warui, g.thingDone, g.shita, g.kana, "。"], "I wonder if I did something wrong."),
      line(
        [g.kinyoubi, g.no, g.yoru, "、", g.ken, g.niBy, "「", g.suguni, g.kite, "」", g.tte, g.yobareta, "。"],
        "On Friday night, Ken called me over: “Come right away.”",
        ["What is 呼ばれた?", "“Was called.” The person who did it takes に."]
      ),
      line([g.doa, g.wo, g.aketara, "、", g.heyaKanji, g.wa, g.makkura, g.datta, "。"], "When I opened the door, the room was pitch dark."),
      line(["「", g.tanjoubi, "、", g.omedetou, "！」"], "“Happy birthday!”"),
      line([g.minna, g.ga, g.keeki, g.wo, g.motte, g.tatteta, "。"], "Everyone was standing there with a cake."),
      line(
        ["「", g.barenaiyouni, g.suruno, "、", g.taihendattandakara, "。」"],
        "“It was hard work keeping it from you, you know.”",
        ["What is ないように?", "“So that it doesn’t…”. It names what you want to avoid."]
      ),
      line([g.jibun, g.no, g.tanjoubi, "、", g.sukkari, g.wasureteta, "。"], "I had completely forgotten my own birthday."),
    ],
    questions: [
      ask("What did Mika do when the writer came in?", ["Laughed", "Stopped talking", "Left the room", "Offered cake"], 1, "Line 2 says 急に話をやめる."),
      ask("What was the secret?", ["A trip", "A new job", "A birthday party", "A present for Ken"], 2, "Line 7 says 誕生日、おめでとう."),
      ask("Why was the writer so surprised?", ["It was the wrong day", "The writer had forgotten the birthday", "Ken was not there", "The cake was huge"], 1, "Line 10 says すっかり忘れてた."),
    ],
  },
  {
    id: "story_piano_next_door",
    level: "N4",
    title: [g.tonari, g.no, g.piano],
    titleEnglish: "The Piano Next Door",
    description: "The same mistake every night, until one night there is no sound.",
    checkedBy: null,
    lines: [
      line([g.maiban, "、", g.hachiji, g.ninaruto, "、", g.tonari, g.karaFrom, g.piano, g.ga, g.kikoetekuru, "。"], "Every evening at eight, I hear a piano from next door."),
      line([g.itsumo, "、", g.onaji, g.spot, g.de, g.machigaeru, "。"], "It always goes wrong at the same spot."),
      line(
        [g.saishowa, g.urusai, g.toQuote, g.omotteta, g.kedo, "、", g.dandan, g.kininattekita, "。"],
        "At first I thought it was noisy, but little by little I got curious.",
        ["What is てきた?", "A change that grew little by little up to that point."]
      ),
      line(
        ["「", g.kyou, g.koso, "、", g.ganbare, "。」"],
        "“Today’s the day. You can do it!”",
        ["What is こそ?", "It puts weight on the word before it: today, if ever."]
      ),
      line([g.aruhi, "、", g.piano, g.ga, g.kikoenakatta, "。"], "One day, there was no piano."),
      line([g.tsuginohi, g.mo, "、", g.sonotsugi, g.no, g.hi, g.mo, "、", g.shizukadatta, "。"], "The next day was quiet, and the day after that."),
      line([g.shinpaininatte, "、", g.tonari, g.no, g.doa, g.wo, g.nokkushitemita, "。"], "I got worried, so I tried knocking on the door."),
      line([g.chiisai, g.onnanoko, g.ga, g.detekita, "。「", g.urusakatta, g.desu, g.ka, "？」"], "A little girl came out. “Was I too loud?”"),
      line(["「", g.uun, "。", g.mainichiKanji, "、", g.tanoshiminishiteta, g.nda, g.yo, "。」"], "“No. I looked forward to it every day.”"),
      line([g.sonoyoru, "、", g.piano, g.ga, g.mata, g.kikoeta, "。"], "That night, I heard the piano again."),
      line([g.saigo, g.made, "、", g.machigaenakatta, "。"], "There was not one mistake, right to the end."),
    ],
    questions: [
      ask("What happened every evening?", ["A phone call", "Someone played the piano", "The neighbours argued", "The TV was loud"], 1, "Line 1 says となりからピアノが聞こえてくる."),
      ask("Why did the writer knock on the door?", ["The piano was too loud", "The writer was worried", "To borrow something", "To play the piano"], 1, "Line 7 says 心配になって, got worried."),
      ask("How did it go that night?", ["Still quiet", "The same mistake again", "No mistakes at all", "Somebody else played"], 2, "Line 11 says 最後まで、間違えなかった."),
    ],
  },
  {
    id: "story_diet_tomorrow",
    level: "N4",
    title: [g.ashita, g.karaSince],
    titleEnglish: "The Diet Starts Tomorrow",
    description: "Yuki is serious this time. Then someone brings cake.",
    checkedBy: null,
    lines: [
      line(["「", g.kyou, g.karaSince, "、", g.amai, g.monoKana, g.wa, g.tabenai, "！」", g.toQuote, g.yuki, g.ga, g.ittaSay, "。"], "“From today, no more sweet things!” said Yuki."),
      line(["「", g.sore, "、", g.senshuu, g.mo, g.ittenakatta, "？」"], "“Didn’t you say that last week too?”"),
      line(["「", g.kondowa, g.honki, g.da, g.yo, "。」"], "“This time I mean it.”"),
      line(
        [g.hiruyasumi, "、", g.kaisha, g.no, g.hito, g.ga, g.omiyage, g.no, g.keeki, g.wo, g.kureta, "。"],
        "On our lunch break, someone from work gave us cake from a trip.",
        ["What is おみやげ?", "Something to eat from the place you visited. In Japan people often bring it back for everyone at work."]
      ),
      line([g.yuki, g.wa, g.keeki, g.wo, g.jitto, g.miteru, "。"], "Yuki is staring at the cake."),
      line(
        ["「", g.tabenainara, "、", g.watashiKanji, g.ga, g.moraouka, "？」"],
        "“If you’re not eating it, shall I have it?”",
        ["What is なら?", "“If that is so.” It takes up what the other person said or showed."]
      ),
      line(["「", g.dame, "！", g.moratta, g.monoKana, g.wa, "、", g.tabenaito, g.shitsurei, g.deshou, "。」"], "“No! It’s rude not to eat what you’re given, isn’t it?”"),
      line([g.kekkyoku, "、", g.yuki, g.wa, g.futatsu, g.moMany, g.tabeta, "。"], "In the end, Yuki ate two whole pieces."),
      line(
        ["「", g.daietto, g.wa, "？」「", g.ashita, g.karaSince, "。」"],
        "“What about the diet?” “From tomorrow.”",
        ["Why stop at は?", "は？ alone asks “what about…?”. The rest is clear."]
      ),
    ],
    questions: [
      ask("When did Yuki say this before?", ["Yesterday", "Last week", "Last month", "Never"], 1, "Line 2 says 先週も言ってなかった."),
      ask("Where did the cake come from?", ["Yuki made it", "A shop next door", "Someone from work", "The writer’s mother"], 2, "Line 4 says 会社の人がおみやげのケーキをくれた."),
      ask("How much cake did Yuki eat?", ["None", "One piece", "Two pieces", "All of it"], 2, "Line 8 says 二つも食べた."),
    ],
  },
  // ─── N3 ────────────────────────────────────────────────────────────
  {
    id: "story_umbrella_returned",
    level: "N3",
    title: [g.kaettekita, g.kasaKanji],
    titleEnglish: "The Umbrella That Came Back",
    description: "A lost umbrella, and the person who knew whose it was.",
    checkedBy: null,
    lines: [
      line([g.senshuu, "、", g.densha, g.niPlace, g.kasaKanji, g.wo, g.wasureteshimatta, "。"], "Last week, I left my umbrella on the train."),
      line([g.sobo, g.niPersonFrom, g.moratta, "、", g.taisetsuna, g.kasaKanji, g.datta, "。"], "It was a precious one that my grandmother gave me."),
      line(
        [g.eki, g.de, g.kiitatokoro, "、「", g.wasuremono, g.wa, g.isshuukan, "、", g.koko, g.niPlace, g.oitearimasu, "」", g.toQuote, g.iwareta, "。"],
        "When I asked at the station, they said, “Lost things are kept here for a week.”",
        ["What is たところ?", "“When I did that, this is what I found.” It is a little more formal than たら."]
      ),
      line(
        [g.demo, "、", g.howeverMuch, g.sagashitemo, g.mitsukaranakatta, "。"],
        "But however hard I looked, I couldn’t find it.",
        ["How does いくら…ても work?", "“No matter how much.” いくら points forward to a verb with ても."]
      ),
      line(
        [g.akiramekaketatoki, "、", g.shiranai, g.onnanohito, g.niBy, g.koewokakerareta, "。"],
        "I was about to give up when a woman I didn’t know spoke to me.",
        ["What is かけた?", "かける after a verb means the action had just begun, or was about to."]
      ),
      line(["「", g.moshikashite, "、", g.kono, g.kasaKanji, g.wo, g.sagashiteimasenka, "。」"], "“Are you by any chance looking for this umbrella?”"),
      line(
        [g.sono, g.hito, g.wa, "、", g.eki, g.niGoal, g.todokerutsumoride, "、", g.sonomama, g.ieKanji, g.niGoal, g.mottekaetteshimatta, g.souda, "。"],
        "She said she had meant to hand it in at the station, but had ended up taking it home.",
        ["What is そうだ here?", "After a plain form it passes on what you were told. It is not the そうだ that means “looks like”."]
      ),
      line(
        ["「", g.itsumo, g.onaji, g.densha, g.de, g.miteita, g.node, "、", g.anata, g.no, g.kasaKanji, g.da, g.toQuote, g.omotte, "。」"],
        "“I always see you on the same train, so I thought it was yours.”",
        ["Why end with て?", "She gives the reason and leaves the rest open: “…so here I am”."]
      ),
      line([g.okagede, "、", g.kasaKanji, g.wa, g.bujini, g.modottekita, "。"], "Thanks to her, the umbrella came back safely."),
      line(
        [g.soreirai, "、", g.asaKanji, g.no, g.densha, g.de, "、", g.futari, g.deGroup, g.yoku, g.hanasuyouninatta, "。"],
        "Ever since, the two of us often talk on the morning train.",
        ["What is ようになった?", "A change in habit: we did not do it before, and now we do."]
      ),
    ],
    questions: [
      ask("Why was the umbrella special?", ["It was expensive", "It was a present from the writer’s grandmother", "It was old", "It was borrowed"], 1, "Line 2 says 祖母にもらった, given by my grandmother."),
      ask("What had the woman meant to do?", ["Keep the umbrella", "Hand it in at the station", "Sell it", "Leave it on the train"], 1, "Line 7 says 駅に届けるつもりで."),
      ask("How did she know whose umbrella it was?", ["There was a name on it", "The station told her", "They ride the same train", "They work together"], 2, "Line 8 says いつも同じ電車で見ていたので."),
    ],
  },
  {
    id: "story_first_shift",
    level: "N3",
    title: [g.arubaito, g.no, g.shonichi],
    titleEnglish: "The First Day at the Café",
    description: "A new job, a broken cup, and a manager with a past.",
    checkedBy: null,
    lines: [
      line(
        [g.kyou, g.karaSince, "、", g.kissaten, g.de, g.arubaito, g.wo, g.hajimerukotoninatta, "。"],
        "From today, I am starting a part-time job at a café.",
        ["ことになった or ことにした?", "ことになった: it has been decided, not by you alone. ことにした: you decided."]
      ),
      line([g.tenchou, g.no, g.setsumei, g.wo, g.kikinagara, "、", g.memo, g.wo, g.totta, "。"], "I took notes while I listened to the manager’s explanation."),
      line(
        ["「", g.saishowa, "、", g.daredemo, g.shippaisurumonoda, g.yo, "。」", g.toQuote, "、", g.tenchou, g.wa, g.ittaSay, "。"],
        "“Everybody makes mistakes at first,” said the manager.",
        ["What is ものだ?", "It says that this is how things are, for everyone. People use it to comfort or to advise."]
      ),
      line(
        [g.tokoroga, "、", g.juppunmo, g.tatanaiuchini, "、", g.koppu, g.wo, g.watteshimatta, "。"],
        "But before even ten minutes had passed, I broke a glass.",
        ["What is ないうちに?", "“Before it happens.” Word for word: while it has not yet happened."]
      ),
      line(["「", g.moushiwakearimasen, "！」"], "“I’m so sorry!”"),
      line(
        [g.kao, g.ga, g.akakunaru, g.hodo, "、", g.hazukashikatta, "。"],
        "I was so embarrassed that my face turned red.",
        ["What is ほど?", "It shows how strong something is. What comes before ほど is the measure."]
      ),
      line([g.suruto, "、", g.jouren, g.no, g.okyakusan, g.ga, g.warainagara, g.ittaSay, "。"], "At that, a regular customer laughed and spoke up."),
      line(
        ["「", g.daijoubu, "。", g.tenchou, g.nante, "、", g.shonichi, g.niTime, g.mittsuKanji, g.moMany, g.wattandakara, "。」"],
        "“Don’t worry. The manager here broke three on the first day!”",
        ["What is なんて?", "It picks someone out lightly, almost teasing. Do not use it to a person’s face at work."]
      ),
      line([g.tenchou, g.wa, g.kikoenaifuriwoshite, "、", g.koohii, g.wo, g.ireteita, "。"], "The manager pretended not to hear, and went on making coffee."),
      line([g.okagede, "、", g.sukoshi, g.kiga, g.ga, g.rakuninatta, "。"], "Thanks to that, I felt a little better."),
      line(
        [g.ashita, g.wa, "、", g.hitotsumo, g.warazuni, g.kaeritai, "。"],
        "Tomorrow, I want to go home without breaking a single one.",
        ["What is ずに?", "A written way to say ないで, “without doing”."]
      ),
    ],
    questions: [
      ask("What happened within ten minutes?", ["A customer complained", "The writer broke a glass", "The manager got angry", "The coffee ran out"], 1, "Line 4 says コップを割ってしまった."),
      ask("What did the regular customer reveal?", ["The café is closing", "The manager broke three glasses on the first day", "The coffee is bad", "The glass was old"], 1, "Line 8 says 初日に三つも割ったんだから."),
      ask("How did the manager react to that?", ["Laughed out loud", "Got angry", "Pretended not to hear", "Went home"], 2, "Line 9 says 聞こえないふりをして."),
    ],
  },
  {
    id: "story_typhoon_night",
    level: "N3",
    title: [g.taifuu, g.no, g.yoru],
    titleEnglish: "The Night of the Typhoon",
    description: "The lights go out, and the neighbours come together.",
    checkedBy: null,
    lines: [
      line(
        [g.tenkiyohou, g.nitsuyoruto, "、", g.konya, "、", g.ookina, g.taifuu, g.ga, g.kuru, g.rashii, "。"],
        "According to the forecast, a big typhoon is coming tonight.",
        ["How do によると and らしい pair up?", "によると names the source. らしい at the end says you are passing it on."]
      ),
      line(
        [g.kaisha, g.karaFrom, "、「", g.hayameni, g.kaeruyouni, "」", g.toiu, g.renraku, g.ga, g.atta, "。"],
        "We had a message from work telling us to go home early.",
        ["Why end with ように?", "It is how instructions are given in notices, or passed on: “(you are) to do this”."]
      ),
      line([g.suupaa, g.niGoal, g.yotta, g.gaObject, "、", g.pan, g.mo, g.mizu, g.mo, g.urikireteita, "。"], "I stopped at the supermarket, but both bread and water were sold out."),
      line(
        [g.ieKanji, g.niGoal, g.tsuitatotan, "、", g.ame, g.ga, g.tsuyokunatta, "。"],
        "The moment I got home, the rain grew heavier.",
        ["What is たとたん?", "“The very moment.” What follows is sudden, and not something you planned."]
      ),
      line([g.kujigoro, "、", g.kyuuni, g.denki, g.ga, g.kiete, "、", g.makkura, g.ninatta, "。"], "Around nine, the lights suddenly went out, and everything was pitch dark."),
      line([g.fuan, g.natteiruto, "、", g.tonari, g.no, g.mori, g.san, g.ga, g.doa, g.wo, g.tataita, "。"], "Just as I was getting nervous, Mori from next door knocked."),
      line(
        ["「", g.hitoride, g.iruThere, g.yori, "、", g.minnade, g.iruThere, g.hougaRather, g.anshin, g.deshou, "。」"],
        "“It feels safer all together than alone, doesn’t it?”",
        ["How do より and ほうが work?", "A より B のほうが: B more than A. After a verb, の is left out."]
      ),
      line([g.mori, g.san, g.no, g.heyaKanji, g.niwa, "、", g.onaji, g.kai, g.no, g.hitotachi, g.ga, g.atsumatteita, "。"], "The people from our floor had gathered in Mori’s flat."),
      line([g.rousoku, g.no, g.fire, g.wo, g.kakonde, "、", g.reizouko, g.no, g.mono, g.wo, g.tabenagara, "、", g.asaKanji, g.made, g.hanashita, "。"], "We sat around the candlelight, ate what was in the fridge, and talked until morning."),
      line([g.namae, g.mo, g.shiranakatta, g.hitotachi, g.ga, "、", g.hitobande, g.tomodachi, g.ninatta, "。"], "People whose names I hadn’t even known became friends in a single night."),
    ],
    questions: [
      ask("What was sold out?", ["Candles", "Bread and water", "Umbrellas", "Batteries"], 1, "Line 3 says パンも水も売り切れていた."),
      ask("When did the rain get heavier?", ["As the writer got home", "At nine", "At midnight", "In the morning"], 0, "Line 4 says 家に着いたとたん."),
      ask("What had changed by the morning?", ["The flat was flooded", "The neighbours had become friends", "The writer had moved", "Mori had left"], 1, "Line 10 says 一晩で友だちになった."),
    ],
  },
  {
    id: "story_grandfathers_soup",
    level: "N3",
    title: [g.sofu, g.no, g.misoshiru],
    titleEnglish: "My Grandfather’s Miso Soup",
    description: "A recipe with no numbers in it.",
    checkedBy: null,
    lines: [
      line(
        [g.sofu, g.no, g.tsukuru, g.misoshiru, g.wa, "、", g.sekaide, g.ichiban, g.oishii, "。"],
        "The miso soup my grandfather makes is the best in the world.",
        ["Why 祖父の, not 祖父が?", "Inside a phrase that describes a noun, が can turn into の. The meaning is the same."]
      ),
      line(
        [g.tsukurikata, g.wo, g.kiitemo, "、「", g.tekitou, g.da, g.yo, "」", g.toshika, g.oshietekurenai, "。"],
        "Even when I ask how to make it, all he tells me is, “Whatever feels right.”",
        ["What is としか?", "しか with a “not” verb means “nothing but”. He says that, and nothing more."]
      ),
      line([g.sokode, "、", g.tsukuru, g.tokoro, g.wo, "、", g.sobade, g.misetemoraukotonishita, "。"], "So I decided to have him let me watch while he makes it."),
      line(
        [g.sofu, g.wa, g.aji, g.wo, g.tashikamerutabini, "、", g.miso, g.wo, g.sukoshizutsu, g.tashiteiku, "。"],
        "Each time he tastes it, my grandfather adds a little more miso.",
        ["What is たびに?", "“Every time.” The same thing happens on each occasion."]
      ),
      line(["「", g.ryou, g.wo, g.kimeteshimauto, "、", g.sono, g.hi, g.no, g.yasai, g.niMatch, g.awanainda, "。」"], "“If you fix the amount, it won’t suit that day’s vegetables, you see.”"),
      line(
        [g.naruhodo, "。", g.tekitou, g.toiunowa, "、", g.iikagen, g.toiu, g.imi, g.dewanakatta, "。"],
        "I see. By てきとう he did not mean “careless”.",
        ["One word, two meanings", "適当 can be “just right for the case” or “any old how”. Only the situation tells you which."]
      ),
      line([g.kaettekara, "、", g.onajiyouni, g.tsukuttemita, g.gaObject, "、", g.nanika, g.ga, g.tarinai, "。"], "Back home I tried making it the same way, but something is missing."),
      line([g.denwa, g.de, g.soudansuruto, "、", g.sofu, g.wa, g.ureshisouni, g.waratta, "。"], "When I phoned for advice, he laughed and sounded pleased."),
      line(["「", g.tarinai, g.noThing, g.wa, "、", g.isshoniKanji, g.taberu, g.hito, g.janaika, "。」"], "“Isn’t it someone to eat it with that’s missing?”"),
      line([g.raigetsu, "、", g.mata, g.sofu, g.no, g.ieKanji, g.niGoal, g.ikutsumori, g.da, "。"], "Next month, I plan to go to his house again."),
    ],
    questions: [
      ask("How did the writer learn the recipe?", ["From a book", "By watching", "By phone", "From a video"], 1, "Line 3 says 作るところを、そばで."),
      ask("Why does the grandfather not fix the amount?", ["He has no scales", "He forgets", "The vegetables differ each day", "Miso is expensive"], 2, "Line 5 says その日の野菜に合わないんだ."),
      ask("What does the grandfather say is missing?", ["More miso", "Salt", "Someone to eat with", "Better vegetables"], 2, "Line 9 says 一緒に食べる人."),
    ],
  },
  {
    id: "story_wrong_chat",
    level: "N3",
    title: [g.byMistake, g.okutta, g.messeeji],
    titleEnglish: "Sent to the Wrong Person",
    description: "A message for a colleague lands on the boss’s phone.",
    checkedBy: null,
    lines: [
      line(
        [g.douryou, g.no, g.satou, g.san, g.niPerson, g.okuruhazuno, g.messeeji, g.wo, "、", g.buchou, g.niPerson, g.okutteshimatta, "。"],
        "I sent a message meant for my colleague Satou to our head of department.",
        ["What is はず here?", "“It was supposed to be so.” The plan was one thing, and what happened was another."]
      ),
      line(["「", g.kyou, g.no, g.kaigi, "、", g.nagakute, g.nemukatta, g.ne, "」", g.toQuote, g.kaiteatta, "。"], "It said, “Today’s meeting was so long, I was sleepy.”"),
      line([g.kizuitatokiniwa, "、", g.sudeni, "「", g.kidoku, "」", g.natteita, "。"], "By the time I noticed, it was already marked “Read”."),
      line(
        [g.kesoutoshita, g.gaObject, "、", g.maniawanakatta, "。"],
        "I tried to delete it, but I was too late.",
        ["What is ようとした?", "“Tried to.” You were about to do it, and often it did not work."]
      ),
      line(
        [g.ayamarubekika, "、", g.damatteirubekika, "、", g.hitobanjuu, g.mayotta, "。"],
        "Should I apologise, or keep quiet? I went back and forth all night.",
        ["What is べき?", "“Should”, because it is the right thing to do. It is stronger than ほうがいい."]
      ),
      line([g.yokuasa, "、", g.kaisha, g.niGoal, g.ikuto, "、", g.buchou, g.niBy, g.yobareta, "。"], "The next morning at work, the head of department called me over."),
      line(
        [g.okorareru, g.nichigainai, g.toQuote, g.omotta, "。"],
        "I thought I was sure to be told off.",
        ["How sure is に違いない?", "Very sure, though you have no proof. かもしれない is much weaker."]
      ),
      line([g.tokoroga, "、", g.buchou, g.wa, g.majimena, g.kao, g.deState, g.kou, g.ittaSay, "。"], "But with a serious face, the boss said this:"),
      line(["「", g.jitsuwa, "、", g.watashiKanji, g.mo, g.nemukattanda, "。」"], "“To tell the truth, I was sleepy too.”"),
      line([g.sono, g.hi, g.karaSince, "、", g.kaigi, g.wa, g.sanjuppunInai, g.niTime, g.owaruyouninatta, "。"], "From that day on, our meetings end within thirty minutes."),
    ],
    questions: [
      ask("Who was the message meant for?", ["The head of department", "Satou", "The whole team", "A customer"], 1, "Line 1 says 同僚の佐藤さんに送るはずのメッセージ."),
      ask("What did the writer expect?", ["To be praised", "To be told off", "To be ignored", "To lose the phone"], 1, "Line 7 says 怒られるに違いないと思った."),
      ask("What changed afterwards?", ["Meetings got shorter", "Phones were banned", "Satou left", "Meetings moved to the morning"], 0, "Line 10 says 会議は三十分以内に終わるようになった."),
    ],
  },
  {
    id: "story_library_letter",
    level: "N3",
    title: [g.thatNeverArrived, g.tegami],
    titleEnglish: "The Letter in the Library Book",
    description: "Someone waited for an answer, thirty years ago.",
    checkedBy: null,
    lines: [
      line(
        [g.toshokan, g.de, g.karita, g.hon, g.niPlace, "、", g.furui, g.tegami, g.ga, g.hasandeatta, "。"],
        "There was an old letter between the pages of a book I borrowed from the library.",
        ["てある or ている?", "てある says someone put it there on purpose. ている would only say how things are."]
      ),
      line(
        [g.yondewaikenai, g.toQuote, g.omoinagara, "、", g.tsui, g.yondeshimatta, "。"],
        "Although I thought I shouldn’t, I ended up reading it.",
        ["“While” or “although”?", "ながら is usually “while”. When the two halves pull against each other, it means “although”."]
      ),
      line(["「", g.kono, g.hon, g.wo, g.yomiowattara, "、", g.kawa, g.no, g.soba, g.no, g.benchi, g.niGoal, g.kitekudasai, "。", g.matteimasu, "。」"], "“When you finish this book, please come to the bench by the river. I will be waiting.”"),
      line([g.hizuke, g.wa, "、", g.sanjuunenmo, g.maeno, g.monoKana, g.datta, "。"], "The date was from thirty years ago."),
      line([g.kininatte, "、", g.tsuginohi, "、", g.ittemirukotonishita, "。"], "I couldn’t stop thinking about it, so the next day I decided to go and see."),
      line([g.benchi, g.niwa, "、", g.toshiwototta, g.fuufu, g.ga, g.nakayoku, g.suwatteita, "。"], "On the bench sat an elderly couple, happy together."),
      line([g.tegami, g.wo, g.miseruto, "、", g.futari, g.wa, g.odoroite, g.kao, g.wo, g.miawaseta, "。"], "When I showed them the letter, they looked at each other in surprise."),
      line(
        ["「", g.kore, "、", g.anata, g.no, g.ji, g.janaiQ, "？」", g.toQuote, "、", g.okusan, g.ga, g.ittaSay, "。"],
        "“Isn’t this your handwriting?” said the wife.",
        ["Who is あなた?", "Between husband and wife, あなた can be “dear”. To most other people, use the name instead."]
      ),
      line(["「", g.henji, g.ga, g.konaikara, "、", g.chokusetsu, g.iini, g.ittandayo, "。」"], "“No answer came, so I went and told you in person.”"),
      line(
        [g.tegami, g.wa, g.todokanakatta, g.keredo, "、", g.kimochi, g.wa, g.chanto, g.todoiteita, g.wake, "。"],
        "So the letter never arrived, but the feeling got through all the same.",
        ["What is わけだ?", "It draws the conclusion: “so that is how it was”."]
      ),
    ],
    questions: [
      ask("What did the letter ask?", ["To return the book", "To come to a bench by the river", "To write back", "To phone"], 1, "Line 3 says 川のそばのベンチに来てください."),
      ask("How old was the letter?", ["Three years", "Thirteen years", "Thirty years", "A hundred years"], 2, "Line 4 says 三十年も前のものだった."),
      ask("What had the husband done when no answer came?", ["Given up", "Written again", "Told her in person", "Moved away"], 2, "Line 9 says 直接言いに行ったんだよ."),
    ],
  },
  {
    id: "story_too_much_change",
    level: "N3",
    title: [g.oosugiru, g.otsuri],
    titleEnglish: "Too Much Change",
    description: "A shop’s mistake, and whether anyone would know.",
    checkedBy: null,
    lines: [
      line([g.yaoya, g.de, g.kaimono, g.wo, g.shite, "、", g.ieKanji, g.niGoal, g.kaettekara, "、", g.otsuri, g.ga, g.ooikotoni, g.kigatsuita, "。"], "I went shopping at the greengrocer’s, and after I got home I noticed I had too much change."),
      line(
        [g.senensatsu, g.wo, g.dashitahazunanoni, "、", g.gosenensatsu, g.no, g.otsuri, g.wo, g.moratteita, "。"],
        "I was sure I had paid with a 1,000-yen note, but I had been given change for 5,000.",
        ["What is はずなのに?", "“It should be so, and yet…”. What you expect and what you see do not match."]
      ),
      line([g.damatteireba, "、", g.darenimo, g.wakaranai, g.darou, "。"], "If I keep quiet, nobody will know."),
      line(
        [g.keredomo, "、", g.konomamadewa, g.kininatte, g.nemuresoumonai, "。"],
        "But like this, it will bother me, and I won’t be able to sleep.",
        ["What is そうもない?", "“Not likely to.” It is the opposite of そうだ, “looks as if it will”."]
      ),
      line([g.kekkyoku, "、", g.heitengirigirini, "、", g.mouIchido, g.mise, g.niGoal, g.itta, "。"], "In the end, I went back to the shop just before closing time."),
      line(
        ["「", g.wazawaza, g.kaeshini, g.kitekuretandesuka, "。」"],
        "“You came all this way to give it back?”",
        ["What is わざわざ?", "It says that someone took trouble they need not have taken. Here it is thankful."]
      ),
      line([g.mise, g.no, g.shujin, g.wa, "、", g.nandomo, g.atama, g.wo, g.sageta, "。"], "The owner bowed again and again."),
      line(
        ["「", g.shoujikina, g.hito, g.niwaPerson, "、", g.kore, g.wo, g.agenaiwakeni, "。」"],
        "“To an honest person, I simply have to give this.”",
        ["What is ないわけにはいかない?", "“I can’t not do it.” It is not a rule, but it would feel wrong not to."]
      ),
      line([g.watasareta, g.fukuro, g.niwa, "、", g.mikan, g.ga, g.jukko, g.moMany, g.haitteita, "。"], "In the bag I was handed were ten whole mandarins."),
      line([g.otsuri, g.wa, g.hetta, g.gaObject, "、", g.sonokawari, "、", g.kokoro, g.wa, g.karukunatta, "。"], "I had less change, but in return, my heart was lighter."),
    ],
    questions: [
      ask("What had the shop got wrong?", ["The price of the fruit", "The change", "The bag", "The opening hours"], 1, "Line 2 says 五千円札のおつりをもらっていた."),
      ask("Why did the writer go back?", ["To buy more", "To complain", "It would have been on their mind", "The owner phoned"], 2, "Line 4 says 気になって眠れそうもない."),
      ask("What did the writer get?", ["Money", "Mandarins", "A free bag", "A discount"], 1, "Line 9 says みかんが十個も入っていた."),
    ],
  },
  {
    id: "story_erai",
    level: "N3",
    title: ["「", g.erai, "」", g.no, g.imi],
    titleEnglish: "A Word I Thought I Knew",
    description: "New in Nagoya, and one compliment that was not one.",
    checkedBy: null,
    lines: [
      line(
        [g.nagoya, g.niGoal, g.hikkoshitabakarino, g.koro, "、", g.kotobade, g.komattakotogaaru, "。"],
        "When I had just moved to Nagoya, I once had trouble with a word.",
        ["What is たばかり?", "“Have just done.” It can be days or months, as long as it feels recent to you."]
      ),
      line([g.kaidan, g.wo, g.nobotteita, g.kinjo, g.no, g.obaasan, g.ga, "、「", g.aa, "、", g.erai, "」", g.toQuote, g.ittaSay, "。"], "An old woman from the neighbourhood was climbing the stairs, and said, “Ah, erai.”"),
      line([g.watashiKanji, g.wa, "、「", g.erai, "」", g.wa, "「", g.rippada, "」", g.toiu, g.imi, g.da, g.toQuote, g.omotteita, "。"], "I thought that えらい meant “admirable”."),
      line([g.jibun, g.wo, g.homeru, g.nante, "、", g.omoshiroi, g.hito, g.da, g.naa, "。"], "Praising yourself! What a funny person, I thought."),
      line([g.watashiKanji, g.wa, g.egaode, "、「", g.hontouni, g.erai, g.desu, g.ne, "」", g.toQuote, g.kotaeta, "。"], "With a smile I answered, “You really are admirable!”"),
      line([g.obaasan, g.wa, g.fushigisouni, "、", g.watashiKanji, g.no, g.kao, g.wo, g.mita, "。"], "She looked at me, puzzled."),
      line(
        [g.atode, g.tomodachi, g.niPerson, g.kikuto, "、", g.konoatari, g.dewa, "「", g.tsukareta, "」", g.toiu, g.imi, g.mo, g.aru, g.souda, "。"],
        "Later I asked a friend, who told me that around here it can also mean “I’m worn out”.",
        ["Why learn local words?", "Every region of Japan has its own, and people there use them without noticing."]
      ),
      line(
        [g.tsumari, "、", g.obaasan, g.wa, g.tetsudattehoshikatta, g.noExplain, g.kamoshirenai, "。"],
        "In other words, she may have wanted some help.",
        ["What is てほしい?", "“Want someone else to do it.” For what you want to do yourself, use たい."]
      ),
      line([g.tsugini, g.attatoki, "、", g.watashiKanji, g.wa, g.nimotsu, g.wo, g.motteageta, "。"], "The next time we met, I carried her bags."),
      line(["「", g.anta, "、", g.erai, g.ne, "。」"], "“You are erai, dear.”"),
      line([g.homeraretanoka, "、", g.shinpaisaretanoka, "、", g.mada, g.wakaranai, "。"], "Was she praising me, or worried about me? I still don’t know."),
    ],
    questions: [
      ask("What did the writer think えらい meant?", ["Tired", "Admirable", "Heavy", "Slow"], 1, "Line 3 says that えらい was taken to mean 立派, splendid."),
      ask("What did the old woman mean on the stairs?", ["She was proud", "She was worn out", "She was lost", "She was angry"], 1, "Line 7 says that around there it can mean 疲れた."),
      ask("What did the writer do the next time?", ["Praised her again", "Carried her bags", "Asked a friend", "Took the lift"], 1, "Line 9 says 荷物を持ってあげた."),
    ],
  },
];
