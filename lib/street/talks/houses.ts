import type { HostShopId } from "@/lib/street/pixels";

/** More to talk about with whoever is at home in a house. See read.ts. Written by Claude, so the Japanese needs a fluent speaker's check. */
export const HOUSE_TALKS: Record<HostShopId, string> = {
  house: `
# 1 | A new neighbour
もう まち_に なれました_か。 = Have you got used to the town yet?
* はい、なれました。 = Yes, I have. > よかった！こまったら、いつ_でも どうぞ。 = Good! If you need anything, just ask.
* いいえ、まだ_です。 = No, not yet. > だいじょうぶ、すこし_ずつ_ね。 = It's fine, bit by bit.
ごみ_の ひ_は かようび_です_よ。 = Rubbish day is Tuesday.
+ かようび_です_ね。わかりました。 = Tuesday, right? I see.
- かいもの_です_ね。わかりました。 = Shopping, right? I see.
- かぞく_です_ね。わかりました。 = Family, right? I see.
みかん、たくさん あります。どうぞ。 = I have lots of mandarins. Please have some.
+ わあ、ありがとう ございます。 = Oh, thank you very much.
- わあ、いって きます。 = Oh, I'm off.
- わあ、さようなら。 = Oh, goodbye.
# 2 | The noise at night
きのう_の よる、へん_な おと_が した_ね。 = There was a strange noise last night.
+ うん、なん_の おと？ = Yes, what was it?
- うん、なん_の あじ？ = Yes, what flavour was it?
- うん、なん_の いろ？ = Yes, what colour was it?
やね_の うえ_から「ニャー」って… = From up on the roof, a "meow"...
* ご、ごめん。わたし_です… = S, sorry. That was me... > あはは、やっぱり！ = Haha, I knew it!
* だれ_か_な？ = I wonder who? > ふふふ、だれ_でしょう_ね。 = Hee hee, who indeed.
こんや_は ゆっくり ねよう_ね。 = Let's hope for a quiet night.
+ うん、おやすみ。 = Yes, good night.
- うん、おはよう。 = Yes, good morning.
- うん、いただきます。 = Yes, let me eat.
`,
  persimmon: `
# 0 | Which one is sweet?
あまい かき、あります_よ。 = I have sweet persimmons.
+ どれ_が あまい_です_か。 = Which one is sweet?
- だれ_が あまい_です_か。 = Who is sweet?
- いつ_が あまい_です_か。 = When is sweet?
これ_です。たべて みます_か。 = This one. Would you like to try it?
+ はい、いただきます。 = Yes, thank you.
- はい、いって きます。 = Yes, I'm off.
- はい、いりません。 = Yes, I don't need it.
くだもの_は なに_が すき_です_か。 = What fruit do you like?
* りんご_が すき_です。 = I like apples. > あき_の りんご_は さいこう_です。 = Autumn apples are the best.
* バナナ_が すき_です。 = I like bananas. > きいろい の_が たべごろ_です_よ。 = The yellow ones are ready to eat.
# 2 | A bird in the shop
こら！また とり_が かき_を たべてる！ = Hey! That bird is eating my persimmons again!
+ おいはらう？ = Shall I chase it away?
- おかね はらう？ = Will you pay?
- おさら あらう？ = Will you do the dishes?
うーん… でも、ちいさくて かわいい_ん_だ。 = Hmm... but it's small and cute.
* じゃ、ひとつ あげよう。 = Then let's give it one. > そう_だ_ね。きず_の ある の_を ね。 = You're right. One of the bruised ones.
* わたし_が はなして みる。 = I'll have a talk with it. > ねこ_が？とり、にげる_よ！ = A cat? The bird will run!
たま_も ひとつ たべる？ = Want one too, Tama?
+ うん、ありがとう！ = Yes, thanks!
- うん、ごめん_ね！ = Yes, sorry!
- うん、おはよう！ = Yes, good morning!
`,
  sushi: `
# 0 | At the counter
カウンター_へ どうぞ。 = Please sit at the counter.
+ はい、しつれいします。 = Thank you, excuse me.
- はい、いって らっしゃい。 = Yes, see you later.
- はい、たって います。 = Yes, I'm standing.
わさび_は だいじょうぶ_です_か。 = Is wasabi all right for you?
* はい、だいじょうぶ_です。 = Yes, it's fine. > つう_です_ね！ = You know your sushi!
* わさび なし_で おねがいします。 = Without wasabi, please. > はい、さび ぬき_です_ね。 = Sure, no wasabi.
おちゃ、あつい_です_よ。 = The tea is hot.
+ き_を つけます。 = I'll be careful.
- き_を きります。 = I'll cut a tree.
- さむい_です_ね。 = It's cold, isn't it?
# 2 | The fish market
けさ、よじ_に いちば_へ いった_よ。 = I went to the market at four this morning.
+ よじ？はやい_ね！ = At four? That's early!
- よじ？おそい_ね！ = At four? That's late!
- よる？くらい_ね！ = Night? It's dark!
おおきい マグロ_が あった_ん_だ。 = There was a huge tuna.
+ どのぐらい おおきい？ = How big?
- どのぐらい わかい？ = How young?
- どのぐらい からい？ = How spicy?
たま_の じゅうばい！ = Ten times your size!
* みたかった！ = I wish I'd seen it! > こんど つれて いく_よ。 = I'll take you next time.
* たべたかった！ = I wish I'd eaten it! > ははは、おなか こわす_ぞ！ = Ha ha ha, you'd get a stomach ache!
`,
  clock: `
# 1 | The broken clock
とけい_が とまりました_か。 = Has your clock stopped?
+ はい、うごきません。 = Yes, it doesn't move.
- はい、はしります。 = Yes, it runs away.
- はい、とまり_に いきます。 = Yes, I'll go and stay the night.
でんち_です_ね。すぐ なおります_よ。 = It's the battery. It'll be fixed soon.
+ よかった！いくら_です_か。 = Great! How much is it?
- よかった！だれ_です_か。 = Great! Who is it?
- ざんねん！おだいじ_に。 = Too bad! Get well soon.
ここ_で まちます_か。 = Will you wait here?
* はい、まちます。 = Yes, I'll wait. > では、おちゃ_を どうぞ。 = Then have some tea.
* いいえ、あと_で きます。 = No, I'll come back later. > はい、ごじ_まで_に どうぞ。 = Fine, please come by five.
# 2 | The oldest clock
この とけい、ひゃくねん まえ_の だ_よ。 = This clock is a hundred years old.
+ まだ うごく_の？ = Does it still work?
- まだ たべる_の？ = Are you still eating?
- もう ねた_の？ = Is it asleep already?
うごく_とも！でも、いつも ごふん おくれる。 = Of course! But it's always five minutes slow.
* なおさない_の？ = Won't you fix it? > ゆっくり_で いい_ん_だ_よ。わし_も な。 = Slow is fine. So am I.
* のんびりした とけい_だ_ね。 = What a relaxed clock. > はは、うまい こと いう_ね。 = Ha, well said.
おっ、もう こんな じかん_か。 = Oh, is it that late already?
+ ほんと_だ、かえる_ね。 = You're right, I'll go home.
- ほんと_だ、カエル_だ_ね。 = You're right, it's a frog.
- ほんと_だ、かう_ね。 = You're right, I'll buy it.
`,
  butcher: `
# 0 | What's for dinner?
こんばん_は なん_です_か。 = What's for dinner tonight?
* とんかつ_です。 = Pork cutlet. > じゃあ、この にく_が いい_です_よ。 = Then this meat is good.
* すきやき_です。 = Sukiyaki. > いい_です_ね！うすく きります_ね。 = Lovely! I'll cut it thin.
なんグラム_です_か。 = How many grams?
+ さんびゃく グラム ください。 = 300 grams, please.
- さんびゃく えん です。 = It's 300 yen.
- さんじ_に ください。 = At three o'clock, please.
コロッケ_も あげたて_です_よ。 = The croquettes are freshly fried too.
+ じゃあ、ひとつ ください。 = Then one, please.
- じゃあ、ひとり ください。 = Then one person, please.
- じゃあ、あげません。 = Then I won't give it to you.
# 2 | A big order
きょう_は いそがしい_ぞ！ = I'm busy today!
+ なに_か ある_の？ = Is something going on?
- なに_も ない_ね。 = There's nothing.
- だれ_か ねる_の？ = Is someone sleeping?
おまつり_の やきとり、ごひゃっぽん！ = Five hundred chicken skewers for the festival!
+ ごひゃっぽん？すごい！ = Five hundred? Wow!
- ごひゃくえん？やすい！ = Five hundred yen? Cheap!
- ごほん？すくない！ = Five? So few!
てつだって くれる_か？ = Will you give me a hand?
* いい_よ！ = Sure! > よし、くし_を くれ！つまみぐい なし_だ_ぞ！ = Good, pass the skewers! No nibbling!
* いっぽん くれる？ = Will I get one? > はは！おわったら にほん_だ！ = Ha! Two when we're done!
`,
  flower: `
# 0 | Flowers for someone
だれ_に あげます_か。 = Who are they for?
* ともだち_に あげます。 = For a friend. > では、ピンク_の はな_は どう_です_か。 = Then how about pink flowers?
* せんせい_に あげます。 = For my teacher. > では、しろい ゆり_は どう_です_か。 = Then how about white lilies?
カード_を つけます_か。 = Would you like a card with them?
+ はい、おねがいします。 = Yes, please.
- はい、つけもの_です。 = Yes, it's pickles.
- はい、かど_です。 = Yes, it's a corner.
なん_と かきます_か。 = What shall I write?
+ 「ありがとう」_と かいて ください。 = Please write "Thank you".
- 「いくら_です_か」_と かいて ください。 = Please write "How much is it?".
- えんぴつ_で たべて ください。 = Please eat it with a pencil.
# 2 | The flower that won't bloom
この はな、なかなか さかない_の。 = This flower just won't bloom.
+ ひ_が たりない_の_か_な。 = Maybe it needs more sun.
- しお_が たりない_の_か_な。 = Maybe it needs more salt.
- おかね_が たりない_の_か_な。 = Maybe it needs more money.
まど_の そば_に おいて みる。 = I'll try it by the window.
* うた_を うたう_の_は？ = How about singing to it? > いい_ね！「さいた さいた」って！ = Good idea! "They've bloomed, they've bloomed!"
* まいにち はなしかけよう。 = Let's talk to it every day. > じゃ、たま_も おねがい！ = Then you do it too, Tama!
あっ、みて！つぼみ！ = Oh, look! A bud!
+ ほんと_だ！もうすぐ さく_ね。 = You're right! It'll bloom soon.
- ほんと_だ！もうすぐ なく_ね。 = You're right! It'll cry soon.
- ほんと_だ！つぼ_だ_ね。 = You're right! It's a pot.
`,
  riceCake: `
# 0 | Three kinds of rice cakes
もち、やきたて_です_よ。 = The rice cakes are freshly grilled.
+ いい におい_です_ね。 = They smell good.
- いい おと_です_ね。 = They sound good.
- いい てんき_です_ね。 = It's nice weather.
あんこ_と しょうゆ、どちら_に します_か。 = Sweet bean paste or soy sauce?
* あんこ_に します。 = Bean paste, please. > あまくて おいしい_です_よ。 = Sweet and tasty.
* しょうゆ_に します。 = Soy sauce, please. > のり_も まきます_ね。 = I'll wrap it in seaweed too.
よく かんで たべて_ね。 = Chew it well.
+ はい、よく かみます。 = Yes, I'll chew it well.
- はい、よく かいます。 = Yes, I often buy it.
- はい、よく よみます。 = Yes, I read a lot.
# 2 | New Year
おしょうがつ_は もち_が たくさん うれる_の。 = I sell a lot of rice cakes at New Year.
+ いくつ_ぐらい？ = About how many?
- いつ_ぐらい？ = About when?
- だれ_ぐらい？ = About who?
いちにち_に せんこ！ = A thousand a day!
+ せんこ！うで、いたくない？ = A thousand! Don't your arms hurt?
- せんえん！さいふ、いたくない？ = 1,000 yen! Doesn't your wallet hurt?
- せんにん！みんな たべた？ = A thousand people! Did you eat them all?
もちつき、やって みる？ = Want to try pounding rice?
* やる！よいしょ！ = Yes! Heave-ho! > じょうず、じょうず！ = Very good, very good!
* みてる_ね。 = I'll watch. > じゃ、あじみ_を おねがい。 = Then you can do the tasting.
`,
  bath: `
# 1 | First time at the bath house
せんとう_は はじめて_です_か。 = Is this your first time at a bath house?
+ はい、はじめて_です。 = Yes, it's my first time.
- はい、せんえん_です。 = Yes, it's 1,000 yen.
- はい、せんせい_です。 = Yes, I'm a teacher.
さき_に からだ_を あらいます_よ。 = You wash yourself first.
+ はい、あらって から はいります。 = Yes, I'll wash, then get in.
- はい、はいって から あらいます。 = Yes, I'll get in, then wash.
- はい、わらって から はいります。 = Yes, I'll laugh, then get in.
あつい おゆ_と ぬるい おゆ、どちら_が いい_です_か。 = The hot bath or the warm one?
* あつい の_が いい_です。 = The hot one. > つよい_です_ね！ = You're tough!
* ぬるい の_が いい_です。 = The warm one. > ゆっくり はいれます_ね。 = Then you can take your time.
# 2 | After the bath
ふう、さっぱりした！ = Phew, that was refreshing!
+ きもち よかった_ね！ = That felt good!
- きもち わるかった_ね！ = That felt bad!
- きもの よかった_ね！ = The kimono was good!
やっぱり ぎゅうにゅう_だ_よ_ね。 = It has to be milk now, right?
* コーヒーぎゅうにゅう！ = Coffee milk! > おっ、わかってる_ね！ = Oh, you know what's good!
* ふつう_の ぎゅうにゅう！ = Plain milk! > ねこ_だ_から_ね！ = You're a cat, after all!
かぜ ひかない_で_ね。 = Don't catch a cold.
+ うん、すぐ かえる_よ。 = OK, I'll go straight home.
- うん、かぜ_を かう_よ。 = OK, I'll buy a cold.
- うん、ギター_を ひく_よ。 = OK, I'll play the guitar.
`,
  bird: `
# 1 | Feeding time
とり_に ごはん_を あげて みます_か。 = Would you like to feed the bird?
+ はい、あげたい_です。 = Yes, I'd like to.
- はい、かぶりたい_です。 = Yes, I'd like to wear it on my head.
- はい、とりたい_です。 = Yes, I'd like to take it.
て_を ゆっくり だして ください。 = Hold out your hand slowly.
+ こう_です_か。 = Like this?
- どう いたしまして。 = You're welcome.
- だれ_の て_です_か。 = Whose hand is it?
あっ、て_に のりました！ = Oh, it's on your hand!
* かるい_です_ね！ = It's so light! > はい、さんじゅう グラム_です。 = Yes, it weighs 30 grams.
* くすぐったい_です！ = It tickles! > ははは、あし_が ちいさい_から_ね。 = Ha ha ha, that's its tiny feet.
# 2 | The talking bird
そら_が ことば_を おぼえた_よ！ = Sora has learned to talk!
+ えっ、なん_て いう_の？ = Really? What does it say?
- えっ、なん_で たべる_の？ = Really? What does it eat with?
- えっ、いつ おわる_の？ = Really? When does it end?
「たま、おはよう！」 = "Good morning, Tama!"
* おはよう、そら！ = Good morning, Sora! > 「おなか すいた！」 = "I'm hungry!"
* すごい！てんさい！ = Wow! What a genius! > 「てんさい！てんさい！」 = "Genius! Genius!"
まいにち れんしゅうした_ん_だ。 = We practised every day.
+ わたし_の にほんご_と おなじ_だ_ね。 = Just like me and my Japanese.
- わたし_の くつした_と おなじ_だ_ね。 = Just like me and my socks.
- まいにち わすれた_ん_だ_ね。 = You forgot every day.
`,
  book: `
# 1 | A book for you
どんな はなし_が すき_です_か。 = What kind of stories do you like?
* おもしろい はなし_です。 = Funny stories. > じゃあ、この まんが_は どう_です_か。 = Then how about this comic?
* こわい はなし_です。 = Scary stories. > よる_は よまない ほう_が いい_です_よ… = Better not read it at night...
ひらがな_だけ_の ほん_も あります。 = We have books in hiragana only too.
+ それ_なら よめます！ = I can read that!
- それ_なら のめます！ = I can drink that!
- それ_なら とべます！ = I can fly that!
ゆっくり みて ください_ね。 = Please take your time looking around.
+ はい、ありがとう ございます。 = Yes, thank you very much.
- はい、いそいで います。 = Yes, I'm in a hurry.
- はい、おやすみなさい。 = Yes, good night.
# 2 | The last page
この ほん、さいご_の ページ_が ない！ = The last page of this book is missing!
+ えっ、どう なった_の？ = What, so how did it end?
- えっ、いくら なった_の？ = What, so how much did it get?
- えっ、もう たべた_の？ = What, did you eat it already?
わからない_ん_だ。どう なった と おもう？ = I don't know. How do you think it ended?
* しあわせ_に なった！ = They were happy! > うん、わたし_も そう おもう。 = Yes, I think so too.
* ねこ_が たすけた！ = A cat saved the day! > あはは、ねこ、でて こない_よ！ = Haha, there's no cat in it!
あっ、ここ_に あった！ = Oh, here it is!
+ よかった！はやく よんで！ = Great! Read it, quick!
- よかった！はやく のんで！ = Great! Drink it, quick!
- よかった！はやく すてて！ = Great! Throw it away, quick!
`,
  wear: `
# 1 | Choosing shoes
シューズ_を おさがし_です_か。 = Are you looking for shoes?
+ はい、はしる くつ_が ほしい_です。 = Yes, I want running shoes.
- はい、はしる くに_が ほしい_です。 = Yes, I want a running country.
- はい、くつ_が はしります。 = Yes, the shoes run.
かるい の_と じょうぶ_な の、どちら_が いい_です_か。 = Light ones or strong ones?
* かるい の_が いい_です。 = Light ones. > はやく はしれます_よ！ = You'll run fast!
* じょうぶ_な の_が いい_です。 = Strong ones. > やま_も あるけます_よ。 = You can walk in the mountains too.
すこし あるいて みて ください。 = Please walk around a little.
+ はい。あっ、いい_です_ね！ = OK. Oh, these are good!
- はい。あっ、おいしい_です_ね！ = OK. Oh, these are tasty!
- はい。もう ねました。 = OK. I'm asleep already.
# 2 | A team shirt
チーム_の ユニホーム、つくらない？ = Shall we make a team uniform?
+ いい_ね！なん_の チーム？ = Good idea! What team?
- いい_ね！なん_の ケーキ？ = Good idea! What cake?
- いい_ね！なんじ_の チーム？ = Good idea! What time team?
ねこ_チーム！なにいろ_に する？ = Team Cat! What colour shall we pick?
* オレンジ！ = Orange! > めだつ_ね！さいこう！ = It stands out! Perfect!
* くろ！ = Black! > かっこいい！でも なつ_は あつい_よ。 = Cool! But hot in summer.
せなか_に なまえ_を いれる_ね。 = I'll put your name on the back.
+ やった！ありがとう！ = Yay! Thank you!
- やった！いただきます！ = Yay! Let me eat!
- だめ！さかな_に いれて！ = No! Put it in the fish!
`,
  cake: `
# 0 | A birthday cake
たんじょうび_の ケーキ_です_か。 = Is it a birthday cake?
+ はい、ともだち_の たんじょうび_です。 = Yes, it's my friend's birthday.
- はい、ともだち_の げつようび_です。 = Yes, it's my friend's Monday.
- はい、ともだち_の ケーキ_に のります。 = Yes, I'll ride on my friend's cake.
チョコレート_と いちご、どちら_に します_か。 = Chocolate or strawberry?
* チョコレート_に します。 = Chocolate, please. > はい、いちばん にんき_です。 = Certainly, that's the most popular.
* いちご_に します。 = Strawberry, please. > きょう_の いちご_は あまい_です_よ。 = Today's strawberries are sweet.
ろうそく_は なんぼん_です_か。 = How many candles?
+ はっぽん おねがいします。 = Eight, please.
- はちにん おねがいします。 = Eight people, please.
- はちじ_に おねがいします。 = At eight o'clock, please.
# 2 | A cake that fell
ああっ！ケーキ_が おちた！ = Aah! I dropped the cake!
+ だいじょうぶ？けが ない？ = Are you all right? Not hurt?
- だいじょうぶ？おいしかった？ = Are you all right? Was it good?
- おめでとう！なんさい？ = Congratulations! How old?
ごじかん_も かかった_の_に… = And it took me five hours...
* いっしょ_に つくろう！ = Let's make it again together! > ありがとう… たま_は やさしい_ね。 = Thank you... You're kind, Tama.
* ここ_は まだ たべられる_よ。 = This part can still be eaten. > あはは、じゃ、はんぶん_ずつ！ = Haha, half each, then!
よし、つぎ_は もっと いい の_を つくる！ = Right, the next one will be even better!
+ うん、その ちょうし！ = Yes, that's the spirit!
- うん、その いちご！ = Yes, that strawberry!
- うん、その かさ！ = Yes, that umbrella!
`,
  iceCream: `
# 0 | Cone or cup
コーン_と カップ、どちら_に します_か。 = A cone or a cup?
* コーン_に します。 = A cone, please. > おとさない_で_ね！ = Don't drop it!
* カップ_に します。 = A cup, please. > はい、スプーン_も どうぞ。 = Here you are, and a spoon.
なん_の あじ_が いい_です_か。 = What flavour would you like?
+ バニラ_が いい_です。 = Vanilla, please.
- バス_が いい_です。 = A bus, please.
- バイク_が いい_です。 = A motorbike, please.
はやく たべない_と、とけます_よ。 = It will melt if you don't eat it soon.
+ あっ、いただきます！ = Oh, I'll eat it now!
- あっ、あした たべます！ = Oh, I'll eat it tomorrow!
- あっ、とけい_です_ね！ = Oh, it's a clock!
# 2 | A strange flavour
しんしょうひん_だ_よ！さかな アイス！ = A new product! Fish ice cream!
* たべたい！ = I want some! > さすが ねこ！ = Just what I'd expect from a cat!
* えっ、さかな… = Oh, fish... > だいじょうぶ、あまい_から！ = It's fine, it's sweet!
どう？おいしい？ = How is it? Good?
+ びっくりした！おいしい！ = What a surprise! It's good!
- びっくりした！おもい！ = What a surprise! It's heavy!
- びっくりした！おそい！ = What a surprise! It's late!
つぎ_は なに あじ_に しよう？ = What flavour shall I do next?
+ メロン あじ_が いい！ = Melon would be good!
- メガネ あじ_が いい！ = Glasses would be good!
- ドア あじ_が いい！ = Door would be good!
`,
  steak: `
# 0 | How would you like it?
やきかた_は どう します_か。 = How would you like it cooked?
* レア_で おねがいします。 = Rare, please. > はい、さっと やきます。 = Sure, just a quick sear.
* ウェルダン_で おねがいします。 = Well done, please. > はい、よく やきます_ね。 = Sure, I'll cook it through.
ライス_と パン、どちら_に します_か。 = Rice or bread?
+ ライス_を おねがいします。 = Rice, please.
- ライト_を おねがいします。 = A light, please.
- ライオン_を おねがいします。 = A lion, please.
おさら_が あつい_です_よ。 = The plate is hot.
+ はい、さわりません。 = OK, I won't touch it.
- はい、すわりません。 = OK, I won't sit.
- はい、さむい_です。 = Yes, I'm cold.
# 2 | A secret sauce
うち_の ソース_は ひみつ_だ_よ。 = Our sauce is a secret.
+ なに_が はいってる_の？ = What's in it?
- なに_が ひかってる_の？ = What's shining?
- だれ_が はらってる_の？ = Who's paying?
ひとつ_だけ おしえる。くだもの_だ_よ。 = I'll tell you one thing. It's a fruit.
* りんご？ = Apple? > あたり！でも、ほか_に も ある_よ。 = Right! But there's more.
* バナナ？ = Banana? > はは、それ_は デザート_だ_よ。 = Ha, that's for dessert.
だれ_に_も いっちゃ だめ_だ_よ。 = You mustn't tell anyone.
+ わかった、ひみつ_に する。 = Got it, I'll keep it secret.
- わかった、みんな_に いう。 = Got it, I'll tell everyone.
- わかった、ソース_に する。 = Got it, I'll go with sauce.
`,
  tennis: `
# 1 | The first lesson
ラケット_は こう もちます。 = You hold the racket like this.
+ こう_です_か。 = Like this?
- いくつ_です_か。 = How many?
- いつ もちます_か。 = When do I hold it?
ボール_を よく みて ください。 = Keep your eyes on the ball.
+ はい、よく みます。 = Yes, I'll watch it.
- はい、よく のみます。 = Yes, I drink a lot.
- はい、よく ねます。 = Yes, I sleep a lot.
ナイスショット！もう いっかい？ = Nice shot! One more?
* はい、もう いっかい！ = Yes, one more! > いい_です_ね！どんどん いきましょう！ = Good! Let's keep going!
* みず_を のみたい_です。 = I'd like some water. > そう_です_ね。すこし やすみましょう。 = Right. Let's take a short break.
# 2 | The match
あした、しあい_な_ん_だ。 = I have a match tomorrow.
+ あいて_は つよい？ = Is the other player strong?
- あいて_は しょっぱい？ = Is the other player salty?
- あいて_は なんえん？ = How much is the other player?
すごく つよい。いちど_も かって ない… = Very strong. I've never won...
* こんど_は かてる_よ！ = You'll win this time! > よし、しんじる_よ！ = Right, I'll believe you!
* たのしんで_ね！ = Have fun! > そう_だ_ね。それ_が いちばん_だ。 = You're right. That's what matters.
おうえん、おねがい！ = Cheer for me!
+ まかせて！おおきい こえ_で する_よ！ = Leave it to me! I'll be loud!
- まかせて！しずか_に ねる_よ！ = Leave it to me! I'll sleep quietly!
- まかせて！ボール_を たべる_よ！ = Leave it to me! I'll eat the ball!
`,
  coffee: `
# 0 | A seat by the window
おひとりさま_です_か。 = Just one person?
+ はい、ひとり_です。 = Yes, just me.
- はい、ひとつ_です。 = Yes, one thing.
- はい、ひだり_です。 = Yes, on the left.
まど_の そば_の せき_へ どうぞ。 = Please take the seat by the window.
+ いい せき_です_ね。 = It's a nice seat.
- いい せき_が でます_ね。 = That's a nice cough.
- いい あし_です_ね。 = They're nice feet.
ホット_と アイス、どちら_に します_か。 = Hot or iced?
* ホット_を おねがいします。 = Hot, please. > ねこじた_です_か？き_を つけて。 = Is your tongue sensitive to heat? Be careful.
* アイス_を おねがいします。 = Iced, please. > はい、すぐ おもちします。 = Certainly, right away.
# 2 | Latte art
みて、ラテアート。なに_に みえる？ = Look, latte art. What does it look like?
* ねこ！ = A cat! > せいかい！たま_だ_よ。 = Correct! It's you, Tama.
* くま！ = A bear! > えっ… ねこ_な_ん_だ_けど… = Oh... it's meant to be a cat...
のむ_の、もったいない？ = Does it seem a waste to drink it?
+ うん、しゃしん とって から！ = Yes, a photo first!
- うん、しゃしん のんで から！ = Yes, I'll drink a photo first!
- うん、もう ない_から！ = Yes, because it's gone!
また あたらしい え、かんがえる_よ。 = I'll think of another new picture.
+ つぎ_は さかな_が いい！ = Do a fish next!
- つぎ_の えき_が いい！ = The next station is good!
- つぎ_は あさって_が いい！ = The day after tomorrow is good!
`,
  phone: `
# 1 | A new case
ケース_を おさがし_です_か。 = Are you looking for a case?
+ はい、じょうぶ_な の_が いい_です。 = Yes, I'd like a strong one.
- はい、じょうず_な の_が いい_です。 = Yes, I'd like a skilful one.
- はい、おいしい の_が いい_です。 = Yes, I'd like a tasty one.
ねこ_の みみ_つき_も あります_よ。 = We have one with cat ears too.
* それ_に します！ = I'll take that one! > おそろい_です_ね！ = You'll match!
* ちょっと はずかしい_です。 = That's a bit embarrassing. > では、シンプル_な の_を どうぞ。 = Then here's a plain one.
フィルム_は はります_か。 = Shall I put on a screen protector?
+ はい、はって ください。 = Yes, please put one on.
- はい、はしって ください。 = Yes, please run.
- はい、はいって ください。 = Yes, please come in.
# 2 | No battery
あっ、じゅうでん_が ない！ = Oh, my battery's flat!
+ えっ、スマホ_の みせ_な_の_に？ = What, in a phone shop?
- えっ、パン_の みせ_な_の_に？ = What, in a bakery?
- えっ、やすみ_な_の_に？ = What, on a day off?
あはは、いつも わすれちゃう。 = Haha, I always forget.
* ケーブル、かして！ = Lend me a cable! > はい、うりもの_だ_けど_ね！ = Here, though it's for sale!
* すこし スマホ、やすもう。 = Let's take a break from phones. > いい_ね。さんぽ、いこう_か。 = Good idea. Let's go for a walk.
そら、きれい！とりたい！ = The sky is beautiful! I want a photo!
+ でも、じゅうでん ない_よ！ = But your battery's flat!
- でも、そら ない_よ！ = But there's no sky!
- でも、くつ ない_よ！ = But there are no shoes!
`,
  tyre: `
# 1 | A strange sound
くるま_から へん_な おと_が します_か。 = Is your car making a strange noise?
+ はい、「ガタガタ」_と いいます。 = Yes, it goes "rattle, rattle".
- はい、「いただきます」_と いいます。 = Yes, it says "let me eat".
- はい、おと_は あかい_です。 = Yes, the noise is red.
ちょっと みて みましょう。 = Let me take a look.
+ おねがいします。 = Yes, please.
- おまたせしました。 = Sorry to keep you waiting.
- おかえりなさい。 = Welcome home.
あっ、なか_に ボール_が ありました！ = Oh, there was a ball inside!
* わたし_の です！ = That's mine! > ははは、あそぶ とき_は そと_で_ね。 = Ha ha ha, play outside, please.
* だれ_の でしょう？ = I wonder whose it is? > ねこ_の け_が ついて います_よ… = There's cat hair on it...
# 2 | The old car
この くるま、おれ_より としうえ_な_ん_だ。 = This car is older than me.
+ えっ、なんねん まえ_の？ = Really? How many years old?
- えっ、なんねん あと_の？ = Really? From how many years ahead?
- えっ、なんばん_の バス？ = Really? Which number bus?
ごじゅうねん。まだ はしる_ぞ。 = Fifty years. And it still runs.
* のせて！ = Give me a ride! > よし、うみ_まで いこう！ = Right, let's go to the sea!
* かっこいい いろ！ = What a cool colour! > だろ？じぶん_で ぬった_ん_だ。 = Isn't it? I painted it myself.
エンジン、かける_ぞ！ = I'm starting the engine!
+ うん！しゅっぱつ！ = Yes! Let's go!
- うん！とうちゃく！ = Yes! We've arrived!
- うん！メガネ、かける_ね！ = Yes! I'll put on glasses!
`,
  hotel: `
# 1 | Breakfast
ちょうしょく_は しちじ_から_です。 = Breakfast is from seven.
+ なんじ_まで_です_か。 = Until what time?
- なんにん_まで_です_か。 = Until how many people?
- なんかい_まで_です_か。 = Up to which floor?
くじ_まで_です。わしょく_と ようしょく、どちら_に します_か。 = Until nine. Japanese or Western style?
* わしょく_に します。 = Japanese, please. > さかな_と みそしる_です_よ。 = That's fish and miso soup.
* ようしょく_に します。 = Western, please. > パン_と たまご_です_よ。 = That's bread and eggs.
おへや_の カギ_です。 = Here is your room key.
+ ありがとう ございます。 = Thank you very much.
- どういたしまして。 = You're welcome.
- カキ_は おいしい_です_ね。 = Oysters are tasty.
# 2 | A famous guest
ねえ、いま、ゆうめい_な ひと_が とまってる_の。 = You know, someone famous is staying here now.
+ えっ、だれ？だれ？ = What, who? Who?
- えっ、いくら？いくら？ = What, how much? How much?
- えっ、とまらない_の？ = What, it won't stop?
いえない_よ。しごと_だ_から_ね。 = I can't tell. It's my job.
+ そっか、えらい_ね。 = I see, good for you.
- そっか、からい_ね。 = I see, it's spicy.
- そっか、くらい_ね。 = I see, it's dark.
ヒント。うた_を うたう ひと。 = A hint. Someone who sings.
* サイン、ほしい！ = I want an autograph! > あ、うしろ！うしろ_に いる！ = Oh, behind you! Right behind you!
* わたし_も うたう_よ！ = I sing too! > ねこ_の うた？ききたい！ = Cat songs? Let me hear!
`,
  tower: `
# 1 | How tall is it?
この タワー_は にひゃく メートル_です。 = This tower is 200 metres tall.
+ たかい_です_ね！ = That's tall!
- やすい_です_ね！ = That's cheap!
- ちいさい_です_ね！ = That's small!
エレベーター_と かいだん、どちら_で いきます_か。 = Will you take the lift or the stairs?
* エレベーター_で いきます。 = The lift. > いっぷん_で つきます_よ。 = You'll be there in one minute.
* かいだん_で いきます。 = The stairs. > せんだん_です_よ！がんばって！ = There are a thousand steps! Good luck!
うえ_に カフェ_も あります。 = There's a café at the top too.
+ じゃ、そこ_で やすみます。 = Then I'll have a rest there.
- じゃ、そこ_で およぎます。 = Then I'll swim there.
- じゃ、カバン_も あります。 = Then there's a bag too.
# 2 | The lights go on
もうすぐ ライト_が つく_よ。 = The lights will come on soon.
+ なにいろ_に なる_の？ = What colour will they be?
- なんじ_に なる_の？ = What time will they be?
- なんさい_に なる_の？ = How old will they be?
きょう_は あお！ひ_に よって ちがう_ん_だ。 = Blue today! It changes from day to day.
* あお、すき！ = I like blue! > わたし_も。うみ みたい_で_しょ？ = Me too. It's like the sea, isn't it?
* ピンク_の ひ_も ある？ = Are there pink days too? > うん、はる_は ピンク_だ_よ。 = Yes, it's pink in spring.
さん、に、いち… = Three, two, one...
+ わあ、きれい！ = Wow, beautiful!
- わあ、まずい！ = Wow, it tastes bad!
- わあ、うるさい！ = Wow, how noisy!
`,
  dumplings: `
# 0 | A snack on the way
おだんご、いかが_です_か。 = How about some dumplings?
+ はい、いっぽん ください。 = Yes, one stick, please.
- はい、いっぴき ください。 = Yes, one animal, please.
- はい、いちまい ください。 = Yes, one sheet, please.
どこ_から あるいて きました_か。 = Where did you walk from?
* えき_から きました。 = From the station. > それ_は つかれた_でしょう。 = You must be tired.
* やま_から きました。 = From the mountain. > まあ、すごい！もう いっぽん どうぞ。 = Oh my! Have another one.
ここ_に すわって、やすんで ください。 = Please sit here and rest.
+ ありがとう ございます。 = Thank you very much.
- いらっしゃいませ。 = Welcome to our shop.
- いって まいります。 = I'll be on my way.
# 2 | Counting in threes
だんご_が みっつ。なぜ みっつ_か しってる？ = Three dumplings. Do you know why it's three?
+ ううん、なん_で？ = No, why?
- ううん、なんじ？ = No, what time?
- うん、よっつ！ = Yes, four!
さくら、ゆき、くさ_の いろ_な_の_よ。 = They're the colours of blossom, snow and grass.
* きれい_な はなし！ = What a pretty story! > そう？ふるい はなし_な_の。 = Isn't it? It's an old one.
* わたし_は ぜんぶ すき！ = I like them all! > ほほほ、くいしんぼう_ね。 = Ho ho ho, you do love food.
はい、おちゃ_も どうぞ。 = Here, have some tea too.
+ ありがとう。ほっと する。 = Thanks. That's soothing.
- ありがとう。はっと する。 = Thanks. I'm startled.
- ごめん。いま いえ_に いる。 = Sorry. I'm at home now.
`,
  mountain: `
# 0 | Ready to climb?
やま_に のぼります_か。 = Are you going to climb the mountain?
+ はい、のぼりたい_です。 = Yes, I'd like to climb it.
- はい、のみたい_です。 = Yes, I'd like to drink it.
- はい、のこり_です。 = Yes, it's what's left.
みず_と ちず_を もちました_か。 = Do you have water and a map?
* はい、もちました。 = Yes, I do. > かんぺき_です！いきましょう。 = Perfect! Let's go.
* あっ、わすれました。 = Oh, I forgot. > ここ_に あります_よ。どうぞ。 = I have some here. Please take them.
うえ_は さむい_です_よ。 = It's cold at the top.
+ じゃ、コート_を きます。 = Then I'll wear a coat.
- じゃ、コート_を きります。 = Then I'll cut a coat.
- じゃ、アイス_を かいます。 = Then I'll buy ice cream.
# 2 | At the top
ついた！やっほー！ = We made it! Yoo-hoo!
+ やっほー！ = Yoo-hoo!
- しー！しずか_に！ = Shh! Be quiet!
- もしもし！ = Hello? (On the phone.)
やま_で たべる おにぎり_は さいこう_だ_ね。 = Nothing beats a rice ball on a mountain.
* もう ひとつ ある？ = Is there another one? > ある_よ。うめ_だ_けど いい？ = There is. It's pickled plum, all right?
* けしき_も さいこう！ = The view is the best too! > ほら、あれ_が ふじさん_だ_よ。 = Look, that's Mount Fuji.
くま_が でたら、どう する？ = What would you do if a bear came?
+ ゆっくり さがる。 = Back away slowly.
- いっしょ_に おどる。 = Dance with it.
- かたな_を あらう。 = Wash a sword.
`,
  pottery: `
# 0 | Making a cup
ちゃわん_を つくって みます_か。 = Would you like to make a tea bowl?
+ はい、つくりたい_です。 = Yes, I'd like to.
- はい、つかれたい_です。 = Yes, I'd like to be tired.
- はい、つめたい_です。 = Yes, it's cold.
つち_は どう_です_か。 = How does the clay feel?
* つめたい_です。 = It's cold. > すぐ なれます_よ。 = You'll soon get used to it.
* やわらかい_です。 = It's soft. > はい、やさしく さわって ください。 = Yes, touch it gently.
できました_ね。らいしゅう やきます。 = It's done. I'll fire it next week.
+ らいしゅう、とり_に きます。 = I'll come and get it next week.
- せんしゅう、とり_に きます。 = I'll come and get it last week.
- らいしゅう、とり_が なきます。 = Next week, birds will sing.
# 2 | The cracked bowl
この ちゃわん、われちゃった_ん_だ。 = This tea bowl got broken.
+ えっ、すてる_の？ = Oh, will you throw it away?
- えっ、たべる_の？ = Oh, will you eat it?
- えっ、わらう_の？ = Oh, will you laugh?
すてない_よ。きん_で なおす_ん_だ。 = No. I'll mend it with gold.
+ きん_で？すごい！ = With gold? Wow!
- きんじょ_で？ちかい！ = In the neighbourhood? That's near!
- きのう_で？おそい！ = With yesterday? That's late!
まえ_より きれい_だろう？ = Isn't it more beautiful than before?
* うん、ずっと きれい！ = Yes, much more! > きず_も たいせつ_な ん_だ_よ。 = The cracks matter too, you see.
* せかい_に ひとつ_だけ_だ_ね。 = It's the only one in the world. > そう、いい こと いう_ね。 = Yes, well said.
`,
  moon: `
# 0 | Tonight's sky
こんや_は つき_が きれい_です_ね。 = The moon is beautiful tonight.
+ はい、まるい_です_ね。 = Yes, it's so round.
- はい、まずい_です_ね。 = Yes, it tastes bad.
- はい、わるい_です_ね。 = Yes, it's bad.
つき_に なに_が みえます_か。 = What do you see in the moon?
* うさぎ_が みえます。 = I see a rabbit. > にほん_で_は みんな そう いいます。 = That's what everyone in Japan says.
* ねこ_が みえます。 = I see a cat. > えっ？あっ、ほんとう_です_ね！ = What? Oh, you're right!
あっ、ながれぼし！ = Oh, a shooting star!
+ どこ_です_か！ = Where?
- いくら_です_か！ = How much is it?
- だれ_です_か！ = Who is it?
# 2 | A wish
ながれぼし_に なに_を おねがいする？ = What would you wish for on a shooting star?
* にほんご_が じょうず_に なりたい！ = To be good at Japanese! > もう じょうず_だ_よ。 = You're good already.
* さかな_が たくさん ほしい！ = Lots of fish! > ふふ、うみ_に おねがいして_ね。 = Hee hee, ask the sea for that.
わたし_は、うちゅう_に いきたい。 = I want to go to space.
+ すてき_な ゆめ_だ_ね。 = That's a lovely dream.
- すてき_な ゆき_だ_ね。 = That's lovely snow.
- すてき_な ゆか_だ_ね。 = That's a lovely floor.
いつ_か、つき_から でんわする_ね。 = Someday I'll call you from the moon.
+ うん、まってる！ = Yes, I'll be waiting!
- うん、もってる！ = Yes, I have it!
- うん、にてる！ = Yes, it looks alike!
`,
  photo: `
# 0 | Say cheese
しゃしん_を とります_よ。わらって！ = I'm taking the photo. Smile!
+ はい、チーズ！ = Say cheese!
- はい、しずか_に。 = Yes, be quiet.
- はい、なきます。 = Yes, I'll cry.
もう いちまい とります_か。 = Shall I take one more?
* はい、おねがいします。 = Yes, please. > こんど_は ジャンプ！ = This time, jump!
* いいえ、だいじょうぶ_です。 = No, that's fine. > では、みて みましょう。 = Then let's have a look.
め_を つぶって います_ね… = Your eyes are closed...
+ すみません、もう いちど！ = Sorry, once more!
- すみません、もう いちじ！ = Sorry, one o'clock already!
- すみません、もう いちご！ = Sorry, strawberry already!
# 2 | An old photo
この しゃしん、だれ_だ と おもう？ = Who do you think this is in the photo?
* こども_の とき？ = You as a child? > そう！ごさい_の ぼく_だ_よ。 = Yes! That's me at five.
* ゆうめい_な ひと？ = Someone famous? > はは！ぼく_だ_よ、ぼく！ = Ha! It's me, me!
はじめて カメラ_を もらった ひ_な_ん_だ。 = It's the day I got my first camera.
+ うれしそう_な かお_だ_ね。 = You look so happy.
- おいしそう_な かお_だ_ね。 = You look so tasty.
- うれしそう_な かさ_だ_ね。 = The umbrella looks so happy.
いま_も その カメラ_を つかってる_よ。 = I still use that camera.
+ ものもち_が いい_ね！ = You take good care of things!
- ものすごく いたい_ね！ = That really hurts!
- もう すてた_ん_だ_ね！ = So you threw it away!
`,
  school: `
# 0 | Studying kanji
かんじ_の べんきょう_は どう_です_か。 = How are your kanji studies going?
* たのしい_です。 = It's fun. > それ_は すばらしい！ = That's wonderful!
* むずかしい_です。 = It's difficult. > みんな そう_です。だいじょうぶ_です_よ。 = It is for everyone. You'll be fine.
かんじ_は え_から できました。 = Kanji came from pictures.
+ え_から_です_か。おもしろい_です_ね。 = From pictures? That's interesting.
- えき_から_です_か。とおい_です_ね。 = From the station? That's far.
- いえ_から_です_か。ちかい_です_ね。 = From home? That's near.
まいにち ひとつ、おぼえましょう。 = Let's learn one every day.
+ はい、がんばります。 = Yes, I'll do my best.
- はい、わすれます。 = Yes, I'll forget them.
- はい、ひとり_です。 = Yes, I'm alone.
# 2 | The first class
せんせい_に なって、よんじゅうねん_だ。 = I've been a teacher for forty years.
+ よんじゅうねん！すごい！ = Forty years! Wow!
- よんじゅうにん！せまい！ = Forty people! It's cramped!
- よじゅっぷん！みじかい！ = Forty minutes! That's short!
さいしょ_の ひ_は、きんちょうして こえ_が でなかった。 = On my first day I was so nervous I lost my voice.
* どう した_の？ = What did you do? > こくばん_に「おはよう」_と かいた_ん_だ_よ。 = I wrote "Good morning" on the blackboard.
* わたし_も きんちょうする。 = I get nervous too. > いい ん_だ_よ。がんばってる しょうこ_だ。 = That's fine. It shows you're trying.
せいと_は みんな わらって くれた_よ。 = All the pupils smiled.
+ いい クラス_だ_ね。 = What a nice class.
- いい グラス_だ_ね。 = What a nice glass.
- いい ガラス_だ_ね。 = What nice window glass.
`,
  trains: `
# 0 | Driving a train
でんしゃ_が すき_です_か。 = Do you like trains?
+ はい、だいすき_です。 = Yes, I love them.
- はい、だいどころ_です。 = Yes, it's a kitchen.
- はい、だいこん_です。 = Yes, it's a radish.
うんてんせき_を みます_か。 = Would you like to see the driver's seat?
+ いいん_です_か！みたい_です！ = May I? I'd love to!
- いいん_です_か！ねむい_です！ = May I? I'm sleepy!
- いいえ、いす_です！ = No, it's a chair!
どの ボタン_が き_に なります_か。 = Which button are you curious about?
* あかい ボタン_です。 = The red button. > それ_は だめ！とまります！ = Not that one! It stops the train!
* おおきい ボタン_です。 = The big button. > それ_は「ポーッ！」_です。どうぞ！ = That's the "toot!" one. Go ahead!
# 2 | The last train
さいしゅう でんしゃ_は しずか_だ_よ。 = The last train is quiet.
+ みんな ねてる_の？ = Is everyone asleep?
- みんな はしってる_の？ = Is everyone running?
- みんな かってる_の？ = Is everyone buying?
うん。だから、やさしく とまる_ん_だ。 = Yes. So I stop gently.
* やさしい_ね。 = That's kind. > おこしたら かわいそう_だ_から_ね。 = I'd feel bad if I woke them.
* でも、えき、すぎちゃう_よ！ = But they'll miss their stop! > だいじょうぶ、アナウンス_は おおきい_よ！ = It's fine, the announcement is loud!
しゅうてん_で ほし_を みる_の_が すき_な_ん_だ。 = I like to watch the stars at the last stop.
+ いい じかん_だ_ね。 = That's a nice time.
- いい じてんしゃ_だ_ね。 = That's a nice bicycle.
- いい じしん_だ_ね。 = That's a nice earthquake.
`,
  bank: `
# 0 | Opening an account
こうざ_を つくります_か。 = Would you like to open an account?
+ はい、おねがいします。 = Yes, please.
- はい、おやすみなさい。 = Yes, good night.
- はい、おさら_です。 = Yes, it's a plate.
この かみ_に じゅうしょ_を かいて ください。 = Please write your address on this form.
+ ここ_です_か。 = Here?
- いま_は なつ_です_か。 = Is it summer now?
- だれ_の かみ_です_か。 = Whose hair is it?
なに_の ため_に ためます_か。 = What are you saving for?
* りょこう_の ため_です。 = For a trip. > いい_です_ね。どこ_へ いきます_か。 = Nice. Where will you go?
* さかな_の ため_です。 = For fish. > ずいぶん たくさん かえます_よ！ = You'll be able to buy a lot of it!
# 2 | A pig full of coins
こども_の とき、ぶた_の ちょきんばこ_が あった_よ。 = As a child I had a piggy bank.
+ いっぱい_に なった？ = Did it get full?
- おなか いっぱい_だった？ = Was your stomach full?
- いっぴき_に なった？ = Did it become one animal?
なった_よ。でも、わる_の_が かなしくて… = It did. But I was too sad to break it...
* まだ ある_の？ = Do you still have it? > うん、いま_も つくえ_の うえ_に いる。 = Yes, it still sits on my desk.
* やさしい こども_だ_ね。 = What a kind child. > おかげ_で、まだ つかえない_ん_だ！ = Thanks to that, I still can't spend it!
たま_も すこし_ずつ ためよう_ね。 = You should save bit by bit too, Tama.
+ うん、がんばる！ = Yes, I'll try!
- うん、ぜんぶ つかう！ = Yes, I'll spend it all!
- うん、ぶた_に なる！ = Yes, I'll become a pig!
`,
  castle: `
# 0 | Meeting the lord
わし_の しろ_へ よく きた。 = Welcome to my castle.
+ おじゃまします。 = Thank you for having me.
- おまたせしました。 = Sorry to keep you waiting.
- おかえりなさい。 = Welcome home.
この しろ_は よんひゃくねん まえ_に できた。 = This castle was built four hundred years ago.
+ とても ふるい_です_ね。 = It's very old.
- とても わかい_です_ね。 = It's very young.
- とても やすい_です_ね。 = It's very cheap.
なに_を みたい_か？ = What would you like to see?
* おにわ_を みたい_です。 = The garden. > いけ_に おおきい こい_が いる_ぞ。 = There are big carp in the pond.
* てんしゅかく_を みたい_です。 = The castle tower. > かいだん_が きゅう_だ。き_を つけよ。 = The stairs are steep. Take care.
# 2 | The lord is bored
たいくつ_じゃ… なに_か おもしろい こと_は ない_か。 = I'm bored... Is there nothing fun to do?
* かくれんぼ しよう！ = Let's play hide and seek! > しろ_は ひろい_ぞ。みつかる_か_な？ = The castle is big. Will you find me?
* しりとり しよう！ = Let's play the word chain game! > よし。「しろ」！「ろ」_から_じゃ_ぞ。 = Good. "Shiro"! Start with "ro".
はっはっは、ひさしぶり_に わらった！ = Ha ha ha, I haven't laughed like that in years!
+ また あそぼう_ね！ = Let's play again!
- また なこう_ね！ = Let's cry again!
- また ねむった_ね！ = You slept again!
おまえ_を さむらい_に して やろう。 = I shall make you a samurai.
+ えっ、いい_の？やった！ = What, really? Yay!
- えっ、いたい_の？だめ！ = What, does it hurt? No!
- えっ、さむい_の？コート！ = What, are you cold? A coat!
`,
};
