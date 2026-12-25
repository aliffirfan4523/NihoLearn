/**
 * The second half of the main story, after the letter is answered: Granny and Haruo's old promise to look at the
 * mountain in the water together. The Japanese is a step harder (about N4). Not checked by a fluent speaker.
 */
import type { Line, Quest, Task } from "./log";

const write = (chars: string, why: string): Task => ({ kind: "write", chars, why });
/** What did that mean? The choices are meanings only, so they give nothing away. */
const ask = (q: Line, right: string, wrong: string[], listen?: boolean): Task => ({ kind: "choose", q, right: [right, ""], wrong: wrong.map((w) => [w, ""]), listen });
/** What would you say back? Japanese only, and the answer to the right one. */
const reply = (q: Line, right: string, wrong: string[], then: Line): Task => ({ kind: "choose", q, right: [right, ""], wrong: wrong.map((w) => [w, ""]), then });

export const LATER: Quest[] = [
  {
    id: "story8", kind: "story", title: "8. The music box", ja: "オルゴール", yen: 2000, needs: ["story7"],
    end: "Tama has the music box. The dance it plays comes from the Old Capital.",
    steps: [
      { at: { person: "Granny" }, goal: "Granny has another letter. Go and see her.",
        say: [["はるおさんから、また 手紙が 来たのよ。", "Haruo-san kara, mata tegami ga kita no yo.", "Another letter has come from Haruo."],
          ["むかしの 約束を おぼえて いますかって。", "Mukashi no yakusoku o oboete imasu ka tte.", "It asks whether I remember our old promise."],
          ["年を とったら、水に うつる 山を いっしょに 見ようって、約束したの。", "Toshi o tottara, mizu ni utsuru yama o issho ni miyou tte, yakusoku shita no.", "We promised that when we grew old, we would look at the mountain in the water together."]],
        tasks: [ask(["わすれる わけが ないでしょう。", "Wasureru wake ga nai deshou.", "What does Granny mean?"], "Of course I have not forgotten.", ["I am afraid I have forgotten.", "I would like to forget it.", "I cannot say whether I remember."])],
        after: [["でも はるおさんは、足が わるくて 旅は むりだと 言うの。", "Demo Haruo-san wa, ashi ga warukute tabi wa muri da to iu no.", "But Haruo says his legs are bad and he cannot travel."],
          ["わかい ころ、二人で ゆきぐにへ 行った ことが あるわ。げんさんに 聞いて みて。", "Wakai koro, futari de yukiguni e itta koto ga aru wa. Gen-san ni kiite mite.", "We went to the snow country together when we were young. Try asking Gen."]] },
      { at: { person: "Gen" }, goal: "Fly to Snow Country and ask Gen, the farmer.",
        say: [["はるおなら、オルゴールを 注文したのに、とりに 来なかったんだ。", "Haruo nara, orugooru o chuumon shita noni, tori ni konakatta n da.", "Haruo? He ordered a music box, and yet he never came to collect it."],
          ["お金が たりなく なって、はずかしくて 言えなかったらしい。", "Okane ga tarinaku natte, hazukashikute ienakatta rashii.", "It seems he ran short of money and was too ashamed to say."]],
        tasks: [ask(["とりに 来なかったのは、どうしてでしょう。", "Tori ni konakatta no wa, doushite deshou.", "Why did he not collect it?"], "He did not have enough money.", ["He could not find the shop.", "He had caught a cold.", "He did not like the tune."]), write("音", "音 (oto) is a sound. The top is 立, standing, and the bottom 日.")],
        after: [["オルゴールの 店へ 行って ごらん。", "Orugooru no mise e itte goran.", "Go and try the music box shop."]] },
      { at: { room: "snow1_orgel" }, goal: "Go into the music box shop in Lamp Canal Town.", who: "Music box maker",
        say: [["その ご注文なら、祖父の ノートに のこって います。", "Sono gochuumon nara, sofu no nooto ni nokotte imasu.", "That order is still in my grandfather's notebook."],
          ["「二人で とりに 来たら、お金は いらない」と 書いて あります。", "'Futari de tori ni kitara, okane wa iranai' to kaite arimasu.", "It says: if the two of them come for it, there is nothing to pay."]],
        tasks: [ask(["二人で とりに 来たら、お金は いらない。", "Futari de tori ni kitara, okane wa iranai.", "What did the grandfather promise?"], "It is free if both come for it.", ["It costs double for two people.", "It will be sent to them for free.", "It is thrown away if nobody comes."], true)],
        after: [["では、お二人の かわりに、たまさんに おあずけします。", "Dewa, ofutari no kawari ni, Tama-san ni oazuke shimasu.", "Then I will trust it to you, Tama, in their place."]] },
    ],
  },
  {
    id: "story9", kind: "story", title: "9. The dance", ja: "おどり", yen: 2400, needs: ["story8"],
    end: "Tama has the music box and the fan. Now Haruo has to be asked.",
    steps: [
      { at: { person: "Maiko Chiyoka" }, goal: "Let Maiko Chiyoka, in the Old Capital, hear the music box.",
        say: [["まあ、この 曲は、先生が よく おどって いた 曲です。", "Maa, kono kyoku wa, sensei ga yoku odotte ita kyoku desu.", "Why, my teacher often danced to this tune."],
          ["先生は、わかい 二人に おどりを 教えた そうですよ。", "Sensei wa, wakai futari ni odori o oshieta sou desu yo.", "I hear my teacher taught a young pair to dance."]],
        tasks: [ask(["おどりを 教えた そうです。", "Odori o oshieta sou desu.", "What does そうです say here?"], "I heard that the teacher taught them.", ["The teacher looks about to teach.", "The teacher wants to teach them.", "The teacher did not teach them."]), write("歌", "歌 (uta) is a song.")],
        after: [["おどりばに、まだ なにか のこって いるかもしれません。", "Odoriba ni, mada nani ka nokotte iru kamo shiremasen.", "Something may still be left at the dance hall."]] },
      { at: { room: "old1_odori" }, goal: "Go into the dance hall on Lantern Lane.", who: "Dance teacher",
        say: [["この ぶたいで、二人は はじめて いっしょに おどりました。", "Kono butai de, futari wa hajimete issho ni odorimashita.", "It was on this stage that the two first danced together."],
          ["男の人は 何度も まちがえたのに、女の人は ずっと わらって いたそうです。", "Otoko no hito wa nando mo machigaeta noni, onna no hito wa zutto waratte ita sou desu.", "They say he kept getting it wrong, and she just went on smiling."]],
        tasks: [write("思", "思 (omou) is to think, or to feel.")],
        after: [["その ときの 扇は、じょうえんさんが あずかって います。", "Sono toki no ougi wa, Jouen-san ga azukatte imasu.", "Jouen is keeping the fan from that day."]] },
      { at: { person: "Monk Jouen" }, goal: "Ask Monk Jouen for the fan.",
        say: [["この 扇は、はるおが おいて いった ものじゃ。", "Kono ougi wa, Haruo ga oite itta mono ja.", "Haruo left this fan behind."],
          ["「わしが こわく なったら、思い出させて くれ」と 言って おった。", "'Washi ga kowaku nattara, omoidasasete kure' to itte otta.", "He said: 'If I ever grow afraid, remind me.'"]],
        tasks: [ask(["こわく なったら、思い出させて くれ。", "Kowaku nattara, omoidasasete kure.", "What did Haruo ask for?"], "Remind me if I get scared.", ["Forget me if I get scared.", "Scare me so that I remember.", "Remember to be scared of me."], true), write("心", "心 (kokoro) is the heart, or the mind.")],
        after: [["今が その ときじゃろう。島へ 持って いきなさい。", "Ima ga sono toki jarou. Shima e motte ikinasai.", "I think that time is now. Take it to the island."]] },
    ],
  },
  {
    id: "story10", kind: "story", title: "10. The lighthouse", ja: "とうだい", yen: 2800, needs: ["story9"],
    end: "Haruo is coming. The mountain in the water is in Lake Country.",
    steps: [
      { at: { person: "なぎちゃん" }, goal: "Fly to the Coral Isles and ask なぎちゃん about Haruo.",
        say: [["げんじいね、さいきん ずっと とうだいに こもって いるの。", "Genjii ne, saikin zutto toudai ni komotte iru no.", "Gramps Gen has been shutting himself in the lighthouse lately."],
          ["ごはんも、あまり 食べて いないみたい。", "Gohan mo, amari tabete inai mitai.", "He does not seem to be eating much either."]],
        tasks: [ask(["ごはんも、あまり 食べて いないみたい。", "Gohan mo, amari tabete inai mitai.", "What has なぎちゃん noticed?"], "He does not seem to be eating much.", ["He will not stop eating.", "He wants to eat with her.", "He has just finished a big meal."], true)],
        after: [["しゃみせんの 先生なら、わけを 知って いるかも。", "Shamisen no sensei nara, wake o shitte iru kamo.", "The sanshin teacher may know why."]] },
      { at: { person: "げんぞう せんせい" }, goal: "Ask the sanshin teacher why.",
        say: [["はるおは こわいんじゃよ。年を とった 自分を 見られるのが。", "Haruo wa kowai n ja yo. Toshi o totta jibun o mirareru no ga.", "Haruo is afraid of being seen now that he is old."],
          ["むりに つれて いこうと しても、だめだぞ。", "Muri ni tsurete ikou to shite mo, dame da zo.", "Trying to drag him there will not work."]],
        tasks: [ask(["見られるのが こわい。", "Mirareru no ga kowai.", "What is Haruo afraid of?"], "Being seen.", ["Seeing the sea.", "Being left alone.", "Losing his sight."])],
        after: [["話を よく 聞いて やりなさい。", "Hanashi o yoku kiite yarinasai.", "Listen to him properly."]] },
      { at: { person: "げんじい" }, goal: "Go to Haruo at Whale Cape.",
        say: [["帰って くれ。わしは もう、どこへも 行けん。", "Kaette kure. Washi wa mou, doko e mo iken.", "Go home. I cannot go anywhere any more."]],
        tasks: [
          reply(["この 足では、みんなに めいわくを かける だけじゃ。", "Kono ashi dewa, minna ni meiwaku o kakeru dake ja.", "With these legs, I would only be a burden."], "いそがなくても いいですよ。ゆっくり 行きましょう。", ["じゃあ、約束は わすれて ください。", "足が わるいのは、めいわくですね。"], ["…ゆっくりなら、行ける かもしれん。", "...Yukkuri nara, ikeru kamo shiren.", "...If we go slowly, perhaps I can."]),
          ask(["その 扇と その 音…。まだ おぼえて いて くれたのか。", "Sono ougi to sono oto... Mada oboete ite kureta no ka.", "What moves him?"], "That someone still remembers.", ["That the fan is broken.", "That the music is too loud.", "That he has to give them back."]),
          write("帰", "帰 (kaeru) is to go home."),
        ],
        after: [["約束を やぶる わけには いかん。みずうみへ 行くぞ。", "Yakusoku o yaburu wake niwa ikan. Mizuumi e iku zo.", "I cannot very well break a promise. To the lake we go."]] },
    ],
  },
  {
    id: "story11", kind: "story", title: "11. The mountain in the water", ja: "水に うつる 山", yen: 5000, needs: ["story10"],
    end: "The promise is kept. Granny and Haruo have seen the mountain in the water together. おわり.",
    steps: [
      { at: { person: "Granny" }, goal: "Tell Granny that Haruo is coming.",
        say: [["ほんとうに？ はるおさんが 来て くれるの？", "Hontou ni? Haruo-san ga kite kureru no?", "Really? Haruo is coming?"],
          ["わたしは バスで 行くから、先に ようすを 見て きて ちょうだい。", "Watashi wa basu de iku kara, saki ni yousu o mite kite choudai.", "I will go by bus, so go ahead and see how things look."]],
        tasks: [ask(["先に ようすを 見て きて ちょうだい。", "Saki ni yousu o mite kite choudai.", "What does Granny ask of you?"], "Go first and see how things are.", ["Wait here until she is back.", "Take the bus along with her.", "Show her the photos first."]), write("会", "会 (au) is to meet.")],
        after: [["山が 見えると いいわね。", "Yama ga mieru to ii wa ne.", "I do hope we can see the mountain."]] },
      { at: { room: "lake1-ropeway" }, goal: "Fly to Lake Country and check the weather at the ropeway.", who: "かかりの ひと",
        say: [["けさは くもって いましたが、これから 晴れる そうですよ。", "Kesa wa kumotte imashita ga, korekara hareru sou desu yo.", "It was cloudy this morning, but they say it will clear."]],
        tasks: [ask(["これから 晴れる そうですよ。", "Korekara hareru sou desu yo.", "What about the weather?"], "They say it is going to clear.", ["It has been sunny all day.", "It looks like snow is coming.", "It will stay cloudy."], true), write("空", "空 (sora) is the sky.")],
        after: [["ボートのりばから、山が よく 見えますよ。", "Booto noriba kara, yama ga yoku miemasu yo.", "You get a fine view of the mountain from the boat landing."]] },
      { at: { room: "lake1-boats" }, goal: "Go to the boat landing on Mirror Lake.", who: "げんじい",
        say: [["たま。…あの人は、もう 来たか。", "Tama. ...Ano hito wa, mou kita ka.", "Tama. ...Is she here yet?"]],
        tasks: [reply(["わしだと わからなかったら、どうしよう。", "Washi da to wakaranakattara, doushiyou.", "What if she does not know it is me?"], "オルゴールを 聞かせれば、きっと わかりますよ。", ["わからなければ、帰りましょう。", "だれも あなたを 知りませんよ。"], ["そうか。…そうだな。", "Sou ka. ...Sou da na.", "Is that so. ...Yes, you are right."])],
        after: [["ほうとうの 店で まつと 言って くれ。", "Houtou no mise de matsu to itte kure.", "Tell her I will wait at the noodle house."]] },
      { at: { room: "lake1-hoto" }, goal: "Go to the noodle house: Granny has arrived.", who: "Granny",
        say: [["はるちゃん！ すっかり おじいさんに なっちゃったわね。", "Haru-chan! Sukkari ojiisan ni nacchatta wa ne.", "Haru! What an old man you have turned into."],
          ["わたしも 同じ だけど。ほら、見て。山が 水に うつって いるわ。", "Watashi mo onaji da kedo. Hora, mite. Yama ga mizu ni utsutte iru wa.", "Not that I am any different. Look. The mountain is in the water."],
          ["たま、あなたが いなければ、会えなかったわ。", "Tama, anata ga inakereba, aenakatta wa.", "Tama, without you we would never have met again."]],
        tasks: [ask(["あなたが いなければ、会えなかったわ。", "Anata ga inakereba, aenakatta wa.", "What is Granny saying?"], "We met again only thanks to you.", ["You were not there when we met.", "We could not meet because of you.", "If you go, we cannot meet again."])] },
    ],
  },
];
