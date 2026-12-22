export interface OrderSentence {
  level: "Everyday" | "N5" | "N4" | "N3";
  /**
   * Tiles in the usual order. Tiles inside a group stay together in that order.
   * The last group ends the sentence. The other groups may come in any order,
   * because Japanese allows it: particles, not position, say who does what.
   */
  groups: string[][];
  reading: string;
  english: string;
}

export const orderSentences: OrderSentence[] = [
  { level: "Everyday", groups: [["今日は"], ["仕事が"], ["早く", "終わった"]], reading: "きょうは しごとが はやく おわった。", english: "Work finished early today." },
  { level: "Everyday", groups: [["駅に", "着いたら"], ["電話して"]], reading: "えきに ついたら でんわして。", english: "Call me when you get to the station." },
  { level: "Everyday", groups: [["昨日"], ["友だちと"], ["カレーを"], ["食べた"]], reading: "きのう ともだちと かれーを たべた。", english: "I had curry with a friend yesterday." },
  { level: "Everyday", groups: [["もう"], ["全部"], ["食べちゃった"]], reading: "もう ぜんぶ たべちゃった。", english: "I've already eaten it all." },
  { level: "Everyday", groups: [["ここに"], ["名前を"], ["書いてもらって", "いいですか"]], reading: "ここに なまえを かいてもらって いいですか。", english: "Could you write your name here?" },
  { level: "Everyday", groups: [["明日"], ["雨が"], ["降るかも"]], reading: "あした あめが ふるかも。", english: "It might rain tomorrow." },
  { level: "Everyday", groups: [["この店", "ラーメンが"], ["おいしいよ"]], reading: "このみせ らーめんが おいしいよ。", english: "The ramen here is good." },
  { level: "Everyday", groups: [["田中さん"], ["今日は"], ["来ないって"]], reading: "たなかさん きょうは こないって。", english: "Tanaka says they aren't coming today." },
  { level: "Everyday", groups: [["今"], ["電車に"], ["乗ってるよ"]], reading: "いま でんしゃに のってるよ。", english: "I'm on the train now." },
  { level: "Everyday", groups: [["週末"], ["一緒に"], ["映画でも"], ["見ない？"]], reading: "しゅうまつ いっしょに えいがでも みない？", english: "Want to see a film together this weekend?" },
  { level: "Everyday", groups: [["明日"], ["早く"], ["起きなきゃ"]], reading: "あした はやく おきなきゃ。", english: "I have to get up early tomorrow." },
  { level: "Everyday", groups: [["この電車は"], ["渋谷に"], ["止まりますか"]], reading: "このでんしゃは しぶやに とまりますか。", english: "Does this train stop at Shibuya?" },
  { level: "Everyday", groups: [["日本に"], ["何回"], ["行ったことある？"]], reading: "にほんに なんかい いったことある？", english: "How many times have you been to Japan?" },
  { level: "Everyday", groups: [["窓を"], ["少し"], ["開けてもいいですか"]], reading: "まどを すこし あけても いいですか。", english: "May I open the window a little?" },
  { level: "Everyday", groups: [["鍵を"], ["どこに"], ["置いたっけ？"]], reading: "かぎを どこに おいたっけ？", english: "Where did I put the key again?" },
  { level: "Everyday", groups: [["兄が"], ["駅まで"], ["送ってくれた"]], reading: "あにが えきまで おくってくれた。", english: "My brother took me to the station." },
  { level: "Everyday", groups: [["寒いから", "家に", "いよう"]], reading: "さむいから いえに いよう。", english: "It's cold, so let's stay home." },
  { level: "Everyday", groups: [["お店を"], ["ネットで"], ["予約しといたよ"]], reading: "おみせを ねっとで よやくしといたよ。", english: "I booked the restaurant online." },
  { level: "Everyday", groups: [["疲れたから"], ["今日は"], ["早く", "寝る"]], reading: "つかれたから きょうは はやく ねる。", english: "I'm tired, so I'm going to bed early today." },
  { level: "Everyday", groups: [["友だちに"], ["日本語を"], ["教えてもらった"]], reading: "ともだちに にほんごを おしえてもらった。", english: "I had a friend teach me Japanese." },
  { level: "Everyday", groups: [["明日の", "会議は"], ["何時からだっけ？"]], reading: "あしたの かいぎは なんじからだっけ？", english: "What time does tomorrow's meeting start again?" },
  { level: "Everyday", groups: [["昨日"], ["ちょっと"], ["飲みすぎた"]], reading: "きのう ちょっと のみすぎた。", english: "I drank a bit too much yesterday." },
  { level: "Everyday", groups: [["猫が"], ["ソファーで"], ["寝てる"]], reading: "ねこが そふぁーで ねてる。", english: "The cat is sleeping on the sofa." },
  { level: "Everyday", groups: [["スマホを"], ["電車に"], ["忘れちゃった"]], reading: "すまほを でんしゃに わすれちゃった。", english: "I left my phone on the train." },
  { level: "Everyday", groups: [["今日は"], ["傘を"], ["持っていったほうが", "いいよ"]], reading: "きょうは かさを もっていったほうが いいよ。", english: "You'd better take an umbrella today." },
  { level: "N5", groups: [["私は"], ["毎朝"], ["コーヒーを"], ["飲みます"]], reading: "わたしは まいあさ こーひーを のみます。", english: "I drink coffee every morning." },
  { level: "N5", groups: [["日曜日に"], ["母と"], ["デパートへ"], ["行きました"]], reading: "にちようびに ははと でぱーとへ いきました。", english: "I went to the department store with my mother on Sunday." },
  { level: "N5", groups: [["机の上に"], ["新しい", "本が"], ["あります"]], reading: "つくえのうえに あたらしい ほんが あります。", english: "There is a new book on the desk." },
  { level: "N5", groups: [["田中さんは"], ["図書館で"], ["日本語を"], ["勉強します"]], reading: "たなかさんは としょかんで にほんごを べんきょうします。", english: "Tanaka studies Japanese at the library." },
  { level: "N5", groups: [["昨日"], ["友だちと一緒に"], ["おいしいラーメンを"], ["食べました"]], reading: "きのう ともだちといっしょに おいしいらーめんを たべました。", english: "Yesterday I ate delicious ramen with my friend." },
  { level: "N5", groups: [["私の部屋には"], ["大きな", "テレビが"], ["あります"]], reading: "わたしのへやには おおきな てれびが あります。", english: "There is a big television in my room." },
  { level: "N4", groups: [["日本語が"], ["上手に"], ["話せるように", "なりたいです"]], reading: "にほんごが じょうずに はなせるように なりたいです。", english: "I want to become able to speak Japanese well." },
  { level: "N4", groups: [["宿題を", "忘れないように"], ["メモを"], ["しておきます"]], reading: "しゅくだいを わすれないように めもを しておきます。", english: "I will make a note so I don't forget my homework." },
  { level: "N4", groups: [["来週のテストのために"], ["毎晩"], ["遅くまで"], ["復習しています"]], reading: "らいしゅうのてすとのために まいばん おそくまで ふくしゅうしています。", english: "I'm reviewing late every night for next week's test." },
  { level: "N4", groups: [["雨が", "降るかもしれないので"], ["傘を"], ["持って行きます"]], reading: "あめが ふるかもしれないので かさを もっていきます。", english: "It might rain, so I will take an umbrella." },
  { level: "N4", groups: [["先生に"], ["質問があるなら"], ["早く"], ["聞いたほうがいいですよ"]], reading: "せんせいに しつもんがあるなら はやく きいたほうがいいですよ。", english: "If you have a question for the teacher, you had better ask soon." },
  { level: "N3", groups: [["健康のために"], ["毎日"], ["野菜をたくさん"], ["食べることに", "しています"]], reading: "けんこうのために まいにち やさいをたくさん たべることに しています。", english: "For my health, I make it a rule to eat a lot of vegetables every day." },
  { level: "N3", groups: [["日本に", "住んでいるうちに"], ["いろいろな名所を"], ["訪れたいです"]], reading: "にほんに すんでいるうちに いろいろなめいしょを おとずれたいです。", english: "While I live in Japan, I want to visit various famous places." },
  { level: "N3", groups: [["長時間の会議の末に"], ["ようやく"], ["新しい方針が"], ["決まりました"]], reading: "ちょうじかんのかいぎのすえに ようやく あたらしいほうしんが きまりました。", english: "After a long meeting, the new policy was finally decided." },
  { level: "N3", groups: [["努力したおかげで"], ["希望の大学に"], ["合格することが", "できました"]], reading: "どりょくしたおかげで きぼうのだいがくに ごうかくすることが できました。", english: "Thanks to my hard work, I got into the university I wanted." },
];
