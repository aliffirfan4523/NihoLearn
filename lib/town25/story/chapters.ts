/**
 * The main story: Tama carries Granny's letter to a friend who moved away long ago.
 * Every chapter is a quest of its own and opens the next part of the map.
 * The Japanese has not been checked by a fluent speaker.
 */
import type { Line, Quest, Task } from "./log";
import { LATER } from "./later";

const write = (chars: string, why: string): Task => ({ kind: "write", chars, why });
/** The choices show only their meaning: the Japanese under them would give the answer away. */
const ask = (q: Line, right: string, wrong: string[], listen?: boolean): Task => ({ kind: "choose", q, right: [right, ""], wrong: wrong.map((w) => [w, ""]), listen });

export const CHAPTERS: Quest[] = [
  {
    id: "story1", kind: "story", title: "1. Granny's letter", ja: "おばあさんの てがみ", yen: 500,
    opens: ["Old Town and Park"],
    end: "The bridges to the Old Town and the park are open.",
    steps: [
      { at: { person: "Granny" }, goal: "Talk to Granny on Hiragana Street.",
        say: [["たま、おねがいが あります。", "Tama, onegai ga arimasu.", "Tama, I have a favour to ask."],
          ["ともだちの はるに てがみを かきました。", "Tomodachi no Haru ni tegami o kakimashita.", "I wrote a letter to my friend Haru."],
          ["なまえを かいて ください。", "Namae o kaite kudasai.", "Please write the name on it."]],
        tasks: [write("はる", "はる (Haru) is the name. It also means spring.")],
        after: [["じょうずですね！", "Jouzu desu ne!", "How well you write!"], ["でも、じゅうしょが わかりません。えきで きいて ください。", "Demo, juusho ga wakarimasen. Eki de kiite kudasai.", "But I don't know the address. Please ask at the station."]] },
      { at: { room: "station-square" }, goal: "Go into the station in the square.", who: "Station master",
        say: [["はるさん？ よく でんしゃで でかけて いましたよ。", "Haru-san? Yoku densha de dekakete imashita yo.", "Haru? Haru was always going off by train."], ["これは なんの ことか、わかりますか。", "Kore wa nan no koto ka, wakarimasu ka.", "Do you know what this means?"]],
        tasks: [ask(["えき", "eki", "Which one is this?"], "station", ["picture", "pond", "house"]), write("えき", "えき (eki) is a station.")],
        after: [["たなかさんに きいて ください。", "Tanaka-san ni kiite kudasai.", "Ask Mr Tanaka."]] },
      { at: { person: "Mr Tanaka" }, goal: "Ask Mr Tanaka, by the station.",
        say: [["はるさんは ふるい まちが すきでした。", "Haru-san wa furui machi ga suki deshita.", "Haru loved the old town."], ["はしの むこうです。みち、わかりますか。", "Hashi no mukou desu. Michi, wakarimasu ka.", "It's over the bridge. Do you know the way?"]],
        tasks: [ask(["はし", "hashi", "What do you cross to get there?"], "bridge", ["star", "box", "nose"], true)],
        after: [["いって らっしゃい。", "Itte rasshai.", "Off you go, and come back safe."]] },
    ],
  },
  {
    id: "story2", kind: "story", title: "2. The old town", ja: "ふるい まち", yen: 700, needs: ["story1"],
    opens: ["Market and Seaside"],
    end: "The way down to the market and the sea is open.",
    steps: [
      { at: { person: "Monk" }, goal: "Find the monk in the Old Town.",
        say: [["はるさんは この まちで かんじを ならいました。", "Haru-san wa kono machi de kanji o naraimashita.", "Haru learned kanji in this town."], ["やまと かわ。かいて みて ください。", "Yama to kawa. Kaite mite kudasai.", "Mountain and river. Try writing them."]],
        tasks: [write("山川", "山 (yama) is a mountain. 川 (kawa) is a river. Both are pictures of what they mean.")],
        after: [["よく できました。さむらいも はるさんを しって います。", "Yoku dekimashita. Samurai mo Haru-san o shitte imasu.", "Well done. The samurai knows Haru too."]] },
      { at: { person: "Samurai" }, goal: "Talk to the samurai in the Old Town.",
        say: [["はるどのは 木の したで おちゃを のんで おった。", "Haru-dono wa ki no shita de ocha o nonde otta.", "Master Haru used to drink tea under a tree."]],
        tasks: [write("木", "木 (ki) is a tree, with branches above and roots below.")],
        after: [["こうえんの ちゃやへ いくが よい。", "Kouen no chaya e iku ga yoi.", "Go to the tea house in the park."]] },
      { at: { room: "teahouse" }, goal: "Visit the tea house in Blossom Park.", who: "Tea house keeper",
        say: [["はるさんの しゃしんが あります。うらを みて ください。", "Haru-san no shashin ga arimasu. Ura o mite kudasai.", "I have a photo of Haru. Look at the back."], ["「うみの ちかくへ ひっこします。」", "'Umi no chikaku e hikkoshimasu.'", "'I am moving near the sea.'"]],
        tasks: [ask(["うみ", "umi", "Where did Haru move to?"], "near the sea", ["near the mountain", "near the river", "near the station"])],
        after: [["しょうてんがいの ゆうびんやさんに きいて ください。", "Shoutengai no yuubinya-san ni kiite kudasai.", "Ask the postman on the shopping street."]] },
    ],
  },
  {
    id: "story3", kind: "story", title: "3. By the sea", ja: "うみの そば", yen: 900, needs: ["story2"],
    opens: ["Kitten and Bell Town", "Canal and Hot Springs", "Gate Hill and Cat Bay"],
    end: "The towns to the east are open.",
    steps: [
      { at: { person: "Postman" }, goal: "Ask the postman in Shop Town.",
        say: [["はるさんの ふるい てがみが あります。", "Haru-san no furui tegami ga arimasu.", "I have an old letter from Haru."], ["きってに ふねの えが あります。", "Kitte ni fune no e ga arimasu.", "There is a picture of a boat on the stamp."]],
        tasks: [write("ふね", "ふね (fune) is a boat or ship.")],
        after: [["うみで つりを して いる ひとが、ふねに くわしいですよ。", "Umi de tsuri o shite iru hito ga, fune ni kuwashii desu yo.", "The one who fishes by the sea knows all about boats."]] },
      { at: { person: "Fisher" }, goal: "Find the fisher at the end of the pier.",
        say: [["その ふねは ひがしへ いきました。", "Sono fune wa higashi e ikimashita.", "That ship went east."]],
        tasks: [ask(["ひがし", "higashi", "Which way did it go?"], "east", ["west", "south", "north"], true)],
        after: [["りょうが みちを しって います。", "Ryou ga michi o shitte imasu.", "Ryou knows the road."]] },
      { at: { person: "Ryou" }, goal: "Talk to Ryou on the beach.",
        say: [["ひがしの まちには ねこが たくさん います。", "Higashi no machi ni wa neko ga takusan imasu.", "There are lots of cats in the eastern towns."], ["カタカナも れんしゅうしましょう。", "Katakana mo renshuu shimashou.", "Let's practise some katakana too."]],
        tasks: [write("パン", "パン (pan) is bread. Words from other languages are written in katakana.")],
        after: [["いい ですね。ねこの おばあさんに あいに いって ください。", "Ii desu ne. Neko no obaasan ni ai ni itte kudasai.", "Nice. Go and meet the cat granny."]] },
    ],
  },
  {
    id: "story4", kind: "story", title: "4. The eastern towns", ja: "ひがしの まち", yen: 1200, needs: ["story3"],
    opens: ["snow", "lake"],
    end: "The airport will now sell you a ticket to Snow Country and to Lake Country.",
    steps: [
      { at: { person: "Neko granny" }, goal: "Meet the cat granny in Kitten Street, to the east.",
        say: [["はるさんは ねこに なまえを つけるのが じょうずでした。", "Haru-san wa neko ni namae o tsukeru no ga jouzu deshita.", "Haru was good at naming cats."]],
        tasks: [write("ねこ", "ねこ (neko) is a cat. You are one.")],
        after: [["おんせんの おかみさんが しって いますよ。", "Onsen no okami-san ga shitte imasu yo.", "The innkeeper at the hot springs will know."]] },
      { at: { person: "Innkeeper" }, goal: "Ask the innkeeper in Hot Spring Town.",
        say: [["はるさんは ゆきの くにへ いきました。", "Haru-san wa yuki no kuni e ikimashita.", "Haru went to the snow country."], ["さむいですから、水と 火を おぼえて ください。", "Samui desu kara, mizu to hi o oboete kudasai.", "It's cold, so learn water and fire."]],
        tasks: [write("水火", "水 (mizu) is water. 火 (hi) is fire."), ask(["火", "hi", "Which one warms you?"], "fire", ["water", "snow", "tree"])],
        after: [["くうこうバスに のって、ひこうきで いって ください。", "Kuukou basu ni notte, hikouki de itte kudasai.", "Take the airport bus and go by plane."]] },
    ],
  },
  {
    id: "story5", kind: "story", title: "5. Snow Country", ja: "ゆきぐに", yen: 1500, needs: ["story4"],
    opens: ["old"],
    end: "The airport will now sell you a ticket to the Old Capital.",
    steps: [
      { at: { person: "Gen" }, goal: "Fly to Snow Country and find Gen, the farmer.",
        say: [["はるさん？ ふゆは いつも スキーを して いたよ。", "Haru-san? Fuyu wa itsumo sukii o shite ita yo.", "Haru? Out skiing all winter, every year."]],
        tasks: [write("スキー", "スキー (sukii) is skiing. The long line ー holds the sound.")],
        after: [["スキーじょうの リンに きいて ごらん。", "Sukiijou no Rin ni kiite goran.", "Go and ask Rin at the ski village."]] },
      { at: { person: "Rin" }, goal: "Find Rin in Ski Spa Village.",
        say: [["はるさんは みやこで おどりを ならうと いっていました。", "Haru-san wa miyako de odori o narau to itte imashita.", "Haru talked of learning to dance in the old capital."]],
        tasks: [ask(["おどり", "odori", "What did Haru want to learn?"], "dancing", ["cooking", "painting", "singing"], true), write("ゆき", "ゆき (yuki) is snow.")],
        after: [["まいこの ちよかさんを たずねて ください。", "Maiko no Chiyoka-san o tazunete kudasai.", "Look for Chiyoka, the maiko."]] },
    ],
  },
  {
    id: "story6", kind: "story", title: "6. The old capital", ja: "いにしえの みやこ", yen: 1800, needs: ["story5"],
    opens: ["isles"],
    end: "The airport will now sell you a ticket to the Coral Isles.",
    steps: [
      { at: { person: "Maiko Chiyoka" }, goal: "Fly to the Old Capital and find Maiko Chiyoka.",
        say: [["はるさんなら、うちの せんせいの おともだちどすえ。", "Haru-san nara, uchi no sensei no otomodachi dosue.", "Haru is a friend of my teacher. (Said the old capital way.)"], ["「友」と いう じ、かけますか。", "'Tomo' to iu ji, kakemasu ka.", "Can you write the character for 'friend'?"]],
        tasks: [write("友", "友 (tomo) is a friend: two hands reaching together.")],
        after: [["じょうえんさんが いきさきを ごぞんじどす。", "Jouen-san ga ikisaki o gozonji dosu.", "Monk Jouen knows where Haru went."]] },
      { at: { person: "Monk Jouen" }, goal: "Find Monk Jouen on Maple Hill.",
        say: [["はるは いまは みなみの しまに おる。", "Haru wa ima wa minami no shima ni oru.", "Haru lives on a southern island now."], ["つきと ひとを かきなさい。こころが おちつく。", "Tsuki to hito o kakinasai. Kokoro ga ochitsuku.", "Write moon and person. It calms the heart."]],
        tasks: [write("月人", "月 (tsuki) is the moon. 人 (hito) is a person.")],
        after: [["さんごの しまへ いきなさい。", "Sango no shima e ikinasai.", "Go to the Coral Isles."]] },
    ],
  },
  {
    id: "story7", kind: "story", title: "7. Haru", ja: "はる", yen: 3000, needs: ["story6"],
    end: "The letter has arrived, and Granny has her answer. But the two of them had a promise.",
    steps: [
      { at: { person: "げんぞう せんせい" }, goal: "Fly to the Coral Isles and ask げんぞう (Genzou), the sanshin teacher.",
        say: [["はるおの ことかね。とうだいで はたらいて いるよ。", "Haruo no koto kane. Toudai de hataraite iru yo.", "You mean Haruo? He works at the lighthouse."]],
        tasks: [ask(["とうだい", "toudai", "Where does Haruo work?"], "at the lighthouse", ["at the harbour", "at the school", "at the temple"], true)],
        after: [["くじら みさきへ いきなさい。", "Kujira misaki e ikinasai.", "Go to Whale Cape."]] },
      { at: { person: "げんじい" }, goal: "Give the letter to げんじい (Gen-jii) at Whale Cape.",
        say: [["…はるお。そう よばれるのは ひさしぶりじゃ。", "...Haruo. Sou yobareru no wa hisashiburi ja.", "...Haruo. It's a long time since anyone called me that."], ["あの こは げんきか。そうか、よかった。", "Ano ko wa genki ka. Sou ka, yokatta.", "Is she well? Good. I am glad."], ["へんじを おくりたい。「げんき」と かいて くれ。", "Henji o okuritai. 'Genki' to kaite kure.", "I want to send an answer. Write 'genki', I'm well."]],
        tasks: [write("げんき", "げんき (genki) means well and full of life.")],
        after: [["たのんだぞ、たま。", "Tanonda zo, Tama.", "I'm counting on you, Tama."]] },
      { at: { person: "Granny" }, goal: "Take the answer home to Granny.",
        say: [["まあ！ はるちゃんから！", "Maa! Haru-chan kara!", "Oh! From Haru!"], ["たま、ほんとうに ありがとう。", "Tama, hontou ni arigatou.", "Tama, thank you so much."], ["こんどは いっしょに しまへ いきましょうね。", "Kondo wa issho ni shima e ikimashou ne.", "Next time, let's go to the island together."]] },
    ],
  },
  ...LATER,
];
