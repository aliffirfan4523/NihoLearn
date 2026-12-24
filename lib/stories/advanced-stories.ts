import { g } from "./glossary";
import type { Story } from "./model";
import { ask, line } from "./write";

// Written by Claude. N2 reads like a column or an essay, N1 also has formal notices, proverbs and literary turns.
// None of them has been checked by a fluent speaker yet.

export const advancedStories: Story[] = [
  // ─── N2 ────────────────────────────────────────────────────────────
  {
    id: "story_robot_waiter",
    level: "N2",
    title: [g.nekoKanji, g.no, g.kao, g.no, g.robotto],
    titleEnglish: "The Robot with a Cat’s Face",
    description: "A machine brings the food, and someone says thank you to it.",
    checkedBy: null,
    lines: [
      line(
        [g.kinjo, g.no, g.famiresu, g.niPlace, "、", g.nekoKanji, g.no, g.kao, g.wo, g.shita, g.robotto, g.ga, g.dounyuusareta, "。"],
        "A robot with a cat’s face was introduced at the family restaurant near my home.",
        ["Why 顔をした?", "〜をしている describes how something looks. Before a noun it becomes 〜をした: “with a cat’s face”."]
      ),
      line(
        [g.hitode, g.ga, g.tarinai, g.ijou, "、", g.shikataganai, g.toQuote, g.atama, g.de, g.wa, g.wakatteiru, "。"],
        "In my head I understand that it can’t be helped, now that there aren’t enough staff.",
        ["What is 以上?", "“Since that is so.” What follows is the natural or necessary result: a duty, a decision or an acceptance."]
      ),
      line([g.tohaie, "、", g.hito, g.no, g.atatakami, g.ga, g.ushinawareteiku, g.youde, "、", g.sukoshi, g.sabishikatta, "。"], "Even so, it felt as if human warmth was slipping away, and I was a little sad."),
      line([g.aruhi, "、", g.tonari2, g.no, g.seki, g.niPlace, "、", g.mago, g.wo, g.tsureta, g.obaasan, g.ga, g.suwatta, "。"], "One day, an old woman with her grandchild sat down at the next table."),
      line([g.robotto, g.ga, g.ryouri, g.wo, g.hakondekuruto, "、", g.obaasan, g.wa, "「", g.gokurousama, "」", g.toQuote, g.fukaku, g.atama, g.wo, g.sageta, "。"], "When the robot brought the food, the woman bowed deeply and said, “Thank you for your work.”"),
      line(["「", g.kikai, g.niPerson, g.orei, g.wo, g.ittemo, g.imi, g.ga, g.nai, g.yo, "」", g.toQuote, g.mago, g.ga, g.waratta, "。"], "“There’s no point in thanking a machine,” laughed the grandchild."),
      line(["「", g.imi, g.ga, g.aru, g.kadouka, g.no, g.mondai, g.janaino, "。", g.iwanaito, "、", g.watashiKanji, g.ga, g.ochitsukanai, g.dake, "。」"], "“It isn’t a question of whether there’s a point. I just don’t feel right if I don’t say it.”"),
      line([g.sono, g.kotoba, g.wo, g.kiite, "、", g.watashiKanji, g.wa, g.hattoshita, "。"], "Her words brought me up short."),
      line(
        [g.atatakami, g.wo, g.ushinaitsutsuatta, g.noOne, g.wa, "、", g.mise, g.dehanaku, "、", g.watashiKanji, g.no, g.hou, g.datta, g.nokamoshirenai, "。"],
        "Perhaps the one losing its warmth was not the restaurant, but me.",
        ["What is つつある?", "A change that is under way right now. It belongs to writing; in talk people say 〜ていっている or 〜かけている."]
      ),
      line([g.kaerigiwa, "、", g.juudenchuu, g.no, g.robotto, g.niPerson, "「", g.gochisousama, "」", g.toQuote, g.kogoe, g.deUsing, g.ittemita, "。"], "As I left, I tried saying “Thanks for the meal” in a low voice to the robot, which was charging."),
    ],
    questions: [
      ask("Why was the robot brought in?", ["Customers asked for it", "There were not enough staff", "It was cheaper to buy than a cat", "The old staff were rude"], 1, "Line 2 says 人手が足りない以上."),
      ask("Why does the grandmother thank the robot?", ["She thinks it is a person", "She wants to teach it manners", "She would not feel right otherwise", "The staff asked her to"], 2, "Line 7 says 言わないと、私が落ち着かないだけ."),
      ask("What does the writer realise?", ["The writer was the one growing cold", "The restaurant will close", "Robots have feelings", "The food was better before"], 0, "Line 9 says 店ではなく、私のほうだった."),
    ],
  },
  {
    id: "story_last_bath",
    level: "N2",
    title: [g.sentou, g.no, g.saigo, g.no, g.hi],
    titleEnglish: "The Bathhouse’s Last Day",
    description: "Hot water, a faded Mount Fuji, and an owner who never talks.",
    checkedBy: null,
    lines: [
      line([g.hachijuunen, g.tsuzuita, g.sentou, g.ga, "、", g.kongetsuippai, g.deLimit, g.mise, g.wo, g.shimeru, g.kotoninatta, "。"], "A public bath that had lasted eighty years was to close at the end of this month."),
      line(
        [g.nenryouhi, g.wa, g.agaru, g.ippouda, g.shi, "、", g.atowotsugu, g.hito, g.mo, g.inai, g.toiuHear, "。"],
        "They say that fuel only gets more expensive, and there is nobody to take over.",
        ["What is 一方だ?", "After a verb of change, it says the change only goes one way: “it just keeps rising”."]
      ),
      line(
        [g.saigo, g.no, g.hi, "、", g.watashiKanji, g.wa, g.juunenburini, g.noren, g.wo, g.kugutta, "。"],
        "On the last day, I went in under its curtain for the first time in ten years.",
        ["Under the curtain", "A のれん hangs in the doorway of a shop that is open. のれんをくぐる is a way to say “enter the shop”."]
      ),
      line([g.bandai, g.niPlace, g.wa, "、", g.aikawarazu, g.mukuchina, g.shujin, g.ga, g.suwatteita, "。"], "At the front desk sat the owner, who was as silent as ever."),
      line([g.yu, g.wa, g.mukashi, g.toSame, g.onajiyouni, g.atsuku, "、", g.kabe, g.no, g.fujisan, g.dake, g.ga, g.iroaseteita, "。"], "The water was as hot as it used to be; only the Mount Fuji on the wall had faded."),
      line(
        [g.shiranai, g.monodoushi, g.ga, "、", g.nagoriwooshimu, g.kanoyouni, "、", g.nakanaka, g.agaroutoshinakatta, "。"],
        "As if sad to part with it, people who didn’t know each other were slow to get out of the bath.",
        ["What is かのように?", "“As if.” It compares things with something that is not certain, or not true."]
      ),
      line([g.shujin, g.wa, "、", g.kaeru, g.kyaku, g.no, g.hitorihitori, g.niPerson, "、", g.furui, g.gesokufuda, g.wo, g.tewatashiteita, "。"], "As people left, the owner was handing each of them an old shoe-locker tag."),
      line(
        ["「", g.motteitemo, g.shouganai, g.darou, g.gaObject, "、", g.suterunisuterarenakute, g.ne, "。」"],
        "“It’s no use to you, I suppose, but I couldn’t bring myself to throw them out.”",
        ["What is 捨てるに捨てられない?", "The same verb twice, the second time as “cannot”: you want to, but something holds you back."]
      ),
      line([g.sore, g.ga, "、", g.ano, g.shujin, g.karaFrom, g.kiita, "、", g.saishodesaigono, g.nagai, g.kotoba, g.datta, "。"], "It was the first and last long sentence I ever heard from that owner."),
      line([g.watashiKanji, g.no, g.fuda, g.no, g.bangou, g.wa, "、", g.guuzennimo, "、", g.kodomonokoro, g.itsumo, g.erandeita, g.nanaban, g.datta, "。"], "By chance, the number on my tag was seven, the one I always used to choose as a child."),
    ],
    questions: [
      ask("Why is the bathhouse closing?", ["The building burned down", "Fuel costs keep rising and nobody will take over", "The owner is moving to Mount Fuji", "A new bath opened nearby"], 1, "Line 2 says 燃料費は上がる一方だし、跡を継ぐ人もいない."),
      ask("What did the owner give each customer?", ["A towel", "A photo of the bath", "An old shoe-locker tag", "A free ticket"], 2, "Line 7 says 古い下足札を手渡していた."),
      ask("What was special about the writer’s tag?", ["It was made of gold", "It had the number the writer chose as a child", "It had the owner’s name on it", "It was the last one"], 1, "Line 10 says 子供のころいつも選んでいた七番だった."),
    ],
  },
  {
    id: "story_power_cut",
    level: "N2",
    title: [g.teiden, g.no, g.gogo],
    titleEnglish: "The Afternoon the Power Went Out",
    description: "No screens, no slides, and suddenly everyone has something to say.",
    checkedBy: null,
    lines: [
      line([g.kaigi, g.no, g.saichuuni, "、", g.totsuzen, "、", g.kaishajuu, g.no, g.denki, g.ga, g.kieta, "。"], "In the middle of a meeting, the lights suddenly went out all over the office."),
      line(
        [g.pasokon, g.ga, g.tsukaenai, g.kotoniha, "、", g.shigotoninaranai, "。"],
        "Unless we can use our computers, we can’t get any work done.",
        ["What is ないことには?", "“Unless.” The first thing has to happen, or the second is impossible. The sentence always ends in a “not”."]
      ),
      line([g.fukkyuu, g.no, g.mitooshi, g.wa, g.tatteinai, g.toQuote, "、", g.kanrigaisha, g.karaFrom, g.renraku, g.ga, g.atta, "。"], "The building’s managers let us know that they could not say when it would be back."),
      line([g.yamuwoezu, "、", g.watashitachi, g.wa, g.madogiwa, g.niPlace, g.atsumatte, "、", g.hinohikari, g.no, g.under, g.de, g.hanashihajimeta, "。"], "Having no choice, we gathered by the window and began to talk in the daylight."),
      line([g.shiryou, g.mo, g.gurafu, g.mo, g.nai, g.kaigi, g.wa, "、", g.igainimo, "、", g.itsumo, g.yori, g.zutto, g.kappatsudatta, "。"], "Surprisingly, the meeting without handouts or graphs was much livelier than usual."),
      line([g.fudan, g.wa, g.damatteiru, g.shinjin, g.ga, "、", g.omoikitte, g.jibun, g.no, g.an, g.wo, g.kuchinishita, "。"], "A new colleague, who usually says nothing, took the plunge and voiced an idea."),
      line(
        [g.sore, g.wokikkakeni, "、", g.tsugikaratsugiheto, g.aidea, g.ga, g.detekita, "。"],
        "That set things off, and ideas came one after another.",
        ["What is をきっかけに?", "“With that as the trigger.” Something small starts something bigger."]
      ),
      line([g.ichijikango, g.niTime, g.akari, g.ga, g.tsuitatoki, "、", g.dareka, g.ga, "「", g.mousukoshi, g.dake, g.keshiteokimasenka, "」", g.toQuote, g.ittaSay, "。"], "When the lights came back an hour later, someone said, “Shall we leave them off a little longer?”"),
      line([g.soreirai, "、", g.uchinobu, g.de, g.wa, "、", g.tsukiniichido, "、", g.wazato, "「", g.teiden, "」", g.no, g.hi, g.wo, g.mouketeiru, "。"], "Since then, our department has had a deliberate “power cut” day once a month."),
    ],
    questions: [
      ask("Why did they move to the window?", ["It was too hot", "To watch the street", "For light, since the power was out", "To get a better phone signal"], 2, "Line 4 says 窓際に集まって、日の光の下で話し始めた."),
      ask("What started the flow of ideas?", ["A new colleague spoke up", "The boss gave a speech", "Someone found a torch", "A graph on the wall"], 0, "Line 6 says 新人が、思い切って自分の案を口にした."),
      ask("What does the department do now?", ["It has banned computers", "It has moved offices", "It holds a “power cut” day once a month", "It meets every morning"], 2, "Line 9 says 月に一度、わざと."),
    ],
  },
  {
    id: "story_short_speech",
    level: "N2",
    title: [g.mijikasugiru, g.supiichi],
    titleEnglish: "A Very Short Speech",
    description: "Three pages of notes, left on the desk at home.",
    checkedBy: null,
    lines: [
      line([g.shinyuu, g.no, g.kekkonshiki, g.de, "、", g.supiichi, g.wo, g.tanomareta, "。"], "I was asked to give a speech at my best friend’s wedding."),
      line(
        [g.hikiuketa, g.karaniha, "、", g.kandoutekina, g.hanashi, g.wo, g.shinakerebanaranai, "。"],
        "Now that I had said yes, I had to say something moving.",
        ["What is からには?", "“Now that.” You have taken something on, so you mean to see it through."]
      ),
      line([g.ikkagetsu, g.moMany, g.kakete, "、", g.sanmai, g.monoAll, g.genkou, g.wo, g.kakiageta, "。"], "I spent a whole month on it and finished a script of all of three pages."),
      line([g.tokoroga, "、", g.toujitsu, g.niResult, g.natte, "、", g.genkou, g.wo, g.ieKanji, g.niPlace, g.wasuretekita, g.kotoFact, g.niMatch, g.kigatsuita, "。"], "But on the day itself, I realised I had left the script at home."),
      line(
        [g.maiku, g.no, g.mae, g.niPlace, g.tatta, g.totan, "、", g.atama, g.no, g.nakaKanji, g.ga, g.masshironi, g.natta, "。"],
        "The moment I stood in front of the microphone, my mind went blank.",
        ["What is たとたん?", "“The very moment that.” What follows comes as a surprise, so it is not used for something you planned."]
      ),
      line(
        [g.sanzan, g.mayotta, g.ageku, "、", g.kuchi, g.karaFrom, g.deta, g.noOne, g.wa, "、「", g.koitsu, g.wa, "、", g.iiyatsu, g.desu, "」", g.no, g.hitokoto, g.dake, g.datta, "。"],
        "After much agonising, all that came out of my mouth was, “This guy is a good guy.”",
        ["What is あげく?", "“After all that, in the end…” It comes after a long struggle, and the result is usually a poor one."]
      ),
      line([g.kaijou, g.wa, g.isshun, g.shizumarikaeri, "、", g.tsugi, g.no, g.shunkan, "、", g.ookina, g.hakushu, g.niBy, g.tsutsumareta, "。"], "The hall fell silent for a moment, and the next, it was filled with loud applause."),
      line([g.shinyuu, g.hatoiuto, "、", g.naiteirunoka, g.waratteirunoka, g.wakaranai2, g.kao, g.wo, g.shiteita, "。"], "As for my friend, it was hard to tell from his face whether he was crying or laughing."),
      line(["「", g.areThat, g.ijouno, g.supiichi, g.wa, g.nakatta, g.yo, "」", g.toQuote, "、", g.imademo, g.autabini, g.iwareru, "。"], "“There couldn’t have been a better speech,” he still tells me every time we meet."),
      line([g.hikidashi, g.niPlace, g.nemutteiru, g.genkou, g.no, g.kotoAbout, g.wa, "、", g.imadani, g.iezuniiru, "。"], "I still haven’t been able to tell him about the script asleep in my drawer."),
    ],
    questions: [
      ask("What went wrong on the day?", ["The microphone broke", "The writer left the script at home", "The writer arrived late", "The wedding was moved"], 1, "Line 4 says 原稿を家に忘れてきた."),
      ask("How did the guests react?", ["They laughed at the writer", "They left", "They were silent, then clapped loudly", "They asked for more"], 2, "Line 7 says 大きな拍手に包まれた."),
      ask("What does the friend still not know?", ["That there was a three-page script", "That the writer was nervous", "That the speech was short", "That the writer cried"], 0, "Line 10 says 原稿のことは、いまだに言えずにいる."),
    ],
  },
  {
    id: "story_unopened_box",
    level: "N2",
    title: [g.akenai, g.hako],
    titleEnglish: "The Box Nobody Opens",
    description: "It has moved house with them every time. What is in it?",
    checkedBy: null,
    lines: [
      line([g.hikkoshi, g.notabini, "、", g.kanarazu, g.tsuitekuru, g.danboorubako, g.ga, g.aru, "。"], "There is a cardboard box that comes along every time we move."),
      line([g.nakaKanji, g.niPlace, g.nani, g.ga, g.haitteirunoka, "、", g.mohaya, g.watashiKanji, g.niPerson, g.mo, g.tsuma, g.niPerson, g.mo, g.wakaranai2, "。"], "By now neither my wife nor I know what is in it."),
      line(
        [g.gonen, g.moMany, g.aketeinai, g.toiukotoha, "、", g.hitsuyou, g.ga, g.nai, g.toiukoto, g.nihokanaranai, "。"],
        "If we haven’t opened it in five years, that can only mean we don’t need it.",
        ["What is にほかならない?", "“It is nothing other than this.” A firm way to state what something really is, used in writing."]
      ),
      line([g.sokode, "、", g.kondo, g.koso, g.nakaKanji, g.wo, g.mizuni, g.suteyou, g.toQuote, g.kimeta, "。"], "So we decided that this time we would throw it out without looking inside."),
      line([g.tokoroga, "、", g.izatonaruto, "、", g.futaritomo, g.gomiokiba, g.no, g.mae, g.de, g.ashigatomatteshimatta, "。"], "But when it came to it, we both stopped short in front of the rubbish area."),
      line(["「", g.daijina, g.monoKana, g.dattara, "、", g.dousuru, "？」"], "“What if it’s something important?”"),
      line(
        ["「", g.akeruIf, "、", g.suterarenakunaru, g.nikimatteru, g.yo, "。」"],
        "“If we open it, we’re bound to end up keeping it.”",
        ["What is に決まっている?", "“It is certain to be so.” The speaker has no proof, but no doubt either."]
      ),
      line([g.kekkyoku, "、", g.hako, g.wa, g.atarashii, g.ieKanji, g.no, g.oshiire, g.niPlace, g.osamatta, "。"], "In the end, the box settled into the closet of our new home."),
      line([g.kono, g.ieKanji, g.wo, g.derutokimo, "、", g.kitto, g.onaji, g.kaiwa, g.wo, g.suru, g.kotoninaru, g.darou, "。"], "When we leave this home too, we will surely end up having the same conversation."),
      line(
        [g.moshikasuruto, "、", g.ano, g.hako, g.niPlace, g.haitteiru, g.noOne, g.wa, "、", g.watashitachi, g.no, g.yuujuufudan, g.sonomono, g.nanokamoshirenai, "。"],
        "Maybe what is in that box is our own indecision itself.",
        ["What is そのもの?", "“Itself.” It says the thing is not like indecision, it is indecision."]
      ),
    ],
    questions: [
      ask("How long has the box stayed closed?", ["Five months", "One year", "Five years", "Fifteen years"], 2, "Line 3 says 五年も開けていない."),
      ask("Why didn’t they throw it out?", ["It was too heavy", "They feared it might hold something important", "The rubbish area was closed", "A neighbour wanted it"], 1, "Line 6 says 大事なものだったら、どうする."),
      ask("Where is the box now?", ["In the closet of the new home", "In the rubbish", "At the wife’s parents’ house", "In the old flat"], 0, "Line 8 says 新しい家の押し入れに収まった."),
    ],
  },
  {
    id: "story_giving_seat",
    level: "N2",
    title: [g.sekiwoyuzuru, g.toiukoto],
    titleEnglish: "Giving Up a Seat",
    description: "A kind offer, refused. Then the same thing from the other side.",
    checkedBy: null,
    lines: [
      line([g.senjitsu, "、", g.densha, g.de, g.kourei, g.no, g.dansei, g.niPerson, g.sekiwoyuzuroutoshite, "、", g.kotowarareta, "。"], "The other day, I tried to give up my seat to an elderly man on the train, and was turned down."),
      line(["「", g.mada, g.sonna, g.toshi, g.janaiQ, "」", g.toQuote, "、", g.dansei, g.wa, g.fukigensouni, g.ittaSay, "。"], "“I’m not that old yet,” he said, sounding displeased."),
      line(
        [g.shinsetsu, g.no, g.tsumori, g.datta, g.dakeni, "、", g.shokku, g.wa, g.ookikatta, "。"],
        "It was a shock, all the more because I had meant to be kind.",
        ["What is だけに?", "“All the more because.” The reason makes the result stronger than it would otherwise be."]
      ),
      line([g.sorekaratoiumono, "、", g.seki, g.wo, g.tatsubekika, g.mayotteha, "、", g.netafuri, g.wo, g.suru, g.youninatta, "。"], "Ever since, I kept wavering over whether to stand up, and then pretending to be asleep."),
      line([g.tokoroga, g.senshuu, "、", g.ashi, g.wo, g.kegashite, "、", g.kondo, g.wa, g.watashiKanji, g.ga, g.yuzurareru, g.gawa, g.niResult, g.natta, "。"], "But last week I hurt my leg, and this time I was the one being offered a seat."),
      line([g.koukousei, g.niBy, "「", g.douzo, "」", g.toQuote, g.iware, "、", g.tossani, "「", g.daijoubu2, g.desu, "」", g.toQuote, g.kotaeteshimatta, "。"], "A high school student said “Please, sit down”, and before I could think, I answered, “I’m fine.”"),
      line(
        [g.hazukashisa, g.noamari, "、", g.sunaoni, "「", g.arigatou, "」", g.toQuote, g.ienakatta, g.nodearu, "。"],
        "I was so embarrassed that I couldn’t simply say “thank you”.",
        ["What is のあまり?", "“From too much of it.” A strong feeling makes someone do something they would not normally do."]
      ),
      line(
        [g.ano, g.dansei, g.mo, "、", g.okotteita, g.tohakagiranai, "。"],
        "That man may not have been angry, either.",
        ["What is とは限らない?", "“Not necessarily.” What everyone would assume is not always true."]
      ),
      line([g.kotowarareruno, g.wo, g.osorete, g.nanimoshinai, g.yori, g.wa, "、", g.kotowarareru, g.hou, g.ga, g.zutto, g.ii, "。"], "It is far better to be turned down than to do nothing for fear of it."),
      line([g.kega, g.ga, g.naottara, "、", g.mata, g.mayowazu, g.tatsu, g.tsumori, g.da, "。"], "Once my leg has healed, I mean to stand up without hesitating again."),
    ],
    questions: [
      ask("How did the man react to the offer?", ["He thanked the writer", "He said he was not that old", "He got off the train", "He fell asleep"], 1, "Line 2 says まだそんな年じゃない."),
      ask("Why did the writer refuse the student’s seat?", ["The leg no longer hurt", "The writer was getting off", "The writer was embarrassed", "The student looked tired"], 2, "Line 7 says 恥ずかしさのあまり."),
      ask("What does the writer decide?", ["To keep offering, even if people refuse", "To stop taking the train", "To pretend to sleep", "To write to the man"], 0, "Line 10 says また迷わず立つつもりだ."),
    ],
  },

  // ─── N1 ────────────────────────────────────────────────────────────
  {
    id: "story_closing_notice",
    level: "N1",
    title: [g.heiten, g.no, g.oshirase],
    titleEnglish: "Notice of Closing",
    description: "A very polite sheet of paper on the door of an old bookshop.",
    checkedBy: null,
    lines: [
      line(
        [g.heiso, g.wa, g.touten, g.wo, g.goriyouitadaki, "、", g.makotoni, g.arigatougozaimasu, "。"],
        "Thank you very much for your continued custom at our shop.",
        ["Written to customers", "Notices like this have set phrases. 平素は…ありがとうございます opens thousands of them, and nobody says it aloud to a friend."]
      ),
      line(
        [g.sate, "、", g.totsuzen, g.dehagozaimasuga, "、", g.touten, g.wa, g.sangatsumatsujitsu, g.womochimashite, "、", g.heiten, g.saseteitadaku, g.hakobitonarimashita, "。"],
        "We are sorry to tell you so suddenly that, as of the last day of March, we will be closing.",
        ["What is をもちまして?", "The formal をもって, made more polite. It marks the point at which something ends."]
      ),
      line(
        [g.shouwa, g.no, g.sougyouirai, "、", g.furuhon, g.hitosujini, g.itonande, g.mairimashita, g.gaObject, "、", g.tenshu, g.no, g.kourei, g.nitomonai, "、", g.yamunaku, g.ketsudanshita, g.shidaidegozaimasu, "。"],
        "Since we opened in the Showa era we have dealt in nothing but second-hand books, but owing to the owner’s advanced age, we have had to come to this decision.",
        ["What is 次第でございます?", "The very formal end of an explanation: “this is how it came about”."]
      ),
      line(
        [g.yonjuunen, g.monoAll, g.nagakiniwatari, g.tsuzukete, g.koraremashita, g.nomo, "、", g.hitoeni, g.minasama, g.no, g.goaiko, g.notamamono, g.toQuote, "、", g.kokoroyori, g.kanshamoushiagemasu, "。"],
        "That we could go on for as long as forty years is due entirely to your kind support, and we thank you from the heart.",
        ["ひとえに … のたまもの", "たまもの is a gift. “This is purely the gift of your support” is a set way to give others the credit."]
      ),
      line([g.tsukimashiteha, "、", g.heiten, g.made, g.no, g.aida, "、", g.tennai, g.no, g.hon, g.wo, g.subete, g.hangaku, g.nite, g.goteikyouitashimasu, "。"], "We will therefore offer every book in the shop at half price until we close."),
      line(
        [g.nao, "、", g.tebanasu, g.nishinobinai, g.hon, g.mo, g.suusatsu, g.gozaimasu, g.gaObject, "、", g.doushitemo, g.toossharu, g.kata, g.wa, g.gosoudankudasai, "。"],
        "There are also a few books that the owner cannot bear to part with, but if you must have one, please ask.",
        ["What is に忍びない?", "“Cannot bear to.” It would hurt too much to do it."]
      ),
      line([g.mata, "、", g.kanbanneko, g.no, g.kuro, g.nitsukimashiteha, "、", g.hibaihin, g.degozaimasu, "。"], "As for Kuro, the shop cat, he is not for sale."),
      line([g.sono, g.under, g.niPlace, "、", g.tegaki, g.deUsing, g.kou, g.kakitashiteatta, "。"], "Below that, someone had added by hand:"),
      line(["「", g.kuro, g.wa, "、", g.watashiKanji, g.toWith, g.isshoniKanji, g.intaishimasu, "。", g.douzo, g.goshinpainaku, "。」"], "“Kuro will be retiring together with me. Please don’t worry.”"),
    ],
    questions: [
      ask("Why is the shop closing?", ["The rent went up", "The owner is getting old", "Nobody reads any more", "The building is being pulled down"], 1, "Line 3 says 店主の高齢に伴い."),
      ask("What happens until the shop closes?", ["All books are half price", "The shop opens only at night", "Books are given away", "Only members may enter"], 0, "Line 5 says 店内の本をすべて半額にてご提供いたします."),
      ask("What will happen to the cat?", ["It is for sale", "A customer will take it", "It will go with the owner", "It will stay in the building"], 2, "Line 9 says 私と一緒に引退します."),
    ],
  },
  {
    id: "story_stopped_watch",
    level: "N1",
    title: [g.tomatta, g.tokei],
    titleEnglish: "The Stopped Watch",
    description: "An old craftsman reads a father’s habits from the wear on a gear.",
    checkedBy: null,
    lines: [
      line([g.chichi, g.no, g.katami, g.no, g.udedokei, g.ga, "、", g.aruasa, g.pitarito, g.tomatta, "。"], "One morning, the watch my late father left me stopped dead."),
      line(
        [g.shuuri, g.niPurpose, g.dasounimo, "、", g.dono, g.mise, g.de, g.mo, "「", g.buhin, g.ga, g.nai, "」", g.toQuote, g.kotowarareru, g.bakaridatta, "。"],
        "I wanted to have it repaired, but every shop only turned me away, saying there were no parts.",
        ["What is 出そうにも?", "“Even if I want to.” The “let’s” form with にも says that something stops you, however much you try."]
      ),
      line([g.saigoni, g.tadoritsuita, g.noOne, g.wa, "、", g.rojiura, g.de, g.roushokunin, g.ga, g.hitoride, g.itonamu, g.tokeiten, g.datta, "。"], "The last place I came to was a watch shop in a back alley, run by an old craftsman on his own."),
      line(
        [g.shokunin, g.wa, g.urabuta, g.wo, g.akeru, g.nari, "、「", g.hoSound, "」", g.toQuote, g.koewomorashita, "。"],
        "The moment he opened the back of the case, the craftsman let out a “Hm!”",
        ["What is なり?", "“No sooner than.” Someone does one thing and at once, often to our surprise, another."]
      ),
      line(["「", g.otousama, g.wa, "、", g.mainichiKanji, g.kakasazu, g.neji, g.wo, g.maiteoraremashita, g.ne, "。", g.haguruma, g.no, g.suriherikata, g.wo, g.mireba, g.wakarimasu, "。」"], "“Your father wound this every day without fail, didn’t he? I can tell from the way the gears have worn.”"),
      line([g.chichi, g.wa, g.kichoumen, g.tohahodotooi, g.hito, g.da, g.toQuote, g.omotteita, g.dakeni, "、", g.watashiKanji, g.wa, g.mimiwoutagatta, "。"], "I had always thought of my father as anything but methodical, so I could hardly believe my ears."),
      line([g.souieba, "、", g.maiasa2, "、", g.chichi, g.wa, g.dareyorimohayaku, g.okite, "、", g.madobe, g.de, g.temoto, g.wo, g.mitsumeteita, "。"], "Now that I think of it, every morning he was up before everyone, looking down at his hands by the window."),
      line(
        [g.areThat, g.wa, "、", g.tokei, g.niPerson, g.mukiau, "、", g.chichi, g.narino, g.shizukana, g.gishiki, g.datta, g.nodarou, "。"],
        "That must have been his own quiet ritual, a moment alone with his watch.",
        ["What is なりの?", "“In his own way.” It accepts that others might do it differently, or better."]
      ),
      line(
        [g.naoru, g.kadouka, "、", g.tazuneru, g.mademonakatta, "。", g.shokunin, g.no, g.te, g.wa, "、", g.sudeni, g.ugokihajimeteita, "。"],
        "There was no need to ask whether it could be mended. The craftsman’s hands were already moving.",
        ["What is までもない?", "“No need to go as far as.” The answer is already plain."]
      ),
      line(
        [g.imadeha, g.watashiKanji, g.ga, "、", g.obotsukanai, g.tetsuki, g.nagaramo, "、", g.maiasa2, g.neji, g.wo, g.maiteiru, "。"],
        "Now it is I who wind it every morning, though with unsure hands.",
        ["What is ながらも?", "“Although.” It is the formal, written side of ながら."]
      ),
    ],
    questions: [
      ask("Why did other shops turn the writer away?", ["It was too expensive", "They had no parts", "They were closing", "The watch was a fake"], 1, "Line 2 says 部品がない."),
      ask("How did the craftsman know about the father?", ["They were friends", "He had sold him the watch", "From the wear on the gears", "From a letter in the case"], 2, "Line 5 says 歯車のすり減り方を見れば分かります."),
      ask("What does the writer do now?", ["Winds the watch every morning", "Keeps the watch in a drawer", "Works in the watch shop", "Wears a new watch"], 0, "Line 10 says 毎朝ねじを巻いている."),
    ],
  },
  {
    id: "story_snowed_in",
    level: "N1",
    title: [g.yuki2, g.no, g.mujineki],
    titleEnglish: "Snowed In",
    description: "Four strangers, one night, and a box of sweet buns.",
    checkedBy: null,
    lines: [
      line(
        [g.ooyuki, g.noaoriwouke, "、", g.ressha, g.wa, g.yamaai, g.no, g.mujineki, g.de, g.tachioujou, g.woyoginakusareta, "。"],
        "Because of the heavy snow, the train was forced to a standstill at an unstaffed station in the mountains.",
        ["What is を余儀なくされる?", "“Be forced into.” Something outside your control, such as weather or illness, leaves no other way."]
      ),
      line([g.shanai, g.niPlace, g.iawaseta, g.noOne, g.wa, "、", g.watashiKanji, g.wofukumete, g.wazuka, g.yonin, "。"], "There happened to be just four of us on board, myself included."),
      line(
        [g.hajimenouchi, g.koso, g.tagaini, g.mewosorashiteita, g.gaObject, "、", g.higakureru, g.nitsure, "、", g.darekaratomonaku, g.kuchiwohirakihajimeta, "。"],
        "At first we did avoid each other’s eyes, but as night fell, we began to talk, no one quite knowing who had started.",
        ["What is 誰からともなく?", "“Without anyone in particular starting.” どこからともなく, “from nowhere in particular”, is made the same way."]
      ),
      line([g.roufujin, g.ga, "、", g.mago, g.heno, g.omiyage, g.da, g.toiu, g.manjuu, g.wo, "、", g.oshigemonaku, g.kubattekureta, "。"], "An old lady freely shared out the sweet buns she said were a present for her grandchild."),
      line([g.juken, g.wo, g.hikaeta, g.shounen, g.wa, "、", g.sankousho, g.wo, g.toji, "、", g.shourai, g.no, g.yume, g.wo, g.potsuripotsurito, g.katatta, "。"], "A boy with entrance exams ahead of him closed his study book and spoke, a few words at a time, about his dreams for the future."),
      line(
        [g.mado, g.no, g.soto, g.de, g.wa, "、", g.yuki2, g.ga, g.ototoiuoto, g.wo, g.suikondeita, "。"],
        "Outside the window, the snow was swallowing every last sound.",
        ["What is 音という音?", "The same noun on both sides of という means “every single one there is”."]
      ),
      line(
        [g.yogaakeru, g.yainaya, "、", g.josetsusha, g.no, g.akari, g.ga, g.chikazuitekita, "。"],
        "As soon as day broke, the lights of a snow plough came towards us.",
        ["What is や否や?", "“As soon as.” A written phrase: the second thing follows almost before the first is over."]
      ),
      line([g.kansei, g.ga, g.agatta, g.monono, "、", g.dono, g.kao, g.niPlace, g.mo, "、", g.dokoka, g.nagorioshisa, g.ga, g.nijindeita, "。"], "A cheer went up, and yet every face showed a trace of regret that it was over."),
      line([g.namae, g.sura, g.kikazuni, g.wakareta, g.gaObject, "、", g.yuki2, g.ga, g.furutabini, "、", g.ano, g.manjuu, g.no, g.amasa, g.ga, g.yomigaeru, "。"], "We parted without even asking each other’s names, but whenever it snows, the sweetness of those buns comes back to me."),
      line(
        [g.ano, g.shounen, g.niPlace, g.mo, "、", g.haru, g.wa, g.otozureta, g.darouka, "。"],
        "I wonder if spring came for that boy, too.",
        ["Which spring?", "Passing an entrance exam is often called the coming of spring. The writer hopes the boy got in."]
      ),
    ],
    questions: [
      ask("Why did the train stop?", ["An accident", "Heavy snow", "A power cut", "A strike"], 1, "Line 1 says 大雪のあおりを受け."),
      ask("Who were the sweet buns meant for?", ["The boy", "The train driver", "The old lady’s grandchild", "The writer"], 2, "Line 4 says 孫へのおみやげ."),
      ask("What does the last line hope for the boy?", ["That he got home", "That he passed his exams", "That he saw the snow melt", "That he met the old lady again"], 1, "Line 5 says 受験を控えた少年, and spring stands for passing."),
    ],
  },
  {
    id: "story_untranslatable",
    level: "N1",
    title: [g.yakusenai, g.kotoba],
    titleEnglish: "The Words That Won’t Translate",
    description: "A translator on the hardest Japanese of all. It is not what you expect.",
    checkedBy: null,
    lines: [
      line([g.honyaku, g.no, g.shigoto, g.wo, g.shiteiruto, "、「", g.ichiban, g.yakushinikui, g.nihongoKanji, g.wa, g.nani, g.ka, "」", g.toQuote, g.yoku, g.kikareru, "。"], "Working as a translator, I am often asked, “What is the hardest Japanese to translate?”"),
      line(
        ["「", g.komorebi, "」", g.ya, "「", g.wabisabi, "」", g.toitta, g.kotae, g.wo, g.kitaisareteiru, g.kotoFact, g.wa, "、", g.souzou, g.nikatakunai, "。"],
        "It isn’t hard to imagine that people hope for answers such as “sunlight through the leaves” or “the beauty of simple, faded things”.",
        ["What is に難くない?", "“Not hard to.” It is used with a few words only, mostly 想像 (imagine) and 理解 (understand)."]
      ),
      line([g.shikashi, "、", g.watashiKanji, g.ga, g.atamawokakaeru, g.noOne, g.wa, "、", g.sonna, g.utsukushii, g.kotoba, g.dehanaku, "、「", g.yoroshiku, "」", g.dearu, "。"], "What has me at my wits’ end, however, is not a beautiful word like those, but “yoroshiku onegai shimasu”."),
      line(
        [g.shotaimen, g.no, g.aisatsu, g.karaFrom, "、", g.shigoto, g.no, g.irai, "、", g.hateha, g.meeru, g.no, g.musubi, g.niitarumade, "、", g.youto, g.wa, g.jitsuni, g.habahiroi, "。"],
        "From greetings at a first meeting to requests at work, and even the last line of an email, its uses are very wide indeed.",
        ["What is に至るまで?", "“All the way to.” It stretches a list to a far end you might not expect."]
      ),
      line(
        [g.bunmyaku, g.ikande, "、「", g.hajimemashite, "」", g.niResult, g.mo, "「", g.tanomimashita, g.yo, "」", g.niResult, g.mo, g.naru, "。"],
        "Depending on the context, it can become “Nice to meet you” or “I’m counting on you”.",
        ["What is いかんで?", "“Depending on.” A formal word for 次第で."]
      ),
      line(
        [g.jishowohiita, g.tokorode, "、", g.shikkurikuru, g.ichigo, g.wa, g.mitsukaranai, "。"],
        "Even if you look in a dictionary, you won’t find one word that feels right.",
        ["What is たところで?", "“Even if you do.” It says from the start that the effort will not help."]
      ),
      line([g.kangaetemireba, "、", g.kono, g.kotoba, g.wa, "、", g.imi, g.wo, g.tsutaeru, g.toiuyori, "、", g.korekara, g.no, g.kankei, g.wo, g.tagaini, g.azukeau, g.tameno, g.monoKana, g.nanodarou, "。"], "Come to think of it, the phrase may be less for passing on a meaning than for placing what lies ahead in each other’s hands."),
      line(
        [g.dakarakoso, "、", g.kikai, g.ga, g.ikani, g.kashikokunaroutomo, "、", g.watashiKanji, g.wa, g.kono, g.hitokoto, g.no, g.mae, g.de, g.kanarazu, g.tewotomeru, "。"],
        "That is exactly why, however clever machines become, I will always pause before this one phrase.",
        ["What is いかに…うとも?", "“However much.” The “let’s” form with とも is the written twin of 〜ても."]
      ),
      line([g.soshite, g.nayanda, g.sueni, "、", g.kekkyoku, g.wa, g.yakusanai, g.thingDone, g.wo, g.erabu, g.nodearu, "。"], "And after much thought, I choose, in the end, not to translate it."),
    ],
    questions: [
      ask("What do people expect the translator to answer?", ["A long word", "A beautiful, poetic word", "A word from an old book", "A rude word"], 1, "Line 3 says そんな美しい言葉ではなく."),
      ask("Why is the phrase so hard to translate?", ["It is very old", "Only one region uses it", "Its meaning changes with the context", "It has no kanji"], 2, "Line 5 says 文脈いかんで."),
      ask("What does the translator do with it in the end?", ["Leaves it out", "Asks a machine", "Picks a word from the dictionary", "Writes a footnote"], 0, "Line 9 says 結局は訳さないことを選ぶ."),
    ],
  },
  {
    id: "story_master_of_apology",
    level: "N1",
    title: [g.shazai, g.no, g.tatsujin],
    titleEnglish: "The Master of Apology",
    description: "How does he calm every angry client? A young colleague goes along to find out.",
    checkedBy: null,
    lines: [
      line([g.wagasha, g.niPlace, g.wa, "、「", g.shazai, g.no, g.tatsujin, "」", g.toQuote, g.yobareru, g.senpai, g.ga, g.iruThere, "。"], "At our company there is a senior colleague known as “the master of apology”."),
      line(
        [g.dorehodo, g.gekidoshiteiru, g.kyaku, g.deare, "、", g.kare, g.ga, g.demukeba, "、", g.kaerukoroniha, g.egao, g.niResult, g.natteiru, g.toiuHear, "。"],
        "However furious a client may be, they say that once he pays a visit, the client is smiling by the time he leaves.",
        ["What is であれ?", "“Whoever or whatever it may be.” The written form of でも, as in どんな客でも."]
      ),
      line(
        [g.sono, g.gokui, g.wo, g.nusumu, g.beku, "、", g.watashiKanji, g.wa, g.senpai, g.niBy, g.doukousasetemoratta, "。"],
        "In order to steal his secret, I got him to let me come along.",
        ["What is べく?", "“In order to.” A formal ために, for a goal that you act on yourself. する becomes すべく."]
      ),
      line(
        [g.torihikisaki, g.no, g.shachou, g.wa, "、", g.imanimo, g.donaridasan, g.bakarino, g.kenmaku, g.deState, g.machikamaeteita, "。"],
        "The president of the client company was waiting for us, looking fierce enough to start shouting at any moment.",
        ["What is んばかり?", "“All but doing it.” Take the “not” form, change ない to ん, and add ばかり. It is not happening, but it looks that close."]
      ),
      line(
        [g.tokoroga, g.senpai, g.wa, "、", g.iiwake, g.haoroka, "、", g.shazai, g.no, g.kotoba, g.sura, g.kuchinisezu, "、", g.tada, g.damatte, g.hanashi, g.wo, g.kikitsuzuketa, "。"],
        "But my colleague made no apology, let alone an excuse, and just went on listening in silence.",
        ["What is はおろか?", "“Let alone.” The first thing is out of the question; not even the second happens."]
      ),
      line([g.sanjuppungo, "、", g.shachou, g.wa, "、", g.iitaikoto, g.wo, g.iitsukushita, g.noka, "、", g.futto, g.ikiwotsuita, "。"], "Thirty minutes later, perhaps having said all there was to say, the president let out a breath."),
      line([g.sokodeThen, g.hajimete, "、", g.senpai, g.wa, g.fukabukato, g.atama, g.wo, g.sage, "、「", g.moushiwake, g.gozaimasendeshita, "」", g.toQuote, g.dake, g.ittaSay, "。"], "Only then did my colleague bow deeply, and say just, “We are truly sorry.”"),
      line([g.kaerimichi, "、", g.watashiKanji, g.ga, g.kanshinshiteiruto, "、", g.senpai, g.wa, g.terekusasouni, g.uchiaketa, "。"], "On the way back, as I was admiring his skill, he confessed, looking embarrassed:"),
      line(["「", g.iya, "、", g.jitsuwa, "、", g.nani, g.wo, g.okorareteirunoka, "、", g.tochuukara, g.wakaranakunatte, g.sa, "。」"], "“Well, actually, partway through I lost track of what we were being told off for.”"),
      line(
        [g.shiranugahotoke, g.toha, "、", g.masani, g.konokoto, g.dearu, "。"],
        "What you don’t know can’t hurt you, as they say. The client never found out.",
        ["知らぬが仏", "A proverb: “Not knowing is Buddha.” Whoever doesn’t know the truth can stay as calm as a Buddha."]
      ),
    ],
    questions: [
      ask("What did the senior colleague do during the visit?", ["Made many excuses", "Listened in silence", "Offered money", "Shouted back"], 1, "Line 5 says ただ黙って話を聞き続けた."),
      ask("When did he apologise?", ["At the door", "Never", "After the president had finished", "By email the next day"], 2, "Line 7 says そこで初めて."),
      ask("What did he confess on the way back?", ["He had lost track of what the client was angry about", "He wanted to quit", "He had caused the trouble", "He was afraid of the president"], 0, "Line 9 says 途中から分からなくなってさ."),
    ],
  },
  {
    id: "story_empty_lot",
    level: "N1",
    title: [g.akichi],
    titleEnglish: "The Empty Lot",
    description: "Something stood here yesterday. Nobody can say what.",
    checkedBy: null,
    lines: [
      line([g.tsuukin, g.no, g.tochuu, g.niPlace, "、", g.aruhi, g.totsuzen, "、", g.akichi, g.ga, g.arawareta, "。"], "One day, an empty lot suddenly appeared on my way to work."),
      line([g.kinou, g.made, g.tashikani, g.nanika, g.ga, g.tatteita, g.hazunanoni, "、", g.sore, g.ga, g.nan, g.datta, g.nokaWhat, "、", g.doushitemo, g.omoidasenai, "。"], "Something must have been standing there until yesterday, and yet, try as I may, I can’t remember what it was."),
      line(
        [g.mainichinoyouni, g.menishitei, g.nagara, "、", g.nanihitotsu, g.mite, g.wa, g.inakattaAux, g.toiuwakeda, "。"],
        "I had set eyes on it nearly every day, and yet I had not really seen a thing.",
        ["“While” or “although”?", "ながら after ～てい means “although”: I was looking, and still I did not see."]
      ),
      line(
        [g.kininatte, g.kinjo, g.no, g.hito, g.niPerson, g.tazunetemita, g.gaObject, "、", g.tokoya, g.datta, g.toQuote, g.iu, g.hito, g.moireba, "、", g.akiya, g.datta, g.toQuote, g.iu, g.hito, g.mo, g.iruThere, "。"],
        "It bothered me, so I asked people nearby, but while some said it had been a barber’s, others said it had been an empty house.",
        ["What is もいれば…もいる?", "“Some do this, others do that.” It sets two groups side by side."]
      ),
      line(
        [g.hito, g.no, g.kioku, g.toha, "、", g.kakumo, g.ateninaranai, g.monoKana, g.nanoka, "。"],
        "Is human memory really as unreliable as this?",
        ["What is かくも?", "“To such a degree.” An old, literary word for こんなにも."]
      ),
      line([g.yagate, g.akichi, g.niPlace, g.wa, g.kusa, g.ga, g.oishigeri, "、", g.namoshiranu, g.shiroi, g.hana, g.ga, g.saita, "。"], "Before long the lot was thick with weeds, and white flowers whose name I didn’t know came into bloom."),
      line([g.watashiKanji, g.wa, g.itsushika, g.ashiwotome, "、", g.sono, g.hana, g.wo, g.nagameru, g.youninatteita, "。"], "At some point I had begun to stop and gaze at those flowers."),
      line([g.raigetsu, g.niTime, g.wa, "、", g.koko, g.niPlace, g.mo, g.manshon, g.ga, g.tatsu2, g.toiuHear, "。"], "Next month, they say, a block of flats will go up here too."),
      line(
        [g.semete, g.kono, g.keshiki, g.dake, g.wa, g.wasuremai, g.toQuote, "、", g.watashiKanji, g.wa, g.shashin2, g.wo, g.totta2, "。"],
        "Determined not to forget at least this view, I took a photo.",
        ["What is まい?", "“I will not.” A firm, written promise to yourself: 忘れまい is 忘れないようにしよう."]
      ),
      line(
        [g.mottomo, "、", g.sono, g.shashin2, g.wo, g.doko, g.niPlace, g.hozonshita, g.nokaWhat, "、", g.imadeha, g.sore, g.sae, g.sadakadehanai, "。"],
        "Then again, where I saved that photo, I am no longer sure of even that.",
        ["もっとも at the start", "Here it is not “most”. It takes back part of what was just said: “then again, mind you”."]
      ),
    ],
    questions: [
      ask("What had stood on the lot before?", ["A barber’s", "An empty house", "A block of flats", "Nobody can say for certain"], 3, "Line 4 says 床屋だったと言う人もいれば、空き家だったと言う人もいる."),
      ask("What made the writer start stopping there?", ["A shop", "White flowers", "A cat", "A sign"], 1, "Line 7 says その花を眺めるようになっていた."),
      ask("What is the joke at the end?", ["The flowers were not real", "The flats were never built", "The writer has forgotten where the photo is", "The camera was broken"], 2, "Line 10 says どこに保存したのか."),
    ],
  },
];
