import { g } from "./glossary";
import type { Story, StoryLine, StoryQuestion, StoryToken } from "./model";

// Written by Claude to go with stages 9 to 24 of the path, plus one for the butcher on the street.
// The N5 stories are polite and spaced out. The N4 stories are casual and written the way people text.
// None of them has been checked by a fluent speaker yet.

const line = (tokens: StoryToken[], english: string, grammar?: [title: string, text: string]): StoryLine => ({
  tokens,
  english,
  ...(grammar && { grammar: { title: grammar[0], text: grammar[1] } }),
});

const ask = (question: string, options: string[], correctIndex: number, explanation: string): StoryQuestion => ({
  question,
  options,
  correctIndex,
  explanation,
});

export const pathStories: Story[] = [
  // ─── Polite, N5 ────────────────────────────────────────────────────────────
  {
    id: "story_next_door",
    level: "N5",
    title: [g.tonari, g.no, " ", g.hito],
    titleEnglish: "The Person Next Door",
    description: "Moving in, and saying hello to a neighbour.",
    checkedBy: null,
    lines: [
      line(
        [g.kinou, "、", g.kono, " ", g.apaato, g.niGoal, " ", g.hikkoshimashita, "。"],
        "Yesterday, I moved into this apartment.",
        ["Why に?", "With verbs of moving, に marks the place you end up in."]
      ),
      line(
        [g.kesa, "、", g.tonari, g.no, " ", g.hito, g.niPerson, " ", g.aimashita, "。"],
        "This morning, I met the person next door.",
        ["Why に, not を?", "あう (meet) takes に for the person you meet."]
      ),
      line(
        ["「", g.hajimemashite, "。", g.rina, g.desu, "。", g.mareeshia, g.karaFrom, " ", g.kimashita, "。」"],
        "“Nice to meet you. I’m Rina. I’m from Malaysia.”",
        ["Where is “I”?", "Japanese leaves it out when it is clear who is speaking."]
      ),
      line(
        ["「", g.tanaka, g.desu, "。", g.rina, g.san, g.wa, " ", g.gakusei, g.desu, g.ka, "。」"],
        "“I’m Tanaka. Are you a student, Rina?”",
        ["Why use the name?", "Japanese often uses a person’s name with さん where English says “you”. Never add さん to your own name."]
      ),
      line(
        ["「", g.hai, "、", g.ryuugakusei, g.desu, "。", g.nihongoKanji, g.wa, " ", g.madamada, g.desu, "。」"],
        "“Yes, I’m an international student. My Japanese still has a long way to go.”"
      ),
      line(
        ["「", g.ieie, "、", g.totemo, " ", g.jouzu, g.desu, g.yo, "。」"],
        "“Not at all, it’s very good.”",
        ["Why よ?", "It gently tells the listener something they may not know, or may not believe."]
      ),
      line(
        [g.tanaka, g.san, g.wa, " ", g.gomi, g.no, " ", g.hi, g.mo, " ", g.oshietekuremashita, "。"],
        "Tanaka also told me which days the rubbish goes out.",
        ["Why くれました?", "It shows that Tanaka did this for the writer, and that the writer is grateful."]
      ),
      line(["「", g.yoroshiku, "。」"], "“I hope we get on well.”"),
    ],
    questions: [
      ask("When did Rina move in?", ["This morning", "Yesterday", "Last week", "Last year"], 1, "Line 1 says きのう, yesterday."),
      ask("What does Rina do?", ["Works in a shop", "Teaches English", "Studies", "Works in an office"], 2, "Line 5 says 留学生です, an international student."),
      ask(
        "What did Tanaka tell Rina about?",
        ["The rubbish days", "The nearest station", "A good restaurant", "The rent"],
        0,
        "Line 7 says ごみの 日も 教えてくれました."
      ),
    ],
  },
  {
    id: "story_butcher",
    level: "N5",
    title: [g.konban, g.no, " ", g.gohan],
    titleEnglish: "Dinner Is Nikujaga",
    description: "A trip to the butcher, and a change of plan.",
    checkedBy: null,
    lines: [
      line([g.kyou, g.no, " ", g.bangohan, g.wa, " ", g.nikujaga, g.desu, "。"], "Tonight’s dinner is nikujaga, meat and potato stew."),
      line([g.jagaimo, g.to, " ", g.tamanegi, g.wa, " ", g.ieKanji, g.niPlace, " ", g.arimasu, "。"], "There are potatoes and onions at home."),
      line(
        [g.demo, "、", g.niku, g.ga, " ", g.arimasen, "。"],
        "But there is no meat.",
        ["Why ありません?", "It is the “not” form of あります. The ます at the end becomes ません."]
      ),
      line([g.sorede, "、", g.nikuya, g.niGoal, " ", g.ikimashita, "。"], "So I went to the butcher."),
      line(
        ["「", g.sumimasen, "。", g.gyuuniku, g.wo, " ", g.sanbyakuguramu, " ", g.kudasai, "。」"],
        "“Excuse me. 300 grams of beef, please.”",
        ["How do I ask for an amount?", "Say the thing with を, then the amount, then ください."]
      ),
      line(["「", g.kyou, g.wa, " ", g.butaniku, g.ga, " ", g.yasui, g.desu, g.yo, "。」"], "“Pork is cheap today, you know.”"),
      line(
        ["「", g.jaa, "、", g.butaniku, g.niChoose, " ", g.shimasu, "。」"],
        "“Then I’ll have pork.”",
        ["Why に します?", "It is how you say what you have chosen, in shops and in restaurants."]
      ),
      line([g.ieKanji, g.niGoal, " ", g.kaette, "、", g.nikujaga, g.wo, " ", g.tsukurimashita, "。"], "I went home and made nikujaga."),
      line(
        [g.butaniku, g.no, " ", g.nikujaga, g.mo, " ", g.totemo, " ", g.oishikatta, g.desu, "。"],
        "Nikujaga with pork was very good too.",
        ["Why おいしかったです?", "Words like おいしい carry the past themselves: the last い becomes かった."]
      ),
    ],
    questions: [
      ask("What was missing at home?", ["Potatoes", "Onions", "Meat", "Rice"], 2, "Line 3 says 肉が ありません, there is no meat."),
      ask("What did the writer ask for first?", ["Beef", "Pork", "Chicken", "Fish"], 0, "Line 5 says 牛肉を 三百グラム ください."),
      ask("Why did the writer choose pork?", ["It was fresh", "It was cheap", "The beef was sold out", "A friend likes it"], 1, "Line 6 says 豚肉が 安いですよ."),
    ],
  },
  {
    id: "story_flowers",
    level: "N5",
    title: [g.akai, " ", g.hana],
    titleEnglish: "Red Flowers",
    description: "Choosing a birthday present at the flower shop.",
    checkedBy: null,
    lines: [
      line([g.ashita, g.wa, " ", g.haha, g.no, " ", g.tanjoubi, g.desu, "。"], "Tomorrow is my mother’s birthday."),
      line([g.eki, g.no, " ", g.mae, g.no, " ", g.hanaya, g.niGoal, " ", g.ikimashita, "。"], "I went to the flower shop in front of the station."),
      line(
        ["「", g.sumimasen, "、", g.kono, " ", g.akai, " ", g.hana, g.wa, " ", g.ikura, g.desu, g.ka, "。」"],
        "“Excuse me, how much are these red flowers?”",
        ["Why この, not これ?", "この needs a noun after it. これ stands alone."]
      ),
      line(
        ["「", g.ippon, " ", g.sanbyakuen, g.desu, "。」"],
        "“They are 300 yen each.”",
        ["What is 本 doing here?", "It counts long, thin things. Its sound changes with the number: いっぽん, にほん, さんぼん."]
      ),
      line(["「", g.jaa, "、", g.gohon, " ", g.kudasai, "。」"], "“Then five, please.”"),
      line(["「", g.sengohyakuen, g.desu, "。", g.purezento, g.desu, g.ka, "。」"], "“That’s 1,500 yen. Is it a present?”"),
      line(
        ["「", g.hai, "、", g.haha, g.niPerson, " ", g.agemasu, "。」"],
        "“Yes, I’m giving them to my mother.”",
        ["Why に?", "に marks the person who receives something."]
      ),
      line([g.tenin, g.san, g.wa, " ", g.hana, g.niGoal, " ", g.shiroi, " ", g.ribon, g.wo, " ", g.tsukemashita, "。"], "The shop assistant put a white ribbon on the flowers."),
      line([g.kireina, " ", g.hana, g.desu, "。", g.haha, g.wa, " ", g.kitto, " ", g.yorokobimasu, "。"], "They are beautiful flowers. I’m sure my mother will be happy."),
    ],
    questions: [
      ask("Who are the flowers for?", ["A friend", "The writer’s mother", "A teacher", "The shop assistant"], 1, "Line 7 says 母に あげます, I’m giving them to my mother."),
      ask("How many flowers did the writer buy?", ["One", "Three", "Five", "Fifteen"], 2, "Line 5 says 五本 ください, five please."),
      ask("What colour is the ribbon?", ["Red", "White", "Blue", "Yellow"], 1, "Line 8 says 白い リボン, a white ribbon."),
    ],
  },
  {
    id: "story_rubbish_day",
    level: "N5",
    title: [g.gomi, g.no, " ", g.hi],
    titleEnglish: "Rubbish Day",
    description: "A late start, and a race with the rubbish truck.",
    checkedBy: null,
    lines: [
      line(
        [g.kono, " ", g.machi, g.dewa, "、", g.moeru, " ", g.gomi, g.no, " ", g.hi, g.wa, " ", g.getsuyoubi, g.to, " ", g.mokuyoubi, g.desu, "。"],
        "In this town, burnable rubbish days are Monday and Thursday.",
        ["What is 燃える ごみ?", "Homes in Japan sort their rubbish. “Rubbish that burns” is mostly food waste and paper, and each kind has its own day."]
      ),
      line(
        [g.asaKanji, " ", g.hachiji, g.madeni, " ", g.dashimasu, "。"],
        "You put it out by 8:00 in the morning.",
        ["Why までに, not まで?", "までに is a deadline: some time before 8:00. まで would mean you keep doing it until 8:00."]
      ),
      line([g.kyou, g.wa, " ", g.mokuyoubi, g.desu, "。"], "Today is Thursday."),
      line([g.demo, "、", g.watashi, g.wa, " ", g.shichijiGojuppun, g.niTime, " ", g.okimashita, "。"], "But I got up at 7:50."),
      line([g.isoide, " ", g.gomi, g.wo, " ", g.motte, "、", g.soto, g.niGoal, " ", g.demashita, "。"], "I grabbed the rubbish in a hurry and went outside."),
      line(
        [g.gomi, g.no, " ", g.kuruma, g.wa, " ", g.mou, " ", g.kiteimashita, "。"],
        "The rubbish truck was already there.",
        ["Why 来ていました?", "With くる, ています means “has come and is here”. It does not mean “is coming”."]
      ),
      line(["「", g.sumimasen, "、", g.kore, g.mo, " ", g.onegaishimasu, "！」"], "“Excuse me, this one too, please!”"),
      line(["「", g.hai, "、", g.daijoubu, g.desu, g.yo, "。」", g.toQuote, " ", g.otokonohito, g.ga, " ", g.iimashita, "。"], "“Sure, no problem,” said the man."),
      line([g.tsugi, g.no, " ", g.getsuyoubi, g.wa, "、", g.shichiji, g.niTime, " ", g.okimasuKanji, "。"], "Next Monday, I will get up at 7:00."),
    ],
    questions: [
      ask("Which days are for burnable rubbish?", ["Monday and Tuesday", "Monday and Thursday", "Tuesday and Friday", "Every day"], 1, "Line 1 says 月曜日と 木曜日です."),
      ask("What time did the writer get up?", ["7:00", "7:15", "7:50", "8:00"], 2, "Line 4 says 七時五十分に 起きました."),
      ask(
        "What happened in the end?",
        ["The truck had gone", "The truck took the rubbish", "It was the wrong day", "The writer went back to bed"],
        1,
        "In line 8 the man says だいじょうぶですよ, no problem."
      ),
    ],
  },
  {
    id: "story_public_bath",
    level: "N5",
    title: [g.sentou, g.niGoal, " ", g.ikou],
    titleEnglish: "Let’s Go to the Public Bath",
    description: "A friend calls with a plan for Saturday.",
    checkedBy: null,
    lines: [
      line([g.tomodachi, g.no, " ", g.ken, g.karaFrom, " ", g.denwa, g.ga, " ", g.arimashita, "。"], "I had a call from my friend Ken."),
      line(
        ["「", g.doyoubi, "、", g.hima, "？」"],
        "“Are you free on Saturday?”",
        ["Where is ですか?", "Friends drop it. A rising voice makes the question, and in writing “？” does."]
      ),
      line(["「", g.un, "、", g.hima, g.da, g.yo, "。", g.doushite, "？」"], "“Yeah, I’m free. Why?”"),
      line(
        ["「", g.isshoni, " ", g.sentou, g.niGoal, " ", g.ikanai, "？」"],
        "“Do you want to go to the public bath with me?”",
        ["Why the “not” form?", "Asking いかない？ is a soft invitation, like “why don’t we go?”. The polite form is いきませんか."]
      ),
      line(
        [g.watashi, g.wa, " ", g.sentou, g.ga, " ", g.hajimete, g.desu, "。", g.sukoshi, " ", g.hazukashii, g.desu, "。"],
        "It’s my first time at a public bath. I’m a little shy about it."
      ),
      line(["「", g.taoru, g.wa, " ", g.iru, "？」「", g.uun, "、", g.mise, g.niPlace, " ", g.aru, g.yo, "。」"], "“Do I need a towel?” “No, they have them there.”"),
      line([g.doyoubi, g.no, " ", g.yoru, "、", g.futari, g.deGroup, " ", g.sentou, g.niGoal, " ", g.ikimashita, "。"], "On Saturday night, the two of us went to the public bath."),
      line(
        ["「", g.sakini, " ", g.karada, g.wo, " ", g.aratte, g.ne, "。」", g.toQuote, " ", g.ken, g.ga, " ", g.iimashita, "。"],
        "“Wash yourself first, OK?” said Ken.",
        ["Why wash first?", "Everyone shares the same hot water, so you wash and rinse before you get in."]
      ),
      line([g.ookii, " ", g.ofuro, g.wa, " ", g.totemo, " ", g.kimochiyokatta, g.desu, "。"], "The big bath felt wonderful."),
      line([g.ofuro, g.no, " ", g.ato, g.de, "、", g.tsumetai, " ", g.gyuunyuu, g.wo, " ", g.nomimashita, "。"], "After the bath, we drank cold milk."),
      line(["「", g.mata, " ", g.koyou, g.yo, "。」「", g.un, "、", g.raishuu, g.mo, " ", g.koyou, "！」"], "“Let’s come again.” “Yeah, let’s come next week too!”"),
    ],
    questions: [
      ask("When did they go?", ["Friday night", "Saturday morning", "Saturday night", "Sunday night"], 2, "Line 7 says 土曜日の 夜, Saturday night."),
      ask("What must you do before getting in?", ["Wash yourself", "Drink milk", "Buy a towel", "Call the shop"], 0, "Line 8 says 先に 体を 洗ってね, wash yourself first."),
      ask("What did they drink afterwards?", ["Tea", "Cold water", "Cold milk", "Beer"], 2, "Line 10 says 冷たい 牛乳を 飲みました."),
    ],
  },

  // ─── Casual, N4 ────────────────────────────────────────────────────────────
  {
    id: "story_no_key",
    level: "N4",
    title: [g.kagi, g.ga, g.nai],
    titleEnglish: "Where Is My Key?",
    description: "Home at last, but the key is gone and the light is on.",
    checkedBy: null,
    lines: [
      line([g.yoru, g.juuji, "、", g.yatto, g.ieKanji, g.niGoal, g.tsuita, "。"], "At ten at night, I finally got home."),
      line([g.demo, "、", g.kaban, g.no, g.nakaKanji, g.niPlace, g.kagi, g.ga, g.nai, "。"], "But my key isn’t in my bag."),
      line(
        ["「", g.are, "？", g.moshikashite, "、", g.kaisha, g.niGoal, g.wasurechatta, "？」"],
        "“Huh? Could I have left it at work?”",
        ["What is ちゃった?", "It is short for てしまった. It adds “oh no” to something that is already done."]
      ),
      line(
        [g.soto, g.karaFrom, g.miruto, "、", g.heyaKanji, g.no, g.denki, g.ga, g.tsuiteru, "。"],
        "When I look from outside, the light in my room is on.",
        ["What is ついてる?", "It is short for ついている. The light went on at some point, and it is still on."]
      ),
      line(["「", g.hen, g.da, g.naAlone, "。", g.asaKanji, "、", g.keshita, g.noni, "。」"], "“That’s strange. I turned it off this morning.”", ["Why のに?", "It means “even though”. Left at the end, it says that things are not as they should be."]),
      line([g.doa, g.wa, g.aiteta, "。"], "The door wasn’t locked."),
      line([g.nakaKanji, g.de, "、", g.imouto, g.ga, g.terebi, g.wo, g.miteta, "。"], "Inside, my little sister was watching TV."),
      line(["「", g.okaeri, "。", g.kagi, "、", g.karichatta, "。", g.gomen, g.ne, "。」"], "“Welcome home. I borrowed your key. Sorry.”"),
      line(["「", g.hayakuEarly, g.itteCasual, g.yo, "！」"], "“You should have told me sooner!”"),
      line(
        ["「", g.messeeji, "、", g.okuttoita, g.yo, "。」"],
        "“I sent you a message.”",
        ["What is といた?", "It is short for ておいた: done ahead of time, so that things would be fine later."]
      ),
      line([g.sumaho, g.wo, g.mitara, "、", g.hontouni, g.kiteta, "。"], "When I looked at my phone, there really was one."),
    ],
    questions: [
      ask("Who had the key?", ["A friend", "Someone at work", "The writer’s younger sister", "Nobody"], 2, "In line 8 the sister says 鍵、借りちゃった, I borrowed your key."),
      ask("What was strange?", ["The light was on", "The TV was broken", "The bag was open", "The room was empty"], 0, "Line 4 says 部屋の電気がついてる, the light in the room is on."),
      ask("How had the sister told the writer?", ["With a note on the door", "With a phone call", "With a message", "She hadn’t"], 2, "Line 10 says メッセージ、送っといたよ, and line 11 says it really had come."),
    ],
  },
  {
    id: "story_medicine",
    level: "N4",
    title: [g.kusuri, g.wo, g.nomanakya],
    titleEnglish: "Time for My Medicine",
    description: "A sore throat, a doctor, and a friend who knows you too well.",
    checkedBy: null,
    lines: [
      line([g.asaKanji, g.karaFrom, g.nodo, g.ga, g.itakute, "、", g.netsu, g.mo, g.aru, "。"], "My throat has hurt since this morning, and I have a fever too."),
      line(
        ["「", g.kyou, g.wa, g.yasundahougaii, g.yo, "。」", g.toQuote, g.mika, g.ga, g.ittaSay, "。"],
        "“You should take today off,” said Mika.",
        ["Why the past form?", "Advice uses the past form with ほうがいい, though it is about what to do next."]
      ),
      line([g.sorede, "、", g.chikaku, g.no, g.byouin, g.niGoal, g.itta, "。"], "So I went to a clinic nearby.", ["A hospital for a cold?", "In Japan people see a doctor at a small clinic for a cold. Most people call it 病院 too."]),
      line(["「", g.kaze, g.desu, g.ne, "。", g.kusuri, g.wo, g.mikkabun, g.dashimasu, "。」"], "“It’s a cold. I’ll give you medicine for three days.”"),
      line(["「", g.gohan, g.no, g.ato, g.niTime, g.nonde, g.kudasai, "。」", g.toQuote, g.oishasan, g.ga, g.ittaSay, "。"], "“Take it after meals,” said the doctor."),
      line([g.ieKanji, g.niGoal, g.kaette, "、", g.okayu, g.wo, g.tabeta, "。"], "I went home and ate some rice porridge."),
      line(
        [g.mou, g.netai, g.kedo, "、", g.sakini, g.kusuri, g.wo, g.nomanakya, "。"],
        "I want to sleep now, but I have to take my medicine first.",
        ["What is なきゃ?", "It is short for なければ, “if I don’t”. The rest, “it won’t do”, is left unsaid."]
      ),
      line(
        [g.mika, g.karaFrom, g.messeeji, g.ga, g.kita, "。「", g.geemu, g.shichadame, g.da, g.yo, "。", g.hayakuEarly, g.nete, g.ne, "。」"],
        "A message came from Mika. “No playing games. Go to sleep early, OK?”",
        ["What is ちゃだめ?", "It is short for てはだめ, “you mustn’t”. Friends and parents say it. To a stranger it is too strong."]
      ),
      line([g.watashiKanji, g.wa, g.shizukani, g.geemu, g.wo, g.keshita, "。"], "I quietly turned off my game."),
    ],
    questions: [
      ask("What is wrong with the writer?", ["A stomach ache", "A cold", "A headache", "A bad tooth"], 1, "In line 4 the doctor says かぜですね, it’s a cold."),
      ask("When should the medicine be taken?", ["Before meals", "After meals", "Before bed", "In the morning only"], 1, "Line 5 says ごはんのあとに飲んでください."),
      ask("What was the writer doing when the message came?", ["Sleeping", "Eating", "Playing a game", "Working"], 2, "Line 9 says ゲームを消した, turned off the game."),
    ],
  },
  {
    id: "story_heavy_parcel",
    level: "N4",
    title: [g.omoi, g.nimotsu],
    titleEnglish: "The Heavy Parcel",
    description: "A missed delivery, a big box, and a helpful neighbour.",
    checkedBy: null,
    lines: [
      line(
        [g.ieKanji, g.niGoal, g.kaettara, "、", g.posuto, g.niGoal, g.kami, g.ga, g.haitteta, "。"],
        "When I got home, there was a slip of paper in my letter box.",
        ["What is たら here?", "With something that already happened, たら means “when I did that, I found…”."]
      ),
      line([g.hiruma, g.niTime, g.nimotsu, g.ga, g.kita, g.mitai, "。"], "It looks like a parcel came during the day.", ["What is みたい?", "It shows a guess from what you can see. Here, the slip is the clue."]),
      line(
        [g.denwa, g.deUsing, "「", g.konban, "、", g.mouIchido, g.kitemoraemasuka, "？」", g.toQuote, g.tanonda, "。"],
        "I phoned and asked, “Could you come again this evening?”",
        ["What is てもらえますか?", "“Could I have you do this?” It is a safe, polite way to ask a stranger for a favour."]
      ),
      line([g.hachiji, g.niTime, "、", g.ookii, g.hako, g.ga, g.todoita, "。"], "At eight, a big box arrived."),
      line([g.sugoku, g.omoi, "。", g.hitori, g.ja, g.motenai, "。"], "It’s really heavy. I can’t carry it alone."),
      line(
        [g.tonari, g.no, g.heyaKanji, g.no, g.ken, g.niPerson, "「", g.chotto, g.tetsudattekureru, "？」", g.toQuote, g.tanonda, "。"],
        "I asked Ken in the next room, “Could you help me for a moment?”",
        ["What is てくれる？?", "The same kind of request as in line 3, but for a friend."]
      ),
      line([g.futari, g.deGroup, g.hako, g.wo, g.daidokoro, g.made, g.hakonda, "。"], "The two of us carried the box to the kitchen."),
      line(["「", g.aketemoii, "？」「", g.un, "、", g.ii, g.yo, "。」"], "“Can I open it?” “Yeah, go ahead.”"),
      line(
        [g.nakaKanji, g.wa, g.kome, g.datta, "。", g.haha, g.ga, g.jukkiro, g.moMany, g.okuttekureta, "。"],
        "Inside was rice. My mother had sent me ten whole kilos.",
        ["Why も?", "After a number, も says that it is a lot."]
      ),
      line(["「", g.arigatou, "。", g.oreini, "、", g.onigiri, g.wo, g.tsukuru, g.ne, "。」"], "“Thanks. I’ll make some rice balls as a thank-you.”"),
    ],
    questions: [
      ask("Why didn’t the parcel arrive the first time?", ["It was lost", "Nobody was home", "It was too heavy", "The address was wrong"], 1, "Lines 1 and 2: the writer came home and found a slip, because a parcel had come during the day."),
      ask("What was in the box?", ["Books", "Clothes", "Rice", "Rice balls"], 2, "Line 9 says 中は米だった, inside was rice."),
      ask("How will the writer thank Ken?", ["With money", "With rice balls", "With a letter", "With dinner at a restaurant"], 1, "Line 10 says お礼に、おにぎりを作るね."),
    ],
  },
  {
    id: "story_mochi_rumour",
    level: "N4",
    title: [g.kyou, g.deLimit, g.owari, "？"],
    titleEnglish: "Closing for Good?",
    description: "Bad news about the rice cake shop, and one small word.",
    checkedBy: null,
    lines: [
      line(
        ["「", g.nee, "、", g.ekimae, g.no, g.mochiya, "、", g.kyou, g.deLimit, g.owari, g.nanda, g.tte, "。」", g.toQuote, g.mika, g.ga, g.ittaSay, "。"],
        "“Hey, I heard today is the last day for the rice cake shop by the station,” said Mika.",
        ["What is なんだって?", "It passes on news you heard from someone: “they say that…”."]
      ),
      line(["「", g.e, "、", g.hontou, "？", g.dare, g.ga, g.itteta, g.noAsk, "？」"], "“What, really? Who said so?”"),
      line(["「", g.ken, "。", g.mise, g.no, g.mae, g.no, g.kami, g.niPlace, g.kaitearu, g.tte, "。」"], "“Ken. He said it was written on a sign in front of the shop.”", ["Why end with って?", "It is “he said” in one small word. The verb after it is left out."]),
      line([g.watashiKanji, g.wa, g.ano, g.mise, g.no, g.mochi, g.ga, g.daisukiKanji, g.da, "。", g.suguni, g.hashitte, g.itta, "。"], "I love the rice cakes at that shop. I ran there right away."),
      line([g.mise, g.no, g.mae, g.niPlace, "、", g.hontouni, g.kami, g.ga, g.atta, "。「", g.kyou, g.wa, g.owarimashita, "。」"], "There really was a sign in front of the shop. “We have finished for today.”"),
      line(["「", g.sumimasen, "、", g.mise, "、", g.yamechau, g.ndesu, g.ka, "？」", g.toQuote, g.mise, g.no, g.obaasan, g.niPerson, g.kiita, "。"], "“Excuse me, are you closing down?” I asked the old woman in the shop."),
      line([g.obaasan, g.wa, g.waratta, "。「", g.yamenai, g.yo, "。", g.kyou, g.no, g.mochi, g.ga, "、", g.mou, g.zenbu, g.ureta, g.noAsk, "。」"], "She laughed. “We’re not closing. Today’s rice cakes have all sold out, that’s all.”"),
      line(
        [g.kami, g.no, g.ji, g.wa, "「", g.kyou, g.deLimit, "」", g.janakute, "、「", g.kyou, g.wa, "」", g.datta, "。"],
        "The sign didn’t say きょうで. It said きょうは.",
        ["One small word", "きょうで おわり means today is the last day. きょうは おわり only means finished for today."]
      ),
      line([g.ken, g.niPerson, g.iwanakya, "。"], "I have to tell Ken."),
      line([g.ashita, g.wa, "、", g.hayakuEarly, g.ikou, "。"], "Tomorrow, I’ll go early."),
    ],
    questions: [
      ask("What did Mika hear?", ["The shop was moving", "The shop was closing for good", "The shop had a sale", "The shop was new"], 1, "Line 1 says きょうで終わりなんだって, today is its last day."),
      ask("What had really happened?", ["The shop had sold out", "The owner was ill", "It was a holiday", "The shop had moved"], 0, "In line 7 the owner says もう全部売れたの, it has all sold."),
      ask("Who misread the sign?", ["Mika", "Ken", "The writer", "The old woman"], 1, "In line 3 Mika heard it from Ken, who had read the sign."),
    ],
  },
  {
    id: "story_balcony_bird",
    level: "N4",
    title: [g.beranda, g.no, g.tori],
    titleEnglish: "The Bird on the Balcony",
    description: "A strange sound outside the window, early in the morning.",
    checkedBy: null,
    lines: [
      line(
        [g.asahayaku, "、", g.mado, g.no, g.soto, g.de, g.henna, g.oto, g.ga, g.shitaSound, "。"],
        "Early in the morning, there was a strange sound outside the window.",
        ["Why がした?", "Sounds, smells and tastes use がする, “there is a sound of…”."]
      ),
      line(
        ["「", g.nan, g.no, g.oto, g.kana, "。", g.nekoKanji, g.kamoshirenai, "。」"],
        "“I wonder what that is. It might be a cat.”",
        ["How sure is かもしれない?", "About half sure. Friends shorten it to かも."]
      ),
      line([g.sotto, g.kaaten, g.wo, g.aketa, "。"], "I opened the curtain without a sound."),
      line(
        [g.chairoppoi, g.chiisai, g.tori, g.ga, "、", g.eda, g.wo, g.hakondeta, "。"],
        "A small, brownish bird was carrying a twig.",
        ["What is っぽい?", "“-ish”. The writer is not saying that it is exactly brown."]
      ),
      line(["「", g.su, g.wo, g.tsukutteru, g.mitai, "。」", g.toQuote, g.imouto, g.ga, g.ittaSay, "。"], "“It looks like it’s building a nest,” said my little sister."),
      line(["「", g.jaa, "、", g.mousugu, g.tamago, g.wo, g.umu, g.kamo, g.ne, "。」"], "“Then maybe it’ll lay eggs soon.”"),
      line(
        [g.shibaraku, "、", g.sentakumono, g.wa, g.heyaKanji, g.no, g.nakaKanji, g.niGoal, g.hosou, g.kana, "。"],
        "Maybe I’ll dry my laundry inside for a while.",
        ["What is おうかな?", "“Maybe I’ll…”. You say it while you are still making up your mind."]
      ),
      line([g.ikkagetsugo, "、", g.chiisai, g.koe, g.ga, g.kikoeta, "。「", g.umareta, g.mitai, "！」"], "One month later, we heard tiny voices. “It looks like they’ve hatched!”"),
      line(
        [g.beranda, g.wa, g.mou, "、", g.tori, g.no, g.heyaKanji, g.da, g.toQuote, g.omou, "。"],
        "I think the balcony is the birds’ room now.",
        ["Why だと?", "Before とおもう, use the casual form: だ, not です."]
      ),
    ],
    questions: [
      ask("What made the sound?", ["A cat", "A bird", "The wind", "The neighbour"], 1, "Line 4 says 小さい鳥が、枝を運んでた."),
      ask("Where will the writer dry the laundry?", ["On the balcony", "Inside", "At a shop", "At a friend’s place"], 1, "Line 7 says 部屋の中に干そうかな."),
      ask("What happened a month later?", ["The bird left", "The nest fell", "The eggs hatched", "A cat came"], 2, "Line 8 says 生まれたみたい, it looks like they were born."),
    ],
  },
  {
    id: "story_spicy_curry",
    level: "N4",
    title: [g.ichiban, g.karai, g.karee],
    titleEnglish: "The Hottest Curry",
    description: "Lunch with Yuki, who says everything is fine.",
    checkedBy: null,
    lines: [
      line([g.hiruyasumi, "、", g.yuki, g.toWith, g.atarashii, g.kareeya, g.niGoal, g.haitta, "。"], "On our lunch break, Yuki and I went into a new curry restaurant."),
      line(
        ["「", g.watashiKanji, "、", g.ichiban, g.karai, g.noOne, g.niChoose, g.suru, "。」", g.toQuote, g.yuki, g.ga, g.ittaSay, "。"],
        "“I’ll have the hottest one,” said Yuki.",
        ["Why の?", "It stands for カレー, so Yuki need not say it again: “the hottest one”."]
      ),
      line(
        ["「", g.e, "、", g.daijoubu, "？", g.mae, g.mo, g.naiteta, g.jan, "。」"],
        "“What, are you sure? You were crying last time too!”",
        ["What is じゃん?", "It says “you know this as well as I do”. Only with friends."]
      ),
      line(["「", g.kyou, g.wa, g.daijoubu, g.da, g.mon, "。」"], "“I’ll be fine today!”", ["What is もん?", "It gives a reason in a slightly childish way, as if someone had told you off."]),
      line([g.gofungo, "、", g.yuki, g.no, g.kao, g.wa, g.makka, g.datta, "。"], "Five minutes later, Yuki’s face was bright red."),
      line(
        ["「", g.karai, g.ndesho, "？」「", g.uun, "、", g.atsui, g.nda, g.yo, "。」"],
        "“It’s hot, isn’t it?” “No, it’s the room that’s hot.”",
        ["Two kinds of hot", "English has one word, Japanese has two. からい is hot like chilli. あつい is hot like summer."]
      ),
      line([g.tenin, g.san, g.ga, g.mizu, g.wo, g.mottekitekureta, "。"], "The waiter brought us some water."),
      line([g.yuki, g.wa, g.mizu, g.wo, g.sanbai, g.moMany, g.nonda, "。"], "Yuki drank three whole glasses."),
      line(["「", g.yappari, g.karai, g.ndesho, "？」「", g.un, "。", g.demo, "、", g.oishii, g.nda, g.mon, "。」"], "“It is spicy after all, right?” “Yeah. But it’s so good!”"),
    ],
    questions: [
      ask("Which curry did Yuki order?", ["The mildest", "The hottest", "The cheapest", "The newest"], 1, "Line 2 says 一番からいのにする."),
      ask("What did Yuki first say was the problem?", ["The room was hot", "The water was cold", "The curry was old", "There was too much rice"], 0, "In line 6 Yuki says 暑い, which is about the air and not the food."),
      ask("How much water did Yuki drink?", ["One glass", "Two glasses", "Three glasses", "None"], 2, "Line 8 says 水を三杯も飲んだ."),
    ],
  },
  {
    id: "story_first_book",
    level: "N4",
    title: [g.hajimete, g.no, g.hon],
    titleEnglish: "My First Book",
    description: "Finding a first book to read in Japanese.",
    checkedBy: null,
    lines: [
      line(
        [g.nihongoKanji, g.no, g.hon, g.wo, g.yonda, g.koto, g.ga, g.nai, "。"],
        "I have never read a book in Japanese.",
        ["How does “never” work?", "Past verb + ことがある means you have done it before. With ない, you never have."]
      ),
      line([g.itsuka, g.yondemitai, g.kedo, "、", g.muzukashisou, g.da, "。"], "I’d like to try one day, but it looks difficult."),
      line([g.ekimae, g.no, g.honya, g.de, "、", g.tenin, g.san, g.niPerson, g.kiitemita, "。"], "At the bookshop by the station, I tried asking the assistant.", ["What is てみた?", "“Did it to see how it would go.” みる means “see” here too."]),
      line(
        ["「", g.nihongoKanji, g.wo, g.benkyoushiteru, g.ndesu, g.gaBut, "、", g.donna, g.hon, g.ga, g.ii, g.desu, g.ka, "？」"],
        "“I’m studying Japanese. What kind of book would be good?”",
        ["Why んですが?", "It gives the background first, so that the question does not come out of nowhere."]
      ),
      line(
        ["「", g.sorenara, "、", g.kono, g.ehon, g.wo, g.yondemitara, g.dou, g.desu, g.ka, "？」"],
        "“In that case, why not try reading this picture book?”",
        ["What is たらどうですか?", "“How would it be if you…?” It suggests something without pushing."]
      ),
      line([g.nekoKanji, g.no, g.hon, g.datta, "。", g.kanji, g.no, g.ue, g.niPlace, "、", g.chiisai, g.hiragana, g.ga, g.tsuiteru, "。"], "It was a book about a cat. There are small hiragana above the kanji."),
      line([g.kaerino, g.densha, g.de, "、", g.saisho, g.no, g.peeji, g.wo, g.hiraita, "。"], "On the train home, I opened the first page."),
      line([g.shiranai, g.kotoba, g.mo, g.atta, g.kedo, "、", g.saigo, g.made, g.yometa, "。"], "There were words I didn’t know, but I managed to read to the end."),
      line([g.saigo, g.made, g.yondara, "、", g.chotto, g.naichatta, "。"], "When I got to the end, I cried a little."),
      line([g.tsugi, g.wa, g.nani, g.wo, g.yomou, g.kana, "。"], "I wonder what I should read next."),
    ],
    questions: [
      ask("Had the writer read a book in Japanese before?", ["Yes, one", "Yes, many", "No, never", "Only at school"], 2, "Line 1 says 読んだことがない, have never read."),
      ask("What helped with the kanji?", ["A dictionary", "Small hiragana above them", "The pictures", "The assistant"], 1, "Line 6 says 漢字の上に、小さいひらがながついてる."),
      ask("How did it go?", ["The writer gave up", "The writer read it all", "The writer fell asleep", "The writer lost the book"], 1, "Line 8 says 最後まで読めた, managed to read to the end."),
    ],
  },
  {
    id: "story_wrong_train",
    level: "N4",
    title: [g.umi, g.niGoal, g.tsuita, g.hi],
    titleEnglish: "The Day I Ended Up at the Sea",
    description: "The wrong train, and the best day of the summer.",
    checkedBy: null,
    lines: [
      line([g.kyonen, g.no, g.natsu, "、", g.densha, g.wo, g.machigaeta, "。"], "Last summer, I took the wrong train."),
      line(
        [g.ken, g.niPerson, g.auKanji, g.karaBecause, "、", g.isoideta, g.nda, "。"],
        "I was meeting Ken, so I was in a hurry.",
        ["Where does から go?", "After the reason. English puts “because” before it."]
      ),
      line([g.choudo, g.kita, g.densha, g.niGoal, g.notta, "。", g.sorede, "、", g.suguni, g.nechatta, "。"], "I got on a train that had just come in. And then I fell asleep right away."),
      line([g.okitara, "、", g.shiranai, g.eki, g.datta, "。"], "When I woke up, I was at a station I didn’t know."),
      line([g.mado, g.no, g.soto, g.niPlace, "、", g.umi, g.ga, g.mieta, "。"], "Outside the window, I could see the sea."),
      line(
        [g.ken, g.niPerson, g.denwa, g.shita, "。「", g.gomen, "、", g.ima, "、", g.umi, g.niPlace, g.iruThere, g.nda, g.kedo, "。」"],
        "I called Ken. “Sorry, I’m at the sea right now…”",
        ["Why stop at けど?", "It leaves the hard part unsaid, and lets the other person answer. It sounds softer than a full stop."]
      ),
      line(["「", g.e, "、", g.umi, "？」", g.ken, g.wa, g.waratta, "。"], "“What, the sea?” Ken laughed."),
      line(
        ["「", g.jaa, "、", g.socchi, g.niGoal, g.iku, g.yo, "。", g.tenki, g.mo, g.ii, g.shi, "。」"],
        "“Then I’ll come to you. The weather’s good, too.”",
        ["Why is the reason last?", "In speech people often add it afterwards. し says that it is one reason among others."]
      ),
      line([g.sorekara, "、", g.futari, g.deGroup, g.umi, g.no, g.soba, g.wo, g.aruite, "、", g.aisu, g.toka, g.yakisoba, g.toka, g.tabeta, "。"], "After that, the two of us walked by the sea and ate ice cream, fried noodles and so on."),
      line(
        [g.watashiKanji, g.wa, g.machigaetebakkari, g.da, g.kedo, "、", g.ano, g.hi, g.wa, g.machigaete, g.yokatta, "。"],
        "I’m always getting things wrong, but that day, I’m glad I did.",
        ["What is てよかった?", "“I’m glad that…”. Put what happened in the て form, then よかった."]
      ),
    ],
    questions: [
      ask("Why was the writer in a hurry?", ["Late for work", "Meeting Ken", "Going to the sea", "The last train was leaving"], 1, "Line 2 says ケンに会うから、急いでたんだ."),
      ask("What happened on the train?", ["The writer lost a bag", "The writer met Ken", "The writer fell asleep", "The train stopped"], 2, "Line 3 says すぐに寝ちゃった."),
      ask("What did Ken do?", ["Got angry", "Went home", "Came to the sea", "Waited at the station"], 2, "In line 8 Ken says そっちに行くよ, I’ll come to you."),
    ],
  },
];
