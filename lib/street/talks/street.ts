import type { PersonId } from "@/lib/street/people";

/** What the people out on the three streets like to talk about, besides their jobs. See read.ts. Written by Claude, so the Japanese needs a fluent speaker's check. */
export const STREET_TALKS: Record<PersonId, string> = {
  granny: `
# 0 | The weather
きょう_は いい てんき_です_ね。 = It's nice weather today, isn't it?
+ はい、いい てんき_です_ね。 = Yes, it is nice weather.
- はい、いい げんき_です_ね。 = Yes, it's a nice health.
- はい、いい でんき_です_ね。 = Yes, it's a nice lamp.
どこ_へ いきます_か。 = Where are you going?
* さんぽ_に いきます。 = I'm going for a walk. > いい_です_ね。わたし_も あるきます。 = How nice. I'm walking too.
* かいもの_に いきます。 = I'm going shopping. > じゃあ、おもち_を かって きて。 = Then get me some rice cakes.
くるま_に き_を つけて_ね。 = Watch out for cars.
+ はい、き_を つけます。 = Yes, I'll be careful.
- はい、くるま_を たべます。 = Yes, I'll eat a car.
- はい、きて ください。 = Yes, please come.
# 1 | Her garden
にわ_に はな_が さきました_よ。 = The flowers in my garden have come out.
+ なん_の はな_です_か。 = What flowers are they?
- なん_の はなし_です_か。 = What story is it?
- なん_の はし_です_か。 = What chopsticks are they?
さくら_です。みに きません_か。 = Cherry blossoms. Won't you come and see?
+ はい、みたい_です。 = Yes, I'd like to see them.
- はい、のみたい_です。 = Yes, I'd like to drink them.
- はい、みみ_です。 = Yes, it's an ear.
おちゃ_と おかし、どちら_が いい_です_か。 = Tea or sweets, which would you like?
* おちゃ_が いい_です。 = Tea, please. > あつい_から、ゆっくり_ね。 = It's hot, so take your time.
* おかし_が いい_です。 = Sweets, please. > たくさん たべて_ね。 = Eat lots.
# 2 | When she was young
わかい とき、わたし_も ねこ_を かってた_の_よ。 = When I was young, I had a cat too.
+ どんな ねこ だった？ = What was it like?
- どんな とし だった？ = What year was it like?
- だれ_が かった_の？ = Who won?
たま_に よく にてた_わ。 = It looked a lot like you.
* わたし_かも？ = Maybe it was me? > ほほほ、そう だったら いい_ね。 = Ho ho ho, wouldn't that be nice.
* あいたかった_な。 = I'd have liked to meet it. > しゃしん、こんど みせる_ね。 = I'll show you a photo next time.
また はなし_に きて_ね。 = Come and talk with me again.
+ うん、また くる_ね。 = Yes, I'll come again.
- うん、また きた_ね。 = Yes, you came again.
- うん、まだ こない_ね。 = Yes, it's not here yet.
`,
  chef: `
# 0 | Today's fish
きょう_の さかな_は しんせん_です_よ。 = Today's fish is fresh.
+ なん_の さかな_です_か。 = What fish is it?
- なんさい_の さかな_です_か。 = How old is the fish?
- だれ_の さかな_です_か。 = Whose fish is it?
さけ_です。やきます_か、なま_で たべます_か。 = It's salmon. Grilled or raw?
* やいて ください。 = Grilled, please. > はい、いい におい_が します_よ。 = Sure, it'll smell wonderful.
* なま_で おねがいします。 = Raw, please. > では、わさび_も どうぞ。 = Then have some wasabi too.
あじ_は どう_です_か。 = How does it taste?
+ とても おいしい_です。 = It's very tasty.
- とても うるさい_です。 = It's very noisy.
- とても とおい_です。 = It's very far.
# 1 | Learning to cook
りょうり_は します_か。 = Do you cook?
* はい、ときどき します。 = Yes, sometimes. > なに_を つくる_ん_です_か。 = What do you make?
* いいえ、しません。 = No, I don't. > たまごやき_から はじめましょう。 = Let's start with a rolled omelette.
まず、て_を あらいます。 = First, we wash our hands.
+ はい、あらいました。 = Yes, I've washed them.
- はい、わらいました。 = Yes, I laughed.
- はい、あるきました。 = Yes, I walked.
つぎ_に、たまご_を わります。 = Next, we break the eggs.
+ いくつ わります_か。 = How many do I break?
- いくら わります_か。 = How much money do I break?
- いつ_も わらいます_か。 = Do you always laugh?
# 2 | A burnt pan
あっ、しまった！こげた！ = Oh no! It's burnt!
+ だいじょうぶ？みず、もって くる！ = Are you all right? I'll bring water!
- おめでとう！はな、もって くる！ = Congratulations! I'll bring flowers!
- おやすみ！まくら、もって くる！ = Good night! I'll bring a pillow!
ひさしぶり_に やっちゃった… = I haven't done that in a long time...
* だれ_でも ある_よ。 = It happens to everyone. > ありがとう。もう いちど つくる_よ。 = Thanks. I'll make it again.
* わたし_が たべる_よ。 = I'll eat it. > だめ だめ！おなか こわす_よ！ = No, no! You'll upset your stomach!
おきゃくさん_に_は ないしょ_だ_よ。 = Don't tell the customers.
+ うん、いわない_よ。 = OK, I won't say anything.
- うん、いらない_よ。 = OK, I don't need it.
- うん、おきゃくさん_に いう_ね。 = OK, I'll tell the customers.
`,
  student: `
# 0 | What do you study?
なに_を べんきょうして います_か。 = What are you studying?
+ にほんご_です。 = Japanese.
- にほん_です。 = It's Japan.
- にじ_です。 = It's two o'clock.
ひらがな_は もう おぼえました_か。 = Have you learned hiragana yet?
* はい、おぼえました。 = Yes, I have. > すごい！つぎ_は カタカナ_です_ね。 = Wow! Katakana is next, then.
* まだ すこし_です。 = Only a little so far. > だいじょうぶ、すこし_ずつ。 = It's fine, bit by bit.
わたし_は えいご_が にがて_です… = I'm bad at English...
+ いっしょ_に がんばりましょう。 = Let's do our best together.
- いっしょ_に わすれましょう。 = Let's forget it together.
- にがい くすり_です_ね。 = It's bitter medicine.
# 1 | At the library
としょかん_に いきません_か。 = Shall we go to the library?
+ はい、いきましょう。 = Yes, let's go.
- はい、いりません。 = Yes, I don't need it.
- はい、いきました_か。 = Yes, did you go?
どんな ほん_が すき_です_か。 = What kind of books do you like?
* まんが_が すき_です。 = I like manga. > わたし_も！まいにち よみます。 = Me too! I read it every day.
* どうぶつ_の ほん_が すき_です。 = I like books about animals. > ねこ_の ほん、たくさん あります_よ。 = There are lots of cat books.
しっ！ここ_は しずか_に。 = Shh! Be quiet here.
+ あっ、すみません。 = Oh, sorry.
- はい、おおきい こえ_で！ = Yes, in a loud voice!
- はい、いただきます。 = Yes, thank you for the meal.
# 2 | Sleepy
ねむい… きのう、さんじ_に ねた… = So sleepy... I went to bed at three...
+ えっ、おそい！なに してた_の？ = What, that's late! What were you doing?
- えっ、はやい！もう あさ_な_の？ = What, that's early! Is it morning?
- えっ、やすい！どこ_で かった？ = What, that's cheap! Where did you buy it?
ゲーム… = Gaming...
+ あはは、ねない_と だめ_だ_よ。 = Haha, you need to sleep.
- あはは、たべない_と だめ_だ_よ。 = Haha, you need to eat.
- あはは、もっと して_ね。 = Haha, do it more.
こんや_は はやく ねる_よ… = I'll go to bed early tonight...
* ほんと_に？ = Really? > た、たぶん… = Pr, probably...
* やくそく_だ_よ。 = Promise. > うん、やくそく… あと いっかい だけ… = Yes, promise... Just one more game...
`,
  florist: `
# 0 | Watering the flowers
はな_に みず_を あげて います。 = I'm watering the flowers.
+ てつだいます_か。 = Shall I help?
- たべます_か。 = Do you eat them?
- うります_か。 = Do you sell them?
ありがとう。どの はな_が すき_です_か。 = Thank you. Which flowers do you like?
* あかい はな_が すき_です。 = I like the red ones. > それ_は チューリップ_です_よ。 = Those are tulips.
* しろい はな_が すき_です。 = I like the white ones. > いい におい_が します_よ。 = They smell lovely.
あっ、はち_が います！ = Oh, there's a bee!
+ えっ、どこ_です_か！ = What, where?
- えっ、だれ_です_か！ = What, who is it?
- えっ、はちじ_です_か！ = What, is it eight o'clock?
# 1 | A seed to grow
この たね、あげましょう_か。 = Shall I give you this seed?
+ いいん_です_か。うれしい_です。 = May I? I'm happy.
- いいえ、さむい_です。 = No, it's cold.
- いただきます。おいしい_です。 = Let me eat. It's tasty.
まいにち みず_を あげて_ね。 = Give it water every day.
+ はい、まいにち あげます。 = Yes, I will every day.
- はい、まいねん あげます。 = Yes, I will every year.
- はい、まいにち あびます。 = Yes, I shower every day.
なに_が さく と おもいます_か。 = What do you think will bloom?
* ひまわり_です_か。 = A sunflower? > あたり！おおきく なります_よ。 = Right! It will grow tall.
* あさがお_です_か。 = A morning glory? > ざんねん！さいて から_の おたのしみ。 = Not quite! You'll see when it blooms.
# 2 | A flower with a meaning
はな_に_は いみ_が ある_って しってた？ = Did you know that flowers have meanings?
+ しらなかった！おしえて。 = I didn't know! Tell me.
- しらなかった！たべて。 = I didn't know! Eat it.
- しってた！はな_は みみ！ = I knew! The nose is an ear!
あかい バラ_は「あい」。 = A red rose means "love".
* すてき_だ_ね。 = That's lovely. > でしょ？ひとつ、もって いって。 = Isn't it? Take one with you.
* だれ_に あげる_の？ = Who will you give it to? > えっ… ひ、ひみつ！ = Oh... it, it's a secret!
きいろ_は「ともだち」。はい、たま_に。 = Yellow means "friend". Here, for you.
+ ありがとう！だいじ_に する_ね。 = Thank you! I'll take good care of it.
- ごめんね！だいじょうぶ？ = Sorry! Are you all right?
- おだいじ_に！ = Get well soon!
`,
  postman: `
# 0 | A letter for Tama
たま-さん_です_か。てがみ_です。 = Are you Tama? There's a letter for you.
+ はい、わたし_です。 = Yes, that's me.
- はい、てんき_です。 = Yes, it's weather.
- いいえ、いま_です。 = No, it's now.
ここ_に サイン_を おねがいします。 = Please sign here.
+ はい、ここ_です_ね。 = Yes, here, right?
- はい、そこ_に います。 = Yes, I'm there.
- はい、サイズ_は エス_です。 = Yes, my size is small.
だれ_から_です_か。 = Who is it from?
* かぞく_から_です。 = From my family. > それ_は うれしい_です_ね。 = That's nice, isn't it?
* ともだち_から_です。 = From a friend. > はやく よんで ください。 = Read it soon.
# 1 | A long way round
まいにち、じてんしゃ_で まわります。 = I go round by bicycle every day.
+ なんキロ_ぐらい_です_か。 = About how many kilometres?
- なんにん_ぐらい_です_か。 = About how many people?
- なんようび_です_か。 = What day is it?
にじゅっキロ_です。 = Twenty kilometres.
+ すごい！つかれません_か。 = Wow! Don't you get tired?
- すごい！つかいません_か。 = Wow! Don't you use it?
- やすい！ふたつ ください。 = Cheap! Two, please.
あめ_の ひ_は たいへん_です。 = Rainy days are hard.
* いつも ありがとう ございます。 = Thank you as always. > そう いって もらえる_と うれしい_です。 = It makes me happy to hear that.
* ゆき_の ひ_は？ = What about snowy days? > もっと たいへん_です… = Even harder...
# 2 | The dog
あの いえ_の いぬ、こわい_ん_だ… = I'm scared of the dog at that house...
+ ほえる_の？ = Does it bark?
- およぐ_の？ = Does it swim?
- うる_の？ = Do you sell it?
うん、まいにち「ワンワン！」って。 = Yes, "woof woof!" every day.
* あそびたい_ん_じゃ ない？ = Maybe it wants to play? > そう_か_な？こんど、なでて みる_よ。 = You think so? I'll try patting it.
* ねこ_も いぬ_は こわい_よ。 = Cats are scared of dogs too. > あはは、なかま_だ_ね。 = Haha, we're the same, then.
あした_も いかない_と… = I have to go there tomorrow too...
+ がんばって！いっしょ_に いく_よ。 = Good luck! I'll go with you.
- がんばって！もう いった_よ。 = Good luck! I went already.
- おめでとう！いい いぬ_だ_ね。 = Congratulations! Nice dog.
`,
  painter: `
# 0 | The picture
え_を かいて います。みます_か。 = I'm painting a picture. Would you like to see?
+ はい、みせて ください。 = Yes, please show me.
- はい、みず_を ください。 = Yes, water, please.
- はい、みみ_です。 = Yes, it's an ear.
なに_に みえます_か。 = What does it look like?
* やま_です_か。 = A mountain? > はい、ふじさん_です！ = Yes, it's Mount Fuji!
* おにぎり_です_か。 = A rice ball? > えっ… ふじさん_です… = Oh... it's Mount Fuji...
そら_は なにいろ_が いい_です_か。 = What colour should the sky be?
+ あお_が いい_です。 = Blue would be good.
- あさ_が いい_です。 = Morning would be good.
- あし_が いたい_です。 = My foot hurts.
# 1 | Tama as a model
たま-さん、モデル_に なって くれません_か。 = Tama, would you be my model?
+ はい、いい_です_よ。 = Yes, all right.
- はい、よい しょうひん_です。 = Yes, it's a good product.
- はい、もう うれました。 = Yes, it's sold already.
では、うごかない_で ください。 = Now, please don't move.
+ はい、うごきません。 = I won't move.
- はい、はしります。 = Yes, I'll run.
- はい、うたいます。 = Yes, I'll sing.
できました！どう_です_か。 = It's done! What do you think?
* にて います！ = It looks like me! > よかった！たからもの_に します。 = Good! I'll treasure it.
* ひげ_が ながい_です。 = The whiskers are long. > それ_が かわいい_ん_です_よ。 = That's what makes it cute.
# 2 | A blank page
さいきん、なに_も かけない… = I can't paint anything lately...
+ すこし やすんだら？ = How about a little rest?
- すこし あらったら？ = How about a little washing?
- すこし うったら？ = How about selling a little?
そう_だ_ね。どこ_か いい ところ、ない？ = You're right. Is there a nice place to go?
* うみ_は どう？ = How about the sea? > いい_ね。あおい え_が かけそう。 = Nice. I could paint something blue.
* やね_の うえ！ = On a roof! > やね？ねこ_らしい_ね！ = A roof? Just like a cat!
ありがとう。かきたく なって きた！ = Thanks. Now I feel like painting!
+ よかった！できたら みせて_ね。 = Great! Show me when it's done.
- よかった！できたら すてて_ね。 = Great! Throw it away when it's done.
- ごめん！もう ない_よ。 = Sorry! There's none left.
`,
  tourist: `
# 0 | Taking a photo
すみません、しゃしん_を とって くれません_か。 = Excuse me, could you take a photo of me?
+ はい、いい_です_よ。 = Yes, of course.
- はい、とり_です_よ。 = Yes, it's a bird.
- はい、たべました_よ。 = Yes, I ate it.
タワー_も いれて ください。 = Please get the tower in too.
+ はい、いきます_よ。チーズ！ = OK, here we go. Say cheese!
- はい、どうぞ。チーズ_です。 = Here you are. It's cheese.
- はい、タオル_です。 = Yes, it's a towel.
いっしょ_に とりません_か。 = Shall we take one together?
* はい、とりましょう！ = Yes, let's! > わあ、いい しゃしん！ = Wow, what a good photo!
* はずかしい_です… = I'm shy... > だいじょうぶ、かわいい_です_よ！ = Don't worry, you look cute!
# 1 | Where to go next
あした_は どこ_に いく_の_が いい_です_か。 = Where should I go tomorrow?
* カフェ_が いい_です_よ。 = A café is good. > ケーキ_も たべたい_です！ = I want to eat cake too!
* えき_の まち_が いい_です_よ。 = The town by the train is good. > じゃ、でんしゃ_に のります！ = Then I'll take the train!
ここ_から とおい_です_か。 = Is it far from here?
+ いいえ、ちかい_です_よ。 = No, it's close.
- いいえ、からい_です_よ。 = No, it's spicy.
- いいえ、わかい_です_よ。 = No, it's young.
ガイドブック_より くわしい_です_ね！ = You know more than my guidebook!
+ いえいえ、そんな こと ない_です。 = No, no, not at all.
- いえいえ、ガイド_は にがい_です。 = No, no, the guide is bitter.
- いえいえ、ごちそうさま_です。 = No, no, thanks for the meal.
# 2 | Too many souvenirs
みて！おみやげ、こんな_に かっちゃった！ = Look! I bought this many souvenirs!
+ わあ、だれ_に あげる_の？ = Wow, who are they for?
- わあ、だれ_が たべた_の？ = Wow, who ate them?
- わあ、なに_も ない_ね！ = Wow, there's nothing!
みんな_に！でも スーツケース_が しまらない… = Everyone! But my suitcase won't close...
* うえ_に すわる_よ！ = I'll sit on it! > あっ、しまった！ねこ_の ちから！ = Oh, it closed! Cat power!
* すこし たべよう_か？ = Shall we eat some? > それ、いい アイデア！ = That's a good idea!
また にほん_に きたい_な。 = I want to come to Japan again.
+ うん、また きて_ね！ = Yes, come again!
- うん、また かって_ね！ = Yes, buy it again!
- うん、もう きた_ね！ = Yes, you came already!
`,
  clerk: `
# 0 | A coffee break
いま、きゅうけい_です。 = I'm on my break now.
+ なんぷん_です_か。 = How many minutes is it?
- なんぼん_です_か。 = How many bottles is it?
- なんがつ_です_か。 = What month is it?
じゅうごふん_です。コーヒー_を のみます。 = Fifteen minutes. I'm having a coffee.
+ いい_です_ね。ゆっくり どうぞ。 = Nice. Take your time.
- いい_です_ね。はやく どうぞ。 = Nice. Quickly, please.
- いい_です_ね。コート_です_か。 = Nice. Is it a coat?
ミルク_を いれます_か。 = Do you take milk?
* はい、いれます。 = Yes, I do. > ねこ_です_から_ね！ = You're a cat, after all!
* いいえ、いれません。 = No, I don't. > おとな_です_ね。 = How grown-up.
# 1 | The computer
パソコン_が うごきません… = My computer won't work...
+ コンセント_は はいって います_か。 = Is it plugged in?
- コンサート_は はいって います_か。 = Is there a concert in it?
- パン_は はいって います_か。 = Is there bread in it?
あっ！ぬけて いました！ = Oh! It was unplugged!
+ よかった_です_ね。 = That's good, then.
- こわかった_です_ね。 = That was scary.
- さむかった_です_ね。 = That was cold.
はずかしい… だれ_に_も いわない_で ください。 = How embarrassing... Please don't tell anyone.
* だいじょうぶ、いいません。 = Don't worry, I won't. > ありがとう ございます。チョコ、どうぞ。 = Thank you. Have some chocolate.
* わたし_も よく あります。 = It often happens to me too. > ほんとう_です_か。よかった。 = Really? What a relief.
# 2 | Friday night
やっと きんようび_だ！ = Friday at last!
+ しゅうまつ、なに する_の？ = What are you doing at the weekend?
- しゅうまつ、なに だった_の？ = What was the weekend?
- げつようび、もう きた_の？ = Is it Monday already?
ドラマ_を ぜんぶ みる！ = I'll watch a whole series!
+ ぜんぶ？なんじかん？ = All of it? How many hours?
- ぜんぜん？なんにん？ = Not at all? How many people?
- ドア_を みる_の？ = You'll watch a door?
じゅうじかん！ポップコーン_も かった！ = Ten hours! I bought popcorn too!
* わたし_も みたい！ = I want to watch too! > じゃ、うち_に おいで_よ！ = Then come to my place!
* ねて_ね… = Do get some sleep... > だいじょうぶ、にちようび_に ねる！ = It's fine, I'll sleep on Sunday!
`,
  singer: `
# 0 | On the street
こんばん、ここ_で ライブ_を します。 = I'm playing live here tonight.
+ なんじ_から_です_か。 = From what time?
- なんさい_から_です_か。 = From what age?
- なんまい_から_です_か。 = From how many sheets?
しちじ_から_です。きて くれます_か。 = From seven. Will you come?
* はい、いきます！ = Yes, I'll come! > ありがとう！いちばん まえ_に どうぞ。 = Thank you! Please take the front row.
* ともだち_と いきます！ = I'll come with a friend! > うれしい！まって います。 = I'm glad! I'll be waiting.
どんな うた_が すき_です_か。 = What kind of songs do you like?
+ たのしい うた_が すき_です。 = I like cheerful songs.
- たかい くつ_が すき_です。 = I like expensive shoes.
- うた_に すわります。 = I sit on songs.
# 1 | A sore throat
すみません、のど_が いたくて… = Sorry, my throat hurts...
+ だいじょうぶ_です_か。 = Are you all right?
- おめでとう ございます。 = Congratulations.
- いただきます。 = Let me eat.
きのう、うたい すぎました。 = I sang too much yesterday.
+ きょう_は やすんで ください。 = Please rest today.
- きょう_は さけんで ください。 = Please shout today.
- きょう_は のど_を うって ください。 = Please sell your throat today.
なに_を のむ_の_が いい_です_か。 = What would be good to drink?
* あたたかい おちゃ_です。 = Warm tea. > ありがとう。のんで みます。 = Thanks. I'll try it.
* はちみつ_です。 = Honey. > あまくて いい_です_ね。 = Sweet. That's nice.
# 2 | A new song
あたらしい うた、できた！きいて！ = I've finished a new song! Listen!
+ うん、きかせて！ = Yes, let me hear it!
- うん、きって！ = Yes, cut it!
- うん、きえて！ = Yes, disappear!
「ねこ ねこ、やね_の うえ…」 = "Cat, cat, up on the roof..."
* わたし_の うた？ = Is it my song? > そう、たま_の うた_だ_よ！ = Yes, it's your song, Tama!
* いい メロディー！ = Nice melody! > やった！あした うたう_よ！ = Yay! I'll sing it tomorrow!
いっしょ_に うたう？ = Want to sing together?
+ うん！せーの！ = Yes! Ready, go!
- うん！おやすみ！ = Yes! Good night!
- うん！おわり！ = Yes! The end!
`,
  runner: `
# 0 | Out running
はあ、はあ… おはよう ございます！ = Puff, puff... Good morning!
+ おはよう ございます。はやい_です_ね！ = Good morning. You're fast!
- おやすみなさい。はやい_です_ね！ = Good night. You're fast!
- こんばんは。くらい_です_ね！ = Good evening. It's dark!
まいあさ ごキロ はしります。 = I run five kilometres every morning.
+ まいあさ_です_か。すごい！ = Every morning? Wow!
- まいばん_です_か。ねむい！ = Every night? Sleepy!
- ごじ_です_か。おそい！ = Five o'clock? Late!
いっしょ_に はしりません_か。 = Won't you run with me?
* はい、はしりましょう！ = Yes, let's run! > よし、あの タワー_まで！ = Right, to that tower!
* あるいて も いい_です_か。 = Can I walk? > もちろん！ゆっくり いきましょう。 = Of course! Let's take it slow.
# 1 | Before the race
にちようび、マラソン_に でます。 = I'm running a marathon on Sunday.
+ なんキロ はしります_か。 = How many kilometres will you run?
- なんキロ たべます_か。 = How many kilos will you eat?
- なんようび_に でます_か。 = On what day are you running?
よんじゅうにキロ_です。 = Forty-two kilometres.
+ ながい_です_ね！がんばって ください！ = That's long! Good luck!
- みじかい_です_ね！おやすみなさい！ = That's short! Good night!
- ちいさい_です_ね！かわいい！ = That's small! Cute!
おうえん_に きて くれます_か。 = Will you come and cheer for me?
* はい、いきます！ = Yes, I will! > よし、ちから_が でて きました！ = Great, that gives me energy!
* テレビ_で みます！ = I'll watch on TV! > じゃあ、て_を ふります_ね！ = Then I'll wave!
# 2 | After the race
マラソン、おわった_よ！ = The marathon is done!
+ おつかれ！どう だった？ = Well done! How was it?
- おつかれ！いつ はじまる？ = Well done! When does it start?
- おかえり！いくら だった？ = Welcome home! How much was it?
あめ_だった_けど、ゴールした！ = It rained, but I finished!
+ やった_ね！おめでとう！ = You did it! Congratulations!
- やった_ね！ざんねん！ = You did it! What a pity!
- かさ_が ゴールした_の？ = The umbrella finished?
おなか ぺこぺこ！なに たべよう？ = I'm starving! What shall we eat?
* ハンバーグ！ = A hamburg steak! > いい_ね！ふたつ たべる！ = Yes! I'll eat two!
* パスタ！ = Pasta! > よし、おおもり_だ！ = Right, a big plate!
`,
  driver: `
# 0 | In the taxi
どちら_まで いきます_か。 = Where would you like to go?
* えき_まで おねがいします。 = To the station, please. > はい、すぐ_です_よ。 = Sure, it's very near.
* ホテル_まで おねがいします。 = To the hotel, please. > はい、シートベルト_を どうぞ。 = Sure, seat belt on, please.
みち_が こんで います_ね。 = The roads are busy.
+ じかん、かかります_か。 = Will it take long?
- じかん、かいます_か。 = Will you buy time?
- じかん、かします_か。 = Will you lend time?
つきました_よ。 = Here we are.
+ ありがとう ございました。 = Thank you very much.
- いってらっしゃい。 = See you, take care.
- まだ のみます。 = I'm still drinking.
# 1 | Twenty years on the road
タクシー_は にじゅうねん_です。 = I've driven a taxi for twenty years.
+ ながい_です_ね。 = That's a long time.
- にがい_です_ね。 = That's bitter.
- にじ_です_ね。 = That's two o'clock.
いろいろ_な ひと_を のせました。 = I've driven all kinds of people.
+ ゆうめい_な ひと_も？ = Famous people too?
- ゆうめい_な みず_も？ = Famous water too?
- ゆうべ_の ごはん_も？ = Last night's dinner too?
だれ_だ と おもいます_か。 = Who do you think it was?
* かしゅ_です_か。 = A singer? > そう！くるま_で うたって くれました。 = Yes! They sang for me in the car.
* ライオン_です_か。 = A lion? > あはは！のせた こと_は ない_なあ。 = Haha! I've never driven one of those.
# 2 | Lost
こまった_なあ… みち_が わからない。 = Oh dear... I don't know the way.
+ えっ、タクシー_な_の_に？ = What, but you're a taxi!
- えっ、タオル_な_の_に？ = What, but you're a towel!
- えっ、おいしい_の_に？ = What, but it's tasty!
カーナビ_が こわれた_ん_だ。 = My satnav is broken.
* ちず、ある？ = Do you have a map? > あっ、いす_の した_に ある！ = Oh, there's one under the seat!
* わたし_が おしえる_よ。 = I'll show you. > たすかる！どっち？ = That helps! Which way?
つぎ_の しんごう_を どっち？ = Which way at the next light?
+ みぎ_に まがって。 = Turn right.
- みず_に まがって。 = Turn into water.
- みみ_に まがって。 = Turn into the ear.
`,
  monk: `
# 0 | At the temple
ようこそ。おてら_は はじめて_です_か。 = Welcome. Is this your first time at a temple?
+ はい、はじめて_です。 = Yes, it's my first time.
- はい、はじまりました。 = Yes, it has started.
- はい、はさみ_です。 = Yes, it's scissors.
ここ_で くつ_を ぬいで ください。 = Please take off your shoes here.
+ はい、わかりました。 = Yes, I will.
- はい、くつ_を たべます。 = Yes, I'll eat my shoes.
- はい、くつ_を かいます。 = Yes, I'll buy shoes.
しずか_です_ね。なに_が きこえます_か。 = It's quiet. What can you hear?
* とり_の こえ_です。 = Birds singing. > いい みみ_です_ね。 = You have good ears.
* なに_も きこえません。 = Nothing. > それ_も いい もの_です。 = That is a good thing too.
# 1 | Sitting still
いっしょ_に すわって みましょう。 = Let's try sitting together.
+ はい、どう すわります_か。 = Yes, how do I sit?
- はい、どこ_へ はしります_か。 = Yes, where do I run?
- はい、どう うたいます_か。 = Yes, how do I sing?
め_を とじて、ゆっくり いき_を します。 = Close your eyes and breathe slowly.
+ …しずか_です。 = ...It's peaceful.
- …うるさい_です。 = ...It's noisy.
- …からい_です。 = ...It's spicy.
どう_でした_か。 = How was it?
* きもち_が よかった_です。 = It felt good. > それ_は なに_より。 = I'm very glad.
* ねて しまいました… = I fell asleep... > はっはっは。よく ある こと_です。 = Ha ha ha. It happens a lot.
# 2 | The monk's secret
じつ_は、ケーキ_が だいすき_でね。 = To tell the truth, I love cake.
+ えっ、いがい！ = Oh, I didn't expect that!
- えっ、いたい！ = Oh, that hurts!
- えっ、いない！ = Oh, nobody's here!
きのう、みっつ_も たべて しまった。 = Yesterday I ate three whole pieces.
* たべ すぎ_だ_よ！ = That's too many! > はは、しゅぎょう_が たりない_な。 = Ha, I need more training.
* どんな ケーキ？ = What kind of cake? > いちご_の_が いちばん_だ_ね。 = The strawberry kind is best.
たま_も ひとつ どう？ = How about a piece for you, Tama?
+ うん、たべたい！ = Yes, I want some!
- うん、たべたくない！ = Yes, I don't want any!
- うん、たべられた！ = Yes, I was eaten!
`,
  dancer: `
# 0 | The summer festival
もうすぐ なつまつり_です_よ。 = The summer festival is coming soon.
+ いつ_です_か。 = When is it?
- いくら_です_か。 = How much is it?
- だれ_です_か。 = Who is it?
どようび_の よる_です。 = Saturday night.
+ たのしみ_です_ね。 = I'm looking forward to it.
- たのしかった_です_ね。 = That was fun.
- たいへん_でした_ね。 = That was hard.
おどり_と はなび、どちら_を みたい_です_か。 = The dancing or the fireworks, which do you want to see?
* おどり_を みたい_です。 = The dancing. > うれしい！わたし_も おどります。 = I'm glad! I'll be dancing too.
* はなび_を みたい_です。 = The fireworks. > おおきくて きれい_です_よ。 = They're big and beautiful.
# 1 | A dance lesson
いっしょ_に おどって みます_か。 = Would you like to try dancing?
+ はい、おしえて ください。 = Yes, please teach me.
- はい、おこって ください。 = Yes, please get angry.
- はい、おくって ください。 = Yes, please send it.
みぎ て_を あげて、ひだり あし_を まえ_に。 = Raise your right hand, left foot forward.
+ こう_です_か。 = Like this?
- いくつ_です_か。 = How many?
- どなた_です_か。 = Who is it?
じょうず_です_よ！もう いちど？ = You're good! Once more?
* はい、もう いちど！ = Yes, once more! > いち、に、さん！ = One, two, three!
* すこし やすみたい_です。 = I'd like a little rest. > じゃ、おちゃ_に しましょう。 = Then let's have tea.
# 2 | Before the show
どう しよう、きんちょうする… = Oh dear, I'm nervous...
+ だいじょうぶ、できる_よ！ = It's fine, you can do it!
- だいじょうぶ、やすい_よ！ = It's fine, it's cheap!
- もう おわった_ね！ = It's over already!
きもの、へん じゃ ない？ = Does my kimono look strange?
+ ううん、とても きれい！ = No, it's beautiful!
- ううん、とても へん！ = No, it's very strange!
- ううん、とても おそい！ = No, it's very late!
みてて くれる？ = Will you watch me?
* いちばん まえ_で みる！ = From the front row! > じゃ、たま_の ため_に おどる_ね。 = Then I'll dance for you, Tama.
* やね_の うえ_から みる！ = From up on the roof! > おちない_で_ね！ = Don't fall off!
`,
  carpenter: `
# 0 | Building a house
いま、いえ_を たてて います。 = I'm building a house now.
+ おおきい いえ_です_ね。 = It's a big house.
- おいしい いえ_です_ね。 = It's a tasty house.
- おもい あめ_です_ね。 = It's heavy rain.
だれ_の いえ_だ と おもいます_か。 = Whose house do you think it is?
* かぞく_の いえ_です_か。 = A family's? > はい、ごにん かぞく_です。 = Yes, a family of five.
* ねこ_の いえ_です_か。 = A cat's? > あはは、それ_も つくりたい_です_ね。 = Haha, I'd like to build one of those too.
その くぎ、とって ください。 = Please pass me that nail.
+ はい、これ_です_ね。 = Here, this one?
- はい、だれ_です_か。 = Yes, who is it?
- はい、とりました_か。 = Yes, did you take it?
# 1 | His tools
この のこぎり_は ちち_の です。 = This saw was my father's.
+ ふるい_です_ね。 = It's old, isn't it?
- わかい_です_ね。 = It's young, isn't it?
- ねむい_です_ね。 = It's sleepy, isn't it?
はい、でも よく きれます_よ。 = Yes, but it cuts well.
+ だいじ_に して います_ね。 = You take good care of it.
- だいじょうぶ_です_か。 = Are you all right?
- たいせつ_に たべます_ね。 = You eat it with care.
なに_か つくって みます_か。 = Would you like to make something?
* いす_を つくりたい_です。 = I want to make a chair. > じゃ、この き_を つかいましょう。 = Then let's use this wood.
* はこ_を つくりたい_です。 = I want to make a box. > ねこ_は はこ_が すき_です_から_ね。 = Cats do love boxes.
# 2 | A house on a hill
できた！みて くれ！ = It's finished! Take a look!
+ わあ、すごい いえ！ = Wow, what a house!
- わあ、すごい いす！ = Wow, what a chair!
- わあ、すごい いぬ！ = Wow, what a dog!
まど_から うみ_が みえる_ん_だ。 = You can see the sea from the window.
* すみたい！ = I want to live here! > はは、じゃ、つぎ_は たま_の いえ_だ。 = Ha, then yours is next, Tama.
* さかな_も みえる？ = Can you see fish too? > それ_は むり_だ_な！ = That's impossible!
あー、はら へった。 = Ah, I'm hungry.
+ なに_か たべ_に いこう！ = Let's go and eat something!
- なに_か ね_に いこう！ = Let's go and sleep something!
- おなか いっぱい_だ_ね！ = You're full!
`,
  samurai: `
# 0 | A real samurai?
せっしゃ_は さむらい_で ござる。 = I am a samurai. (Old samurai speech.)
+ ほんもの_です_か。 = Are you a real one?
- くだもの_です_か。 = Are you a fruit?
- のみもの_です_か。 = Are you a drink?
もちろん… いや、じつ_は えいが_の しごと_です。 = Of course... no, to be honest, I work in films.
+ はいゆう-さん_です_か！ = You're an actor!
- はいしゃ-さん_です_か！ = You're a dentist!
- やおや-さん_です_か！ = You're a greengrocer!
この かたな、もって みます_か。 = Would you like to hold this sword?
* はい、もちたい_です！ = Yes, I would! > かるい_でしょう？プラスチック_です。 = Light, isn't it? It's plastic.
* こわい_です… = It's scary... > だいじょうぶ、きれません_よ。 = Don't worry, it doesn't cut.
# 1 | Talking like a samurai
さむらい_の ことば、おしえましょう_か。 = Shall I teach you samurai words?
+ はい、おねがいします！ = Yes, please!
- はい、おまたせしました！ = Yes, sorry to keep you waiting!
- はい、おだいじ_に！ = Yes, get well soon!
「かたじけない」_は「ありがとう」_です。 = "Katajikenai" means "thank you".
+ かたじけない！ = Thank you! (Old samurai speech.)
- かたづけない！ = I won't tidy up!
- かたく ない！ = It isn't hard!
じょうず_で ござる！ = Well done! (Old samurai speech.)
* ともだち_に いって みます。 = I'll try it on a friend. > きっと わらいます_よ。 = I'm sure they'll laugh.
* えき_で いって みます。 = I'll try it at the station. > みんな びっくりします_よ。 = Everyone will be surprised.
# 2 | A bad day on set
きょう_の さつえい、さんかい_も ころんだ… = I fell over three times in today's filming...
+ いたくない？ = Doesn't it hurt?
- おいしくない？ = Isn't it tasty?
- あまくない？ = Isn't it sweet?
あし_より こころ_が いたい。 = My heart hurts more than my leg.
+ げんき だして！ = Cheer up!
- でんき けして！ = Turn off the light!
- てんき みて！ = Look at the weather!
かんとく_に「おもしろい！」と いわれた。 = The director told me it was funny.
* じゃ、よかった_ね！ = Then it's all good! > そう_か？ コメディー_も いい_か_な。 = You think? Maybe comedy isn't bad.
* つぎ_は ころばない！ = You won't fall next time! > うむ、せっしゃ_に まかせよ！ = Hm, leave it to me!
`,
};
