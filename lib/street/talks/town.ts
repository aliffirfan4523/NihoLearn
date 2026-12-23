import type { TownspersonId } from "@/lib/street/townsfolk";

/** More to talk about with the people of the town. How to write a talk is explained in read.ts. Written by Claude, so the Japanese needs a fluent speaker's check. */
export const TOWN_TALKS: Partial<Record<TownspersonId, string>> = {
  stationWorker: `
# 1 | Which train to take
どの でんしゃ_に のります_か。 = Which train are you taking?
+ つぎ_の でんしゃ_に のります。 = I'm taking the next train.
- つぎ_の でんしゃ_を のみます。 = I'll drink the next train.
- つぎ_は わたし_です。 = I'm next.
まど_の そば_と ドア_の そば、どちら_が いい_です_か。 = By the window or by the door, which would you like?
* まど_の そば_が いい_です。 = By the window, please. > うみ_が みえます_よ。 = You can see the sea.
* ドア_の そば_が いい_です。 = By the door, please. > すぐ おりられます_ね。 = You can get off quickly.
きっぷ_を なくさない_で ください。 = Please don't lose your ticket.
+ はい、き_を つけます。 = Yes, I'll be careful.
- はい、なくしました。 = Yes, I lost it.
- はい、きって_です。 = Yes, it's a stamp.
# 1 | Something left on the train
なに_か わすれました_か。 = Did you forget something?
+ でんしゃ_に かさ_を わすれました。 = I left my umbrella on the train.
- でんしゃ_が かさ_を わすれました。 = The train forgot its umbrella.
- かさ_に でんしゃ_を いれました。 = I put the train in my umbrella.
なにいろ_の かさ_です_か。 = What colour is the umbrella?
* あかい かさ_です。 = It's a red umbrella. > あかい かさ、ここ_に あります_よ。 = A red umbrella? It's right here.
* くろい かさ_です。 = It's a black umbrella. > くろい かさ_は たくさん あります_ね… = We have a lot of black ones...
みつかって よかった_です_ね。 = I'm glad it was found.
+ はい、たすかりました。 = Yes, that was a great help.
- はい、たべました。 = Yes, I ate it.
- はい、なくなりました。 = Yes, it's gone.
# 2 | A day at the station
きょう_は ひと_が おおい_ね。 = There are a lot of people today.
+ ほんと、こんでる_ね。 = It really is crowded.
- ほんと、すいてる_ね。 = It really is empty.
- ほんと、わかい_ね。 = They really are young.
えき_の しごと、どう おもう？ = What do you think of working at a station?
* かっこいい と おもう！ = I think it's cool! > うれしい_な。 = That makes me happy.
* たいへん_だ と おもう。 = I think it's hard. > うん、あさ_が はやい_ん_だ。 = Yeah, the mornings start early.
でんしゃ_と バス、どっち_が はやい？ = Which is faster, the train or the bus?
+ でんしゃ_の ほう_が はやい_よ。 = The train is faster.
- でんしゃ_の ほう_が からい_よ。 = The train is spicier.
- でんしゃ_の ほう_が ねむい_よ。 = The train is sleepier.
# 3 | A trip together
こんど_の やすみ、いっしょ_に りょこう しない？ = Want to go on a trip together on my next day off?
+ いい_ね、いきたい！ = Great, I want to go!
- いい_ね、いたい！ = Great, it hurts!
- もう かえった_よ。 = I went home already.
うみ_と やま、どっち_が いい？ = The sea or the mountains, which is better?
* うみ_が いい！ = The sea! > じゃ、さかな_を たべよう！ = Then let's eat fish!
* やま_が いい！ = The mountains! > じゃ、くつ_を かわない_と。 = Then I need to buy shoes.
あさ ろくじ_の でんしゃ_だ_よ。おきられる？ = It's the six o'clock train. Can you get up?
+ だいじょうぶ、はやく ねる_よ。 = It's fine, I'll go to bed early.
- だいじょうぶ、はやく たべた_よ。 = It's fine, I ate early.
- だいじょうぶ、おそく おきる_よ。 = It's fine, I'll get up late.
`,
  tanaka: `
# 1 | The way to work
まいあさ、でんしゃ_が こんで います。 = The train is crowded every morning.
+ それ_は たいへん_です_ね。 = That must be hard.
- それ_は おめでとう ございます。 = Congratulations on that.
- それ_は わたし_の です。 = That one is mine.
たま-さん_は なん_で がっこう_へ いきます_か。 = How do you get to school, Tama?
* あるいて いきます。 = I walk. > けんこう_に いい_です_ね。 = That's good for your health.
* でんしゃ_で いきます。 = I go by train. > じゃあ、あさ あいます_ね。 = Then we'll meet in the morning.
あっ、もう はちじ_です！ = Oh, it's eight o'clock already!
+ いそいで ください！ = Please hurry!
- ゆっくり ねて ください！ = Please sleep well!
- はちじ_に たべました！ = I ate at eight!
# 1 | Days off
やすみ_の ひ_は なに_を します_か。 = What do you do on your days off?
* ほん_を よみます。 = I read books. > どんな ほん_です_か。こんど おしえて ください。 = What kind? Tell me about them sometime.
* うち_で ねます。 = I sleep at home. > わたし_も です！ = Me too!
わたし_は ときどき つり_を します。 = I sometimes go fishing.
+ さかな_が つれます_か。 = Do you catch any fish?
- さかな_が はしります_か。 = Do the fish run?
- さかな_に のります_か。 = Do you ride the fish?
きのう_は いっぴき_も つれません_でした… = I didn't catch even one yesterday...
+ それ_は ざんねん_でした_ね。 = That was a pity.
- それ_は おいしかった_です_ね。 = That was tasty.
- それ_は よかった_です_ね。 = That was good.
# 2 | The boss is angry
きょう、ぶちょう_に おこられた_よ… = My manager got angry at me today...
+ えっ、どう した_の？ = Oh no, what happened?
- えっ、おめでとう！ = Oh, congratulations!
- えっ、いくら_な_の？ = Oh, how much is it?
かいぎ_に おくれた_ん_だ。 = I was late for a meeting.
+ つぎ_は き_を つけよう。 = Be careful next time.
- つぎ_も おくれよう。 = Let's be late next time too.
- かいぎ_を たべよう。 = Let's eat the meeting.
あまい もの_が たべたい… = I want something sweet...
* アイス、たべる？ = Want some ice cream? > たべる！げんき でた_よ。 = I do! I feel better already.
* ケーキ、かい_に いこう！ = Let's go and buy cake! > いい_ね、ふたつ かおう！ = Good, let's buy two!
# 3 | A dream
じつ_は、みせ_を やりたい_ん_だ。 = To tell the truth, I want to run a shop.
+ すごい！なん_の みせ？ = Wow! What kind of shop?
- すごい！なんじ_の みせ？ = Wow! What time is the shop?
- すごい！だれ_が みせ？ = Wow! Who is the shop?
パンや_だ_よ。パン_を やく_の_が すき_な_ん_だ。 = A bakery. I like baking bread.
* まいにち かい_に いく_よ！ = I'll come every day! > ありがとう！いちばん_の おきゃくさん_だ_ね。 = Thanks! You'll be my first customer.
* てつだう_よ！ = I'll help! > ほんと？じゃ、あさ よじ_に ね。 = Really? See you at four in the morning, then.
でも、すこし こわい_な。 = But I'm a bit scared.
+ できる_よ。おうえんしてる！ = You can do it. I'm cheering for you!
- できない_よ。さようなら！ = You can't. Goodbye!
- こわい パン_だ_ね！ = That's scary bread!
`,
  yui: `
# 1 | School clubs
わたし_は おんがく_が すき_です。 = I like music.
+ どんな おんがく_です_か。 = What kind of music?
- どんな おにぎり_です_か。 = What kind of rice ball?
- だれ_の かばん_です_か。 = Whose bag is it?
ギター_を ひきます。たま-さん_は？ = I play the guitar. How about you, Tama?
* うた_が すき_です。 = I like singing. > じゃ、いっしょ_に うたいましょう！ = Then let's sing together!
* なに_も できません。 = I can't play anything. > だいじょうぶ、おしえます_よ。 = It's fine, I'll teach you.
らいしゅう、コンサート_が あります。 = There's a concert next week.
+ ぜひ いきたい_です！ = I'd love to go!
- もう いきました！ = I went already!
- せんしゅう いきます！ = I'll go last week!
# 1 | Lunch at school
おひるごはん_は なに_を たべます_か。 = What do you eat for lunch?
* おべんとう_です。 = A packed lunch. > じぶん_で つくります_か。すごい！ = Do you make it yourself? Wow!
* パン_を かいます。 = I buy bread. > メロンパン_が おすすめ_です_よ。 = I recommend the melon bread.
わたし_の おべんとう、みます_か。 = Would you like to see my lunch?
+ わあ、おいしそう_です_ね！ = Wow, it looks tasty!
- わあ、おもそう_です_ね！ = Wow, it looks heavy!
- わあ、ねむそう_です_ね！ = Wow, it looks sleepy!
たまごやき、ひとつ どうぞ。 = Have a piece of rolled omelette.
+ いいん_です_か。いただきます。 = May I? Thank you.
- いいえ、いってきます。 = No, I'm off.
- おかえりなさい。 = Welcome home.
# 2 | After the test
テスト、おわった！ = The test is over!
+ おつかれ！どう だった？ = Well done! How was it?
- おつかれ！だれ だった？ = Well done! Who was it?
- おやすみ！また らいねん！ = Good night! See you next year!
すうがく_は だめ_だった… = Maths was a disaster...
+ つぎ、がんばろう！ = Let's do our best next time!
- それ_は よかった_ね！ = That's great!
- すうがく_は あまい_ね！ = Maths is sweet!
カラオケ、いかない？ = Want to go to karaoke?
* いく！うたいたい！ = Yes! I want to sing! > やった！なに うたう？ = Yay! What will you sing?
* ごめん、きょう_は むり。 = Sorry, I can't today. > そっか。じゃ、また こんど_ね。 = I see. Next time, then.
# 3 | A secret letter
ねえ、ひみつ、まもれる？ = Hey, can you keep a secret?
+ うん、だれ_に_も いわない。 = Yes, I won't tell anyone.
- うん、みんな_に いう。 = Yes, I'll tell everyone.
- うん、ひみつ_を たべる。 = Yes, I'll eat the secret.
すき_な ひと_に てがみ_を かいた_の。 = I wrote a letter to someone I like.
+ えー！もう わたした？ = Wow! Did you give it to them yet?
- えー！もう のんだ？ = Wow! Did you drink it yet?
- えー！もう ごじ？ = Wow! Is it five already?
まだ…どう しよう？ = Not yet... What should I do?
* いま いこう！ = Let's go now! > む、むり！こころ_の じゅんび_が！ = I, I can't! I'm not ready!
* あした_で いい_よ。 = Tomorrow is fine. > そう_だ_ね。もう いっかい よむ。 = You're right. I'll read it once more.
`,
  ken: `
# 1 | Favourite animals
いぬ_と ねこ、どっち_が すき？ = Dogs or cats, which do you like?
* いぬ_が すき。 = I like dogs. > えっ、たま_は ねこ_な_の_に？ = What, but you're a cat!
* ねこ_が すき。 = I like cats. > やっぱり！ぼく_も！ = I knew it! Me too!
ぼく_ね、かめ_を かってる_ん_だ。 = You know, I have a turtle.
+ へえ、なまえ_は？ = Oh, what's its name?
- へえ、なんじ？ = Oh, what time is it?
- へえ、おいしい？ = Oh, is it tasty?
はやい_よ！ = It's fast!
+ えっ、かめ_が はやい_の？ = What, a fast turtle?
- えっ、かめ_が あおい そら？ = What, the turtle is a blue sky?
- えっ、かめ_に のんだ_の？ = What, you drank to the turtle?
# 1 | What to be one day
おおきく なったら、なに_に なりたい？ = What do you want to be when you grow up?
* せんせい_に なりたい。 = I want to be a teacher. > しゅくだい、なし_に して_ね！ = No homework then, please!
* りょうりにん_に なりたい。 = I want to be a cook. > カレー、つくって！ = Make me curry!
ぼく_は うちゅうひこうし！ = I want to be an astronaut!
+ つき_に いく_の？ = Will you go to the moon?
- つき_を かう_の？ = Will you buy the moon?
- つくえ_に いく_の？ = Will you go to the desk?
うん！たま_も つれて いく！ = Yes! I'll take you too, Tama!
+ やった！やくそく_だ_よ！ = Yay! It's a promise!
- やった！やさい_だ_よ！ = Yay! It's a vegetable!
- やった！やすい_よ！ = Yay! It's cheap!
# 2 | Homework trouble
しゅくだい、やりたくない… = I don't want to do my homework...
+ いっしょ_に やろう_よ。 = Let's do it together.
- いっしょ_に すてよう_よ。 = Let's throw it away together.
- しゅくだい_は げんき？ = Is your homework well?
さん たす よん_は？ = What's three plus four?
+ なな_だ_よ。 = It's seven.
- はち_だ_よ。 = It's eight.
- ろく_だ_よ。 = It's six.
おわった！なに して あそぶ？ = Done! What shall we play?
* サッカー しよう！ = Let's play football! > よーし、まけない_ぞ！ = All right, I won't lose!
* ゲーム しよう！ = Let's play a game! > ぼく、つよい_よ！ = I'm good, you know!
# 3 | The treasure map
たから_の ちず、かいた_ん_だ！ = I drew a treasure map!
+ すごい！どこ_に ある_の？ = Wow! Where is it?
- すごい！いつ_に ある_の？ = Wow! When is it at?
- すごい！だれ_が あおい_の？ = Wow! Who is blue?
おおきい き_の した_だ_よ。 = It's under the big tree.
+ よし、さがし_に いこう！ = OK, let's go and look for it!
- よし、わすれ_に いこう！ = OK, let's go and forget it!
- よし、き_を たべよう！ = OK, let's eat the tree!
みつけたら、はんぶん あげる！ = If we find it, I'll give you half!
* おかし_だったら いい_な。 = I hope it's sweets. > えっ、なん_で しってる_の？ = Huh, how do you know?
* ぜんぶ あげる_よ。 = You can have it all. > ほんと？たま、だいすき！ = Really? I love you, Tama!
`,
  sam: `
# 1 | Food in Japan
にほん_の たべもの_で なに_が すき_です_か。 = What Japanese food do you like?
* すし_が すき_です。 = I like sushi. > わたし_は サーモン_が いちばん すき_です。 = I like salmon best.
* ラーメン_が すき_です。 = I like ramen. > まいにち たべられます_ね！ = You could eat it every day, right?
はし_は むずかしく ない_です_か。 = Aren't chopsticks difficult?
+ もう なれました。 = I'm used to them now.
- もう わたりました。 = I crossed it already.
- もう はしりました。 = I ran already.
わたし_は まだ フォーク_を つかいます… = I still use a fork...
+ だいじょうぶ、れんしゅうしましょう。 = It's fine, let's practise.
- だいじょうぶ、フォーク_を たべましょう。 = It's fine, let's eat the fork.
- だいじょうぶ、もう ねました。 = It's fine, I slept already.
# 1 | Learning Japanese
まいにち どのぐらい べんきょうします_か。 = How long do you study each day?
* じゅっぷん_です。 = Ten minutes. > まいにち する_の_が だいじ_です_ね。 = Doing it every day is what counts.
* いちじかん_です。 = An hour. > すごい！わたし_も がんばります。 = Wow! I'll try harder too.
カタカナ_を すぐ わすれます。 = I soon forget katakana.
+ かいて おぼえます_か。 = Do you learn them by writing?
- かって おぼえます_か。 = Do you learn them by buying?
- かさ_を おぼえます_か。 = Do you remember the umbrella?
いっしょ_に べんきょうしません_か。 = Shall we study together?
+ はい、ぜひ！ = Yes, let's!
- はい、おわりました！ = Yes, it's over!
- いいえ、とけい_です！ = No, it's a clock!
# 2 | A letter from home
かぞく_から てがみ_が きた_よ。 = I got a letter from my family.
+ よかった_ね！なん_て？ = That's nice! What does it say?
- ざんねん！なんじ？ = Too bad! What time is it?
- よかった_ね！いくら？ = That's nice! How much?
「さむい_から かえって こない_で」だって！ = It says "It's cold, so don't come home"!
+ あはは、おもしろい かぞく_だ_ね。 = Haha, your family is funny.
- あはは、おもい かぞく_だ_ね。 = Haha, your family is heavy.
- あはは、あおい かぞく_だ_ね。 = Haha, your family is blue.
たま_は かぞく_に でんわ する？ = Do you call your family, Tama?
* うん、まいしゅう する。 = Yes, every week. > いい_ね。かぞく_も うれしい_よ。 = Nice. I bet they're happy.
* あまり しない。 = Not much. > じゃ、こんばん して みたら？ = Then how about tonight?
# 3 | Lost in translation
きのう、しっぱいした_ん_だ。 = I messed up yesterday.
+ なに_が あった_の？ = What happened?
- なに_を たべる_の？ = What will you eat?
- どこ_が おいしい_の？ = Where is tasty?
「にんじん」_と 「にんげん」_を まちがえた！ = I mixed up "ninjin", carrot, and "ningen", human!
+ えっ、にんげん_を かった_の？ = What, you bought a human?
- えっ、にんじん_に あった_の？ = What, you met with a carrot?
- えっ、にんじん_は ひと_な_の？ = What, a carrot is a person?
「にんげん、さんぼん ください」って いった_ん_だ… = I said "Three humans, please"...
* あはは！だいじょうぶ_だ_よ。 = Haha! Don't worry. > おみせ_の ひと_も わらってた_よ。 = The shop assistant was laughing too.
* わたし_も よく まちがえる。 = I often mix things up too. > まちがえる_の_も べんきょう_だ_ね。 = Mistakes are part of learning.
`,
  teacher: `
# 1 | Being late
たま-さん、おくれました_ね。 = Tama, you are late.
+ すみません、でんしゃ_が おくれました。 = I'm sorry, the train was late.
- すみません、でんしゃ_が あまい_です。 = I'm sorry, the train is sweet.
- こちらこそ、ありがとう ございます。 = Thank you, too.
あした_は なんじ_に きます_か。 = What time will you come tomorrow?
* はちじ_に きます。 = I'll come at eight. > いい_です_ね。まって います。 = Good. I'll be waiting.
* しちじ_に きます。 = I'll come at seven. > それ_は はや すぎます_よ。 = That's too early.
では、すわって ください。 = Now, please sit down.
+ はい、しつれいします。 = Yes, excuse me.
- はい、たちました。 = Yes, I stood up.
- はい、さわりました。 = Yes, I touched it.
# 1 | A question in class
しつもん_は あります_か。 = Are there any questions?
+ はい、この じ_は なん_と よみます_か。 = Yes, how do you read this letter?
- はい、しつもん_は げんき_です。 = Yes, the question is well.
- はい、しつれい_でした。 = Yes, that was rude.
いい しつもん_です_ね。「ねこ」_です。 = A good question. It says "neko".
+ ありがとう ございます。 = Thank you very much.
- どう いたしまして。 = You're welcome.
- ごちそうさま_でした。 = Thank you for the meal.
ひらがな_と カタカナ、どちら_が むずかしい_です_か。 = Hiragana or katakana, which is harder?
* ひらがな_です。 = Hiragana. > かたち_が まるい_です_から_ね。 = That's because the shapes are round.
* カタカナ_です。 = Katakana. > 「シ」_と 「ツ」_は にて います_ね。 = "Shi" and "tsu" look alike, don't they?
# 2 | The school trip
らいしゅう_は えんそく_です_ね。 = The school trip is next week.
+ はい、たのしみ_です。 = Yes, I'm looking forward to it.
- はい、たのしかった_です。 = Yes, it was fun.
- はい、たかい_です。 = Yes, it's expensive.
どうぶつえん_と すいぞくかん、どちら_が いい_です_か。 = The zoo or the aquarium, which is better?
* どうぶつえん_が いい_です。 = The zoo. > パンダ_が います_よ。 = They have pandas.
* すいぞくかん_が いい_です。 = The aquarium. > さかな_を たべて_は いけません_よ、たま-さん。 = You mustn't eat the fish, Tama.
おべんとう_を もって きて ください。 = Please bring a packed lunch.
+ はい、わかりました。 = Yes, I will.
- はい、わすれました。 = Yes, I forgot.
- はい、わかれました。 = Yes, we broke up.
# 3 | When the teacher was a student
わたし_も むかし、えいご_が にがて_でした。 = I was bad at English once, too.
+ ほんとう_です_か。 = Really?
- おだいじ_に。 = Get well soon.
- にがい_です_か。 = Is it bitter?
まいばん、うた_を きいて おぼえました。 = I learned it by listening to songs every night.
+ いい ほうほう_です_ね。 = That's a good way.
- いい ほうちょう_です_ね。 = That's a good knife.
- いい てんき_です_ね。 = Nice weather, isn't it?
たま-さん_は どう やって おぼえます_か。 = How do you learn things, Tama?
* なんかい_も かきます。 = I write them many times. > て_が おぼえて くれます_ね。 = Your hand remembers for you.
* なんかい_も いいます。 = I say them many times. > こえ_に だす_の_は いい_です_よ。 = Saying it aloud works well.
`,
  satou: `
# 1 | Paying
おしはらい_は どう します_か。 = How would you like to pay?
* げんきん_で おねがいします。 = Cash, please. > はい、おあずかりします。 = Certainly, thank you.
* カード_で おねがいします。 = By card, please. > では、こちら_に どうぞ。 = Then this way, please.
レシート_は いります_か。 = Do you need the receipt?
+ はい、ください。 = Yes, please.
- はい、いります_か。 = Yes, do you need it?
- はい、います。 = Yes, I'm here.
また おこし ください。 = Please come again.
+ はい、また きます。 = Yes, I'll come again.
- はい、いらっしゃいませ。 = Yes, welcome to our shop.
- はい、また おこります。 = Yes, I'll get angry again.
# 1 | Looking for something
なに_か おさがし_です_か。 = Are you looking for something?
+ すみません、ぎゅうにゅう_は どこ_です_か。 = Excuse me, where is the milk?
- すみません、ぎゅうにゅう_は だれ_です_か。 = Excuse me, who is the milk?
- すみません、ぎゅうにゅう_は いつ_です_か。 = Excuse me, when is the milk?
あちら_の たな_です。 = On that shelf over there.
+ どの たな_です_か。 = Which shelf?
- どの たまご_が すき_です_か。 = Which egg do you like?
- あちら_は あまい_です。 = Over there is sweet.
おおきい の_と ちいさい の、どちら_に します_か。 = The big one or the small one?
* おおきい の_を ください。 = The big one, please. > おもい_です_よ。き_を つけて。 = It's heavy. Be careful.
* ちいさい の_を ください。 = The small one, please. > きょう_は やすい_です_よ。 = It's cheap today.
# 2 | The night shift
よる_は おきゃくさん_が すくない_ん_だ。 = There are few customers at night.
+ さびしくない？ = Isn't it lonely?
- にぎやか_だ_ね！ = It's lively!
- おいしくない？ = Isn't it tasty?
だいじょうぶ、ラジオ_を きいてる_から。 = It's fine, I listen to the radio.
+ なに_を きいてる_の？ = What do you listen to?
- なに_を たべてる_の？ = What are you eating?
- だれ_を かってる_の？ = Who are you buying?
こわい はなし！たま_も きく？ = Scary stories! Want to listen, Tama?
* ききたい！ = I want to! > じゃ、でんき けす_ね… = Then I'll turn off the light...
* いや、こわい！ = No, I'm scared! > あはは、じょうだん_だ_よ！ = Haha, I'm joking!
# 3 | A new rice ball
あたらしい おにぎり、かんがえた_ん_だ！ = I thought up a new rice ball!
+ なに_が はいってる_の？ = What's in it?
- なに_が はしってる_の？ = What's running?
- だれ_が はいってる_の？ = Who's in it?
いちご_と チーズ！ = Strawberry and cheese!
* おいしそう！ = Sounds tasty! > でしょ！はい、ひとつ どうぞ。 = Right? Here, have one.
* えっ、ほんき？ = What, are you serious? > ほんき_だ_よ！たべて みて！ = I'm serious! Try it!
てんちょう_に みせて も いい_か_な？ = Do you think I can show the manager?
+ うん、きっと おどろく_よ！ = Yes, they'll be surprised for sure!
- うん、きっと およぐ_よ！ = Yes, they'll swim for sure!
- うん、もう みた ひと_だ_よ！ = Yes, it's a person who saw it!
`,
  suzuki: `
# 1 | Cooking tonight
こんばん_は なに_を つくります_か。 = What are you making tonight?
* カレー_を つくります。 = I'm making curry. > じゃがいも_は あちら_です_よ。 = The potatoes are over there.
* なべ_を つくります。 = I'm making hot pot. > さむい ひ_に いい_です_ね。 = That's good on a cold day.
にく_と さかな、どちら_が すき_です_か。 = Meat or fish, which do you like?
+ さかな_の ほう_が すき_です。 = I like fish better.
- さかな_の ほう_に いきます。 = I'm going towards the fish.
- さかな_は どちら_も です。 = Fish is both of them.
こちら、おまけ_です。どうぞ。 = Here's a little extra for you.
+ いいん_です_か。ありがとう ございます！ = Are you sure? Thank you very much!
- いいえ、まけません！ = No, I won't lose!
- はい、おまたせしました！ = Yes, sorry to keep you waiting!
# 1 | Too many eggs
たまご_が はんがく_です_よ！ = Eggs are half price!
+ じゃあ、ひとつ かいます。 = Then I'll buy one pack.
- じゃあ、ひとり かいます。 = Then I'll buy one person.
- じゃあ、はんぶん ねます。 = Then I'll half sleep.
おひとりさま、ひとつ まで_です。 = Only one per customer.
+ はい、わかりました。 = All right.
- はい、とお ください。 = Yes, ten please.
- はい、ひとり_です_か。 = Yes, are you alone?
たまご_は どう やって たべます_か。 = How do you eat your eggs?
* ゆでます。 = I boil them. > しお_を すこし、おいしい_です_よ_ね。 = With a little salt, so good.
* やきます。 = I fry them. > わたし_は しょうゆ_を かけます。 = I put soy sauce on mine.
# 2 | Sore feet
はあ、あし_が いたい… = Oh, my feet hurt...
+ ずっと たってる_から_ね。 = That's because you stand all day.
- ずっと ねてる_から_ね。 = That's because you sleep all day.
- あし_は おいしい_から_ね。 = That's because feet are tasty.
おわったら、おんせん_に いきたい_な。 = I want to go to a hot spring after work.
* いっしょ_に いこう！ = Let's go together! > いい_ね！ぎゅうにゅう_も のもう。 = Great! Let's drink milk there too.
* ねこ_は みず_が きらい… = Cats don't like water... > あはは、そう だった_ね！ = Haha, that's right!
あと いちじかん！ = One more hour!
+ もう すこし_だ_ね、がんばって！ = Nearly there, keep going!
- まだ いちねん_だ_ね、おやすみ！ = Still a year, good night!
- いちじ_は きのう_だ_ね！ = One o'clock is yesterday!
# 3 | The secret of good fruit
おいしい みかん_の えらび かた、しってる？ = Do you know how to pick a good mandarin?
+ しらない。おしえて！ = No. Tell me!
- しらない。あげて！ = No. Raise it!
- しってる。わすれた！ = I know. I forgot!
ちいさくて、おもい の_が あまい_よ。 = The small, heavy ones are sweet.
+ へえ、これ_は どう？ = I see. How about this one?
- へえ、これ_は だれ？ = I see. Who is this?
- へえ、いま_は なつ？ = I see. Is it summer now?
うん、それ、いい みかん_だ_よ！ = Yes, that's a good one!
* ふたつ かう_ね。 = I'll buy two. > まいど！ = Thanks as always!
* いっしょ_に たべよう。 = Let's eat it together. > やさしい_ね、たま。 = You're kind, Tama.
`,
  mori: `
# 1 | Trying it on
この シャツ、きて みて も いい_です_よ。 = You can try this shirt on.
+ じゃ、きて みます。 = Then I'll try it on.
- じゃ、たべて みます。 = Then I'll try eating it.
- じゃ、きって みます。 = Then I'll try cutting it.
いかが_です_か。 = How is it?
* ぴったり_です！ = It's a perfect fit! > よかった！すてき_です_よ。 = Good! It looks lovely.
* すこし おおきい_です。 = It's a little big. > ちいさい サイズ_も あります_よ。 = We have a smaller size too.
ほか_の いろ_も みます_か。 = Would you like to see other colours?
+ はい、みせて ください。 = Yes, please show me.
- はい、まって います。 = Yes, I'm waiting.
- はい、にて います。 = Yes, they look alike.
# 1 | A present
プレゼント_です_か。 = Is it a present?
+ はい、ともだち_に あげます。 = Yes, it's for a friend.
- はい、ともだち_を うります。 = Yes, I'm selling a friend.
- はい、ともだち_が ふります。 = Yes, it's raining friends.
おともだち_は どんな いろ_が すき_です_か。 = What colours does your friend like?
* あかるい いろ_です。 = Bright colours. > じゃ、きいろ_は どう_です_か。 = Then how about yellow?
* くらい いろ_です。 = Dark colours. > じゃ、こん_は どう_です_か。 = Then how about navy blue?
リボン_を つけます_か。 = Shall I put a ribbon on it?
+ はい、おねがいします。 = Yes, please.
- はい、つけもの_です。 = Yes, it's pickles.
- はい、つかれました。 = Yes, I'm tired.
# 2 | Too many clothes
また ふく_を かっちゃった… = I bought clothes again...
+ また？なんまい め？ = Again? How many is that?
- また？なんさつ め？ = Again? How many books is that?
- また？なんじ？ = Again? What time?
みて！ねこ_の シャツ！ = Look! A cat shirt!
* かわいい！ = It's cute! > でしょ？たま_に にてる！ = Isn't it? It looks like you!
* わたし_に にてる！ = It looks like me! > だから かった_の！ = That's why I bought it!
でも、もう おかね_が ない_の。 = But now I have no money.
+ こんげつ_は がまん_だ_ね。 = You'll have to hold back this month.
- こんげつ_は かいもの_だ_ね。 = It's a shopping month.
- こんげつ_は どようび_だ_ね。 = This month is a Saturday.
# 3 | A dress of her own
この スカート、わたし_が つくった_の。 = I made this skirt.
+ えっ、じぶん_で？すごい！ = What, by yourself? Wow!
- えっ、じぶん_を？からい！ = What, yourself? Spicy!
- えっ、じてんしゃ_で？ = What, by bicycle?
いつ_か、じぶん_の ブランド_を つくりたい_な。 = Someday I want to make my own brand.
+ ゆめ_が ある_ね！ = You have a dream!
- ゆき_が ある_ね！ = There's snow!
- ゆび_が ある_ね！ = You have fingers!
なまえ、どう しよう？ = What should I call it?
* 「もり」_が いい_よ。 = "Mori" is good. > シンプル_で いい_ね。 = Simple. I like it.
* 「たま」_が いい_よ。 = "Tama" is good. > えー、じゃ、モデル_も して_ね！ = Oh, then you have to be the model too!
`,
  cook: `
# 1 | How do you like your ramen?
めん_の かたさ_は どう します_か。 = How firm would you like your noodles?
* かため_で おねがいします。 = Firm, please. > はい、かためん いっちょう！ = One firm noodles, coming up!
* ふつう_で おねがいします。 = Normal, please. > はい、すこし まって ください_ね。 = Sure, just a moment.
からい の_は だいじょうぶ_です_か。 = Are you all right with spicy food?
+ すこし_なら だいじょうぶ_です。 = A little is fine.
- すこし_なら とおい_です。 = A little is far.
- すこし_なら あおい_です。 = A little is blue.
あつい_です_から、き_を つけて ください。 = It's hot, so please be careful.
+ はい、ありがとう ございます。 = Yes, thank you.
- はい、つめたい_です_ね。 = Yes, it's cold.
- はい、おまたせしました。 = Yes, sorry to keep you waiting.
# 1 | The soup
スープ_は なんじかん にる と おもいます_か。 = How many hours do you think I boil the soup?
* さんじかん_です_か。 = Three hours? > いいえ、じゅうじかん_です！ = No, ten hours!
* じゅうじかん_です_か。 = Ten hours? > あたり！よく わかりました_ね。 = Correct! How did you know?
あさ よじ_から つくります。 = I start making it at four in the morning.
+ そんな_に はやく_から！ = That early!
- そんな_に おそく_まで！ = Until that late!
- そんな_に ちいさく！ = That small!
おかわり_は いかが_です_か。 = Would you like some more?
+ もう おなか いっぱい_です。 = I'm full now.
- もう おなか すきました_か。 = Are you hungry already?
- もう おまわりさん_です。 = It's a police officer already.
# 2 | A new recipe
しんさく_だ。あじ_を みて くれ。 = It's a new dish. Taste it for me.
+ うん、いただきます！ = Sure, let me try!
- うん、いって きます！ = Sure, I'm off!
- うん、みえない_よ！ = Sure, I can't see it!
どう_だ？ = How is it?
* すごく おいしい！ = It's really good! > よし！メニュー_に いれる_ぞ！ = Right! It's going on the menu!
* ちょっと しょっぱい… = It's a bit salty... > そうか。しお_を へらす_か。 = I see. I'll use less salt.
なまえ_は「たまラーメン」_だ！ = I'll call it "Tama Ramen"!
+ えっ、わたし_の なまえ？うれしい！ = What, my name? I'm so happy!
- えっ、わたし_の あたま？いたい！ = What, my head? Ouch!
- えっ、たまねぎ_の みせ？ = What, an onion shop?
# 3 | The cook's teacher
この なべ_は ししょう_に もらった_ん_だ。 = I got this pot from my teacher.
+ だいじ_な なべ_だ_ね。 = It's a precious pot.
- だいじょうぶ_な なべ_だ_ね。 = It's an all right pot.
- だいどころ_の なつ_だ_ね。 = It's the summer of the kitchen.
こわい ひと_だった_けど、やさしかった。 = They were scary, but kind.
+ いま_も げんき？ = Are they still well?
- いま_も やすい？ = Are they still cheap?
- いま_も あした？ = Is it still tomorrow?
ああ、まいつき たべ_に くる_よ。 = Yes, they come to eat every month.
* ほめて くれる？ = Do they praise you? > 「まあまあ」_だ_と さ！ = "Not bad," they say!
* いつ_か あいたい_な。 = I'd like to meet them someday. > よし、らいげつ しょうかいする_よ。 = All right, I'll introduce you next month.
`,
  officer: `
# 1 | A lost bag
かばん_を なくしました_か。 = Did you lose your bag?
+ はい、こうえん_で なくしました。 = Yes, I lost it in the park.
- はい、こうえん_を なくしました。 = Yes, I lost the park.
- はい、こうえん_が なきました。 = Yes, the park cried.
どんな かばん_です_か。 = What kind of bag is it?
* ちいさくて、あかい です。 = It's small and red. > ああ、さっき とどきました_よ！ = Ah, it was handed in a moment ago!
* おおきくて、くろい です。 = It's big and black. > しらべます。すこし まって ください。 = I'll check. Please wait a moment.
ここ_に なまえ_を かいて ください。 = Please write your name here.
+ ひらがな_で いい_です_か。 = Is hiragana all right?
- ひらがな_を たべます_か。 = Do you eat hiragana?
- ひだり_が いたい_です_か。 = Does your left side hurt?
# 1 | How to get to the post office
ゆうびんきょく_です_か。ふたつめ_の かど_を ひだり_です。 = The post office? Left at the second corner.
+ ふたつめ_を ひだり_です_ね。 = Left at the second one, right?
- ふたつめ_を みぎ_です_ね。 = Right at the second one, right?
- ふたり_で ひだり_です_ね。 = Two people on the left, right?
あるいて ごふん_ぐらい_です。 = It's about five minutes on foot.
+ ちかい_です_ね。 = That's close.
- とおい_です_ね。 = That's far.
- たかい_です_ね。 = That's expensive.
ちず_を かきましょう_か。 = Shall I draw you a map?
* はい、おねがいします。 = Yes, please. > はい、どうぞ。え_は へた_です_が… = Here you are. I'm not good at drawing, though...
* いいえ、だいじょうぶ_です。 = No, I'll be fine. > では、き_を つけて！ = Then take care!
# 2 | A quiet day
きょう_は へいわ_だ_なあ。 = It's a peaceful day today.
+ なに_も ない_の_が いちばん_だ_ね。 = It's best when nothing happens.
- どろぼう_が いちばん_だ_ね。 = Thieves are the best.
- へいわ_は どこ_に いく_の？ = Where is peace going?
あさ、ねこ_を き_から おろした_よ。 = This morning I got a cat down from a tree.
* それ、わたし_かも… = That may have been me... > やっぱり たま_だった_の_か！ = So it was you, Tama!
* やさしい_ね！ = You're kind! > それ_が しごと_だ_から_ね。 = It's my job, after all.
こうちゃ、のむ？ = Want some tea?
+ うん、のむ。ありがとう！ = Yes, please. Thanks!
- うん、よむ。ありがとう！ = Yes, I'll read it. Thanks!
- うん、すむ。ありがとう！ = Yes, I'll live there. Thanks!
# 3 | Why the officer joined the police
こども_の とき、まいご_に なった_ん_だ。 = I got lost when I was a child.
+ こわかった？ = Were you scared?
- からかった？ = Was it spicy?
- かるかった？ = Was it light?
おまわりさん_が、て_を つないで くれた。 = A police officer held my hand.
+ いい ひと_だった_ん_だ_ね。 = They were a good person.
- いい くつ_だった_ん_だ_ね。 = They were good shoes.
- いい ひ_に なる_ね。 = It'll be a good day.
だから、おまわりさん_に なった_ん_だ_よ。 = That's why I became a police officer.
* すてき_な はなし_だ_ね。 = That's a lovely story. > ちょっと てれる_な。 = You're making me blush.
* その ひと_に また あった？ = Did you meet them again? > うん、いま_は うえ_の ひと_だ_よ。 = Yes, they're my boss now.
`,
  tetsu: `
# 1 | A cold look
なん_だ、また おまえ_か。 = What, you again?
+ はい、また きました。 = Yes, I came again.
- はい、また らいねん。 = Yes, see you next year.
- はい、おまえ_です。 = Yes, I'm "omae".
おれ_が こわく ない_の_か？ = Aren't you afraid of me?
* すこし こわい_です。 = A little. > はは、しょうじき_だ_な。 = Ha, you're honest.
* いいえ、ぜんぜん。 = No, not at all. > ほう、いい どきょう_だ。 = Oh, you've got nerve.
めし、くった_か？ = Eaten yet?
+ いいえ、まだ_です。 = No, not yet.
- いいえ、まど_です。 = No, it's a window.
- いいえ、また_です。 = No, it's again.
# 1 | An errand
にもつ_が おもい_な… = This stuff is heavy...
+ てつだいましょう_か。 = Shall I help you?
- つたえましょう_か。 = Shall I pass that on?
- おやすみなさい。 = Good night.
おう、わるい_な。そっち_を もて。 = Oh, thanks. Take that end.
+ はい、わかりました。 = Yes, all right.
- はい、わるい_です。 = Yes, it's bad.
- はい、まって います。 = Yes, I'm waiting.
なか_は なん_だ と おもう？ = What do you think is inside?
* おかね_です_か。 = Money? > ばか、ゆめ みる_な。 = Silly, dream on.
* おかし_です_か。 = Sweets? > なん_で わかった！？おやぶん_の おやつ_だ。 = How did you know? It's the boss's snack.
# 2 | The stray cat
うら_に ねこ_が いる_ん_だ。 = There's a cat out the back.
+ えっ、どんな ねこ？ = Oh, what kind of cat?
- えっ、どんな うみ？ = Oh, what kind of sea?
- えっ、うら_は おもて？ = Oh, the back is the front?
ちいさくて、しろい。なまえ_を つけて くれ。 = Small and white. Give it a name.
* 「ゆき」_は どう？ = How about "Yuki", snow? > ゆき_か。いい_な、それ。 = Yuki, huh? I like that.
* 「もち」_は どう？ = How about "Mochi", rice cake? > はは、うまそう_だ_な。 = Ha, sounds tasty.
おやぶん_に_は いう_な_よ。 = Don't tell the boss.
+ うん、いわない_よ。 = OK, I won't tell.
- うん、いう_よ。 = OK, I'll tell.
- うん、いらない_よ。 = OK, I don't need it.
# 3 | Tetsu bakes
じつ_は さいきん、おかし_を つくって いる。 = To be honest, I've been making sweets lately.
+ えっ、てつ_が？すごい！ = What, you, Tetsu? Wow!
- えっ、てつ_を？おもい！ = What, Tetsu? Heavy!
- えっ、てつ_に？とおい！ = What, to Tetsu? It's far!
クッキー_だ。くう_か？ = Cookies. Want one?
* たべる！おいしい！ = Yes! It's tasty! > そ、そう_か…もう ひとつ くえ。 = R, really? Have another one.
* かたち_が かわいい_ね。 = The shape is cute. > ねこ_の つもり_だ…わらう_な！ = It's meant to be a cat... Don't laugh!
みんな_に_は ひみつ_だ_ぞ。 = It's a secret from the others.
+ また つくって くれたら_ね！ = If you make them for me again!
- また わすれて くれたら_ね！ = If you forget again for me!
- また あした_だったら_ね！ = If it was tomorrow again!
`,
  kuroda: `
# 1 | A question of manners
おまえ、どこ_で にほんご_を ならった？ = Where did you learn Japanese?
+ がっこう_で ならいました。 = I learned it at school.
- がっこう_だ_よ。 = School. (Casual.)
- かんけい ない。 = None of your business. (Rude.)
ふん。すわれ。ちゃ_を のむ_か？ = Hmph. Sit down. Will you have tea?
+ はい、いただきます。 = Yes, thank you.
- うん、のむ。 = Yeah, I will. (Casual.)
- コーヒー_が いい。 = I want coffee. (Rude.)
うまい_か？ = Is it good?
* はい、とても おいしい_です。 = Yes, it's very good. > そうだろう。きょうと_の ちゃ_だ。 = Of course. It's tea from Kyoto.
* すこし にがい_です。 = It's a little bitter. > はっはっは！しょうじき_な やつ_だ。 = Ha ha ha! You're honest.
# 1 | The boss's garden
おれ_の にわ_だ。どう_だ？ = This is my garden. What do you think?
+ とても きれい_です_ね。 = It's very beautiful.
- まあまあ_だ_ね。 = It's so-so. (Casual.)
- せまい。 = It's small. (Rude.)
その はな_に さわる_な。 = Don't touch that flower.
+ もうしわけ ありません。 = I'm very sorry.
- ごめん ごめん。 = Sorry, sorry. (Casual.)
- けち。 = Stingy. (Rude.)
おまえ_は どの はな_が すき_だ？ = Which flower do you like?
* さくら_が すき_です。 = I like cherry blossom. > ほう。わかって いる_な。 = Oh. You know your flowers.
* ひまわり_が すき_です。 = I like sunflowers. > げんき_で いい_な。 = Cheerful. Not bad.
# 2 | Shogi with the boss
しょうぎ_は できる_か？ = Can you play shogi?
* はい、すこし できます。 = Yes, a little. > よし、かかって こい！ = Good, come at me!
* いいえ、おしえて ください。 = No, please teach me. > よし、まず こま_の うごき_だ。 = All right, first how the pieces move.
うむ…おまえ、つよい_な。 = Hmm... You're strong.
+ いいえ、まだまだ_です。 = No, I still have much to learn.
- うん、つよい_よ。 = Yeah, I'm strong. (Casual.)
- くろだ-さん_が よわい。 = You're weak. (Rude.)
もう いっかい_だ！ = One more game!
+ はい、おねがいします。 = Yes, please.
- えー、また？ = What, again? (Casual.)
- もう あきた。 = I'm bored. (Rude.)
# 3 | What the boss worries about
むすめ_が でんわ_を くれない… = My daughter never calls me...
+ それ_は さびしい_です_ね。 = That must be lonely.
- さびしい_ね。 = That's lonely. (Casual.)
- しらない。 = Don't care. (Rude.)
どう したら いい？ = What should I do?
* てがみ_を かいて ください。 = Write her a letter. > てがみ_か。じ_は うまい_ぞ。 = A letter, huh? My handwriting is good.
* でんわ_を して ください。 = Call her. > おれ_から？…きんちょう する_な。 = Me? ...That makes me nervous.
おまえ_に はなして よかった。 = I'm glad I told you.
+ いつ_でも きかせて ください。 = Please tell me any time.
- いつ_でも いい_よ。 = Any time. (Casual.)
- はなし_が ながい。 = You talk too long. (Rude.)
`,
};
