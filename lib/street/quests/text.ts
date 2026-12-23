/**
 * The story quests, as plain text. How to write one is explained in quests.ts, and the rows of a talk in
 * ../talks/read.ts. Written by Claude, so the Japanese needs a fluent speaker's check.
 */
export const QUESTS_TEXT = `
# lost-cat | N5 | まいごの_ねこ | The lost cat | Mei's cat did not come home.
> こうえん_で メイ_ちゃん_が ないて いますよ。 = Mei is crying in the park.
@ mei
ねこ_が いない_の… = My cat is gone...
+ どんな ねこ？ = What kind of cat?
- いくら_の ねこ？ = How much is the cat?
- ねこ、たべる？ = Will you eat the cat?
しろくて、ちいさい_の。なまえ_は ミケ。 = It is white and small. Its name is Mike.
+ いっしょ_に さがそう！ = Let's look together!
- いっしょ_に ねよう！ = Let's sleep together!
- おおきい いぬ_だ_ね！ = What a big dog!
? ねこ_の なまえ_は？ = What is the cat's name? > ミケ
> としょかん_で きいて みて。 = Try asking at the library.
@ ogawa
なに_か おさがし_です_か。 = Are you looking for something?
+ しろい ねこ_を さがして います。 = I am looking for a white cat.
- しろい ほん_を たべて います。 = I am eating a white book.
- ねこ_の ほん_を かえします。 = I am returning a cat book.
ねこ_なら、あさ まど_の そと_に いましたよ。 = A cat? It was outside the window this morning.
+ どこ_へ いきました_か。 = Where did it go?
- なんじ_に ねます_か。 = What time do you go to bed?
- まど_は いくら_です_か。 = How much is the window?
> パンや_の ほう_へ いきましたよ。 = It went towards the bakery.
@ nakamura
いらっしゃいませ！なに_に しますか。 = Welcome! What would you like?
+ すみません、ねこ_を みました_か。 = Excuse me, did you see a cat?
- すみません、ねこ_を ください。 = Excuse me, a cat please.
- パン_は ねこ_です_か。 = Is the bread a cat?
みましたよ。さかな_の パン_を みて いました。 = I did. It was looking at the fish bread.
+ それ_から、どう しましたか。 = And then what did it do?
- それ_から、おいくつ_です_か。 = And then, how old are you?
- さかな_は げんき_です_か。 = Is the fish well?
> こうばん_の まえ_を あるいて いました。 = It was walking past the police box.
@ officer
どう しましたか。 = What is the matter?
+ ねこ_が まいご_です。 = A cat is lost.
- ねこ_が おまわりさん_です。 = The cat is a police officer.
- わたし_は まいご_が すき_です。 = I like being lost.
どんな ねこ_です_か。 = What kind of cat is it?
+ しろくて ちいさい ねこ_です。 = A small white cat.
- くろくて おおきい ねこ_です。 = A big black cat.
- あかい くるま_です。 = It is a red car.
? ねこ_の なまえ_を かいて ください。 = Please write the cat's name. > ミケ
> こうえん_の ベンチ_の した_に いますよ。 = It is under the bench in the park.
@ mei
ミケ、いた？ = Did you find Mike?
+ うん、ベンチ_の した_に いた_よ！ = Yes, under the bench!
- ううん、パン_を たべた_よ。 = No, I ate bread.
- うん、そら_を とんで いた_よ。 = Yes, it was flying in the sky.
よかった！ミケ_は おなか_が すいてる_か_な。 = Good! I wonder if Mike is hungry.
* ミルク_を あげよう。 = Let's give it milk. > うん！ミケ_は ミルク_が すき！ = Yes! Mike loves milk!
* さかな_を あげよう。 = Let's give it fish. > うん！おおきい さかな_ね！ = Yes! A big fish!
> たま、ほんとう_に ありがとう！ = Tama, thank you so much!

# wallet | N5 | わすれた_さいふ | The forgotten wallet | Someone left a wallet at the shop.
> コンビニ_の てんいんさん_が こまって いますよ。 = The shop assistant at the convenience store has a problem.
@ satou
これ、おきゃくさま_の わすれもの_です。 = A customer left this behind.
+ だれ_の さいふ_です_か。 = Whose wallet is it?
- だれ_を たべます_か。 = Who will you eat?
- さいふ_を のみます_か。 = Will you drink the wallet?
わかりません。こうばん_へ もって いって ください。 = I don't know. Please take it to the police box.
+ はい、わかりました。 = Yes, I understand.
- はい、もらいます！ = Yes, I will keep it!
- いいえ、こんばん_は。 = No, good evening.
> こうばん_は スーパー_の となり_です。 = The police box is next to the supermarket.
@ officer
おとしもの_です_か。 = Is it something that was dropped?
+ はい、さいふ_です。 = Yes, a wallet.
- はい、かさ_です。 = Yes, an umbrella.
- いいえ、ばんごはん_です。 = No, it is dinner.
どこ_に ありました_か。 = Where was it?
+ コンビニ_に ありました。 = It was at the convenience store.
- コンビニ_を たべました。 = I ate the convenience store.
- あした ありました。 = It was there tomorrow.
> なか_に ラーメンや_の カード_が あります。 = There is a ramen shop card inside.
@ cook
へい、らっしゃい！なに_に する？ = Welcome! What will you have?
+ この さいふ_を しって いますか。 = Do you know this wallet?
- この ラーメン_を はきます。 = I will wear this ramen.
- さいふ_ラーメン_を ください。 = Wallet ramen, please.
ああ、よく くる かいしゃいん_の だね。 = Ah, it belongs to an office worker who comes a lot.
+ その ひと_の なまえ_は？ = What is that person's name?
- その ひと_の あじ_は？ = How does that person taste?
- その ひと_は なんえん？ = How many yen is that person?
? たなか_さん_だ_よ。なまえ_を おぼえた？ = It is Tanaka. Did you catch the name? > たなか
> まいあさ えき_の ちかく_に いる_よ。 = He is near the station every morning.
@ tanaka
はあ…こまりました。 = Oh... I am in trouble.
+ どう しましたか。 = What is wrong?
- おめでとう ございます！ = Congratulations!
- いただきます。 = Thank you for the food.
さいふ_が ない_ん_です。 = My wallet is gone.
+ これ_です_か。 = Is it this one?
- それ_は よかった_です_ね。 = That is great.
- わたし_も ありません。 = I don't have one either.
> ああ、それ_です！コンビニ_の てんいんさん_にも つたえて ください。 = That's it! Please tell the shop assistant too.
@ satou
あ、さいふ_は どう なりました_か。 = Ah, what happened to the wallet?
+ もちぬし_が みつかりました。 = We found the owner.
- もちぬし_を たべました。 = I ate the owner.
- さいふ_は まだ ねて います。 = The wallet is still asleep.
よかった_です。おつかれさま_でした。 = Great. Thank you for your trouble.
+ いいえ、どういたしまして。 = Not at all, you are welcome.
- いいえ、おやすみなさい。 = No, good night.
- はい、いただきます。 = Yes, let's eat.
> また いつでも きて ください ね。 = Please come again any time.

# birthday | N5 | たんじょうび | The birthday party | A surprise party for Yui.
> がっこう_で ケン_くん_が よんで いますよ。 = Ken is calling for you at the school.
@ ken
ねえ、あした_は ユイ_ねえちゃん_の たんじょうび_だ_よ。 = Hey, tomorrow is Yui's birthday.
+ パーティー_を しよう！ = Let's have a party!
- テスト_を しよう！ = Let's have a test!
- おそうじ_を しよう！ = Let's do the cleaning!
なに_が いる_か_な。 = What do we need, I wonder?
* ケーキ_だ_ね。 = A cake. > うん！ケーキ、だいすき！ = Yes! I love cake!
* くだもの_だ_ね。 = Some fruit. > うん！いちご_が いい！ = Yes! Strawberries are good!
> まず スーパー_で いちご_を かって。 = First buy strawberries at the supermarket.
@ suzuki
いらっしゃいませ。 = Welcome.
+ いちご_は ありますか。 = Do you have strawberries?
- いちご_は げんき_です_か。 = Are the strawberries well?
- いちご_は どなた_です_か。 = Who is the strawberry?
はい。ひとはこ よんひゃくえん_です。 = Yes. A box is four hundred yen.
+ じゃ、ひとはこ ください。 = One box, please.
- じゃ、ひとはこ おきて ください。 = Please wake up one box.
- じゃ、よにん ください。 = Four people, please.
? くだもの_の なまえ_は？ = What is the fruit called? > いちご
> ケーキ_は パンや_さん_が じょうず_です_よ。 = The baker is good at cakes.
@ nakamura
ケーキ_の ごちゅうもん_です_か。 = Are you ordering a cake?
+ はい、たんじょうび_の ケーキ_です。 = Yes, a birthday cake.
- はい、まいにち_の くつ_です。 = Yes, everyday shoes.
- いいえ、ケーキ_を うります。 = No, I am selling cakes.
なんさい_に なります_か。 = How old will they be?
+ じゅうななさい_です。 = Seventeen.
- じゅうななじ_です。 = Seventeen o'clock.
- じゅうななほん_です。 = Seventeen long things.
> プレゼント_は ふくや_で どうぞ。 = Get a present at the clothes shop.
@ mori
プレゼント_を おさがし_です_か。 = Are you looking for a present?
+ はい、ユイ_さん_の です。 = Yes, it is for Yui.
- はい、わたし_を ください。 = Yes, give me me.
- いいえ、さがして います。 = No, I am looking.
なにいろ_が すき_でしょう_ね。 = I wonder what colour they like.
* あか_が いい_と おもいます。 = I think red is good. > では、あかい リボン_に しましょう。 = Then let's make it a red ribbon.
* あお_が いい_と おもいます。 = I think blue is good. > では、あおい リボン_に しましょう。 = Then let's make it a blue ribbon.
> ユイ_さん_は そと_に いますよ。 = Yui is outside.
@ yui
え、なに？どうしたの？ = Eh, what? What is it?
+ おたんじょうび おめでとう！ = Happy birthday!
- おやすみ なさい！ = Good night!
- ごちそうさま でした！ = Thanks for the meal!
わあ、うれしい！ケーキ_も？ = Wow, I am so happy! A cake too?
+ うん、みんな_で たべよう！ = Yes, let's all eat it!
- うん、みんな_で はこう！ = Yes, let's all wear it!
- ううん、ケーキ_は ほん_だ_よ。 = No, the cake is a book.
> たま、さいこう！ありがとう！ = Tama, you are the best! Thank you!

# sick-teacher | N5 | せんせい_の_かぜ | The teacher has a cold | There is no class today.
> がっこう_の ケン_くん_が しんぱい_して いますよ。 = Ken at the school is worried.
@ ken
きょう、せんせい_が げんき_じゃない_ん_だ。 = The teacher is not well today.
+ びょうき_な_の？ = Are they ill?
- びょういん_な_の？ = Are they a hospital?
- おいしい_の？ = Are they tasty?
うん。ずっと せき_を してる。 = Yes. Coughing all the time.
+ おいしゃさん_に きいて みる_ね。 = I will ask a doctor.
- おまわりさん_を たべて みる_ね。 = I will try eating a police officer.
- じゃ、うた_を うたう_ね。 = Then I will sing.
> びょういん_の せんせい_に きいて。 = Ask the doctor at the hospital.
@ itou
どう しましたか。 = What is the matter?
+ せんせい_が かぜ_を ひきました。 = The teacher has caught a cold.
- せんせい_が かぜ_に なりました。 = The teacher became the wind.
- わたし_が せんせい_を ひきました。 = I pulled the teacher.
ねつ_は ありますか。 = Is there a fever?
+ すこし あります。 = A little.
- すこし みます。 = I look a little.
- みっつ あります。 = There are three of them.
> あたたかい もの_を たべて ください。スーパー_に ありますよ。 = Eat something warm. The supermarket has it.
@ suzuki
きょう_は さむい_です_ね。 = It is cold today.
+ かぜ_の ひと_に なに_が いい_です_か。 = What is good for someone with a cold?
- かぜ_の ひと_は いくら_です_か。 = How much is a person with a cold?
- さむい ひと_を ください。 = A cold person, please.
やさい_の スープ_が いい_です_よ。 = Vegetable soup is good.
+ じゃ、やさい_を ください。 = Then some vegetables, please.
- じゃ、アイス_を たくさん ください。 = Then lots of ice cream, please.
- じゃ、やま_を ください。 = Then a mountain, please.
> のみもの_は コンビニ_で どうぞ。 = Get drinks at the convenience store.
@ satou
いらっしゃいませ。 = Welcome.
+ あたたかい おちゃ_は ありますか。 = Do you have hot tea?
- あたたかい こおり_は ありますか。 = Do you have warm ice?
- おちゃ_は なんさい_です_か。 = How old is the tea?
はい、こちら_です。ふくろ_は いりますか。 = Yes, here. Do you need a bag?
* はい、おねがいします。 = Yes, please. > ありがとう ございます。 = Thank you very much.
* いいえ、けっこう_です。 = No, thank you. > かしこまりました。 = Certainly.
? のみもの_の なまえ_は？ = What is the drink called? > おちゃ
> せんせい_は がっこう_に いますよ。 = The teacher is at the school.
@ teacher
ごほん、ごほん…どう しましたか。 = Cough, cough... What is it?
+ これ、どうぞ。おだいじに。 = This is for you. Get well soon.
- これ、ください。おやすみ。 = Give me this. Good night.
- テスト_を たべて ください。 = Please eat the test.
わざわざ ありがとう ございます。 = Thank you for going to the trouble.
+ はやく よく なって ください。 = Please get better soon.
- はやく わるく なって ください。 = Please get worse soon.
- はやく おおきく なって ください。 = Please grow big soon.
> あした_は げんき_に なりますよ。 = I will be well tomorrow.

# postcard | N4 | とおい_ともだち | A card to Hanoi | Linh wants to send something home.
> うみ_の まち_の リン_さん_が こまって いますよ。 = Linh, in the seaside town, needs help.
@ linh
くに_の ははに なに_か おくりたい_ん_です。 = I want to send my mother something.
+ なに_が いい_か、かんがえましょう。 = Let's think about what is good.
- なに_が いい_か、ねましょう。 = Let's sleep on what is good.
- おかあさん_を おくりましょう。 = Let's send your mother.
にほん_らしい もの_が いい_です。 = Something very Japanese would be good.
+ おみやげや_で きいて みましょう。 = Let's ask at the souvenir shop.
- こうばん_で かって みましょう。 = Let's try buying it at the police box.
- びょういん_で さがしましょう。 = Let's look in the hospital.
> おみやげや_を みて きて ください。 = Please go and see the souvenir shop.
@ fujita
なに_を おさがし_です_か。 = What are you looking for?
+ ともだち_の おかあさん_に おくる もの_です。 = Something to send to a friend's mother.
- ともだち_の おかあさん_を ください。 = My friend's mother, please.
- おくる もの_を たべます。 = I will eat what I send.
それ_なら、かるい もの_が いい_です_ね。 = In that case something light is good.
* てぬぐい_は どう_です_か。 = How about a hand towel? > いい_です_ね。かるくて べんり_です。 = Nice. It is light and handy.
* せんべい_は どう_です_か。 = How about rice crackers? > いい_です_ね。ながく もちます。 = Nice. They keep a long time.
> おくる_なら、まち_の ゆうびんきょく_です。 = To send it, go to the post office in town.
@ hayashi
こんにちは。こづつみ_です_か。 = Hello. Is it a parcel?
+ はい、ベトナム_に おくりたい_です。 = Yes, I want to send it to Vietnam.
- はい、ベトナム_を おくりたい_です。 = Yes, I want to send Vietnam.
- いいえ、ベトナム_が たべたい_です。 = No, I want to eat Vietnam.
ひこうき_と ふね、どちら_に しますか。 = By plane or by ship?
+ はやい ほう_が いい_の_で、ひこうき_で。 = Faster is better, so by plane.
- はやい ほう_が いい_の_で、ふね_で。 = Faster is better, so by ship.
- おそい ほう_が はやい_です。 = The slow one is faster.
? いきさき_の くに_は？ = Which country is it going to? > ベトナム
> じゅうしょ_は リン_さん_に きいて ください。 = Please ask Linh for the address.
@ linh
ゆうびんきょく_は どう でした_か。 = How was the post office?
+ じゅうしょ_を かいて ください。 = Please write the address.
- じゅうしょ_を のんで ください。 = Please drink the address.
- ゆうびんきょく_は ねて いました。 = The post office was asleep.
かきました。てがみ_も いれて いい_です_か。 = Done. May I put a letter in too?
+ もちろん、いい_です_よ。 = Of course you may.
- もちろん、だめ_です_よ。 = Of course not.
- いいえ、てがみ_は おもしろい_です。 = No, letters are funny.
> できたら、ゆうびんきょく_へ おねがいします。 = It is ready. Please take it to the post office.
@ hayashi
じゅうしょ_は かけました_か。 = Did you get the address written?
+ はい、おねがい します。 = Yes, please send it.
- はい、かえり ます。 = Yes, I am going home.
- いいえ、かきました。 = No, I wrote it.
いっしゅうかん_ぐらい で つきます。 = It will arrive in about a week.
+ リン_さん_に つたえます。 = I will tell Linh.
- リン_さん_を おくります。 = I will post Linh.
- いっしゅうかん_ねます。 = I will sleep for a week.
> きっと よろこびます_よ。 = I am sure she will be happy.

# lost-charm | N4 | おまもり_さがし | The lost charm | A guest lost a charm at the hot spring.
> おんせん_の おかみ_さん_が よんで いますよ。 = The landlady of the hot spring is calling for you.
@ okami
おきゃくさま_が おまもり_を なくした_そう_な_ん_です。 = I hear a guest has lost a charm.
+ さがす の_を てつだいましょう_か。 = Shall I help look for it?
- なくす の_を てつだいましょう_か。 = Shall I help lose it?
- おふろ_を たべましょう_か。 = Shall we eat the bath?
たすかります。あかい ちいさい ふくろ_です。 = That helps. It is a small red pouch.
+ どこ_で かった もの_です_か。 = Where was it bought?
- どこ_で ねた もの_です_か。 = Where did it sleep?
- いつ おいしかった_です_か。 = When was it tasty?
> じんじゃ_の もの_だ_と きいて います。 = I am told it is from the shrine.
@ miko
ようこそ おまいり_くださいました。 = Welcome to the shrine.
+ あかい おまもり_を みませんでした_か。 = Did you see a red charm?
- あかい おまもり_を たべませんか。 = Would you eat a red charm?
- おまもり_は どこ_へ いく つもり_です_か。 = Where does the charm plan to go?
けさ、つり_を する かた_が ひろって いました。 = This morning a fisher picked one up.
+ その かた_は どこ_に いますか。 = Where is that person?
- その かた_は いくら_です_か。 = How much is that person?
- その さかな_は だれ_です_か。 = Who is that fish?
> うみ_の ちかく_の おじいさん_です_よ。 = It is the old man by the sea.
@ fisher
おう。なん_の ようだ。 = Hey. What do you want?
+ おまもり_を ひろいました_か。 = Did you pick up a charm?
- おまもり_を つりましょう_か。 = Shall I fish for a charm?
- ようび_は げつようび_です。 = The day is Monday.
ひろった_が、ペンギン_の せわ_を する ひと_に あずけた。 = I did, but I left it with the penguin keeper.
+ わかりました。いって みます。 = I see. I will go and check.
- わかりました。かえって ねます。 = I see. I will go home to sleep.
- ペンギン_を ください。 = A penguin, please.
> すいぞくかん_だ。はやく いけ。 = The aquarium. Off you go.
@ umino
あ、こんにちは！ペンギン_を みに きた_の？ = Oh, hello! Here to see the penguins?
+ いいえ、おまもり_を とりに きました。 = No, I came to get the charm.
- いいえ、ペンギン_を とりに きました。 = No, I came to take a penguin.
- はい、おまもり_を みに ねました。 = Yes, I slept to see the charm.
これ_ね。ペンギン_が ほしそうに してた_よ。 = This one. A penguin looked like it wanted it.
+ あぶなかった_です_ね。 = That was close.
- あぶらっこい_です_ね。 = That is greasy.
- ペンギン_に あげて ください。 = Please give it to the penguin.
> おんせん_の おかみ_さん_に よろしく！ = Say hello to the landlady!
@ okami
みつかりました_か。 = Was it found?
+ はい、すいぞくかん_に ありました。 = Yes, it was at the aquarium.
- はい、すいぞくかん_を なくしました。 = Yes, I lost the aquarium.
- いいえ、みつけました。 = No, I found it.
おきゃくさま_も よろこぶ でしょう。おふろ_は いかが_です_か。 = The guest will be glad. How about a bath?
* では、はいります。 = Then I will get in. > ごゆっくり どうぞ。 = Take your time.
* きょう_は けっこう_です。 = Not today, thank you. > また いらして ください。 = Please come again.
> ほんとう_に たすかりました。 = You were a great help.

# boss-ramen | N4 | おやぶん_の_おもいで | The boss's old taste | Kuroda misses a bowl of ramen.
> くろだ_さん_が あなた_を まって いますよ。 = Kuroda is waiting for you.
@ kuroda
むかし たべた ラーメン_が わすれられねえ_ん_だ。 = I can't forget a ramen I ate long ago.
+ どんな あじ でした_か。 = What did it taste like?
- どんな くつ でした_か。 = What were the shoes like?
- わたし_も わすれました。 = I forgot too.
しお_の あじ_で、うみ_の におい_が した。 = It was salty and smelled of the sea.
+ ラーメンや_で きいて きます。 = I will ask at the ramen shop.
- ゆうびんきょく_で ねて きます。 = I will go sleep at the post office.
- うみ_を もって きます。 = I will bring the sea.
> ふん。コック_に きいて みな。 = Hmph. Try asking the cook.
@ cook
おやぶん_の ラーメン だって？ = The boss's ramen, you say?
+ しお_の あじ_だ_そう_です。 = I hear it was salty.
- さとう_の あじ_だ_そう_です。 = I hear it was sugary.
- しお_が おやぶん_だ_そう_です。 = I hear salt is the boss.
うみ_の におい…だし_が さかな_かも な。 = Smell of the sea... maybe the stock was fish.
+ どこ_で さかな_が てに はいりますか。 = Where can I get the fish?
- どこ_で さかな_が ねますか。 = Where do fish sleep?
- さかな_は なんじ_に きますか。 = What time will the fish come?
? しお_か さとう_か、あじ_は どっち？ = Salt or sugar: which was the taste? > しお
> こうえん_の じいさん_が くわしい_よ。 = The old man in the park knows a lot.
@ matsuda
おや、こんにちは。いい てんき_じゃ_の。 = Oh, hello. Nice weather.
+ むかし_の ラーメンや_を しって いますか。 = Do you know an old ramen shop?
- むかし_の てんき_を たべましたか。 = Did you eat the old weather?
- むかし_の ぶらんこ_は ラーメン_です_か。 = Was the old swing ramen?
うみ_の そば_に やたい_が あった_の_じゃ。 = There was a stall by the sea.
+ その さかな_は なん でした_か。 = What was the fish?
- その やたい_は なんさい でした_か。 = How old was the stall?
- わし_も ラーメン_に なります。 = I will become ramen too.
> とびうお_じゃ。つり_の じいさん_に きけ。 = Flying fish. Ask the old fisher.
@ fisher
とびうお_が ほしい_の_か。 = You want flying fish?
+ はい、おねがい します。 = Yes, please.
- はい、さしあげます。 = Yes, I will give them.
- いいえ、とびたい_です。 = No, I want to fly.
あさ はやく つった やつ_が ある。もって いけ。 = I have some caught early. Take them.
+ ありがとう ございます！ = Thank you very much!
- おそく なりました。 = I am late.
- おさきに しつれい します。 = Excuse me for leaving first.
? さかな_の なまえ_は？ = What is the fish called? > とびうお
> ラーメンや_に とどけて やれ。 = Deliver them to the ramen shop.
@ cook
お、もって きた_な！すぐ つくる_よ。 = You brought them! I'll make it now.
+ おやぶん_に とどけます。 = I will take it to the boss.
- おやぶん_を にます。 = I will boil the boss.
- どんぶり_を はきます。 = I will wear the bowl.
さめない うち_に もって いけ！ = Take it before it gets cold!
+ はい、いそぎます！ = Yes, I'll hurry!
- はい、あした いきます！ = Yes, I'll go tomorrow!
- はい、ひやして おきます！ = Yes, I'll chill it!
> くろだ_さん_の ところ_へ はしれ！ = Run to Kuroda!
@ kuroda
ん？その におい_は… = Hm? That smell...
+ おまたせ しました。ラーメン_です。 = Sorry to keep you waiting. Your ramen.
- おまたせ しました。くつ_です。 = Sorry to keep you waiting. Your shoes.
- おさきに いただきました。 = I already ate it, thank you.
…これだ。この あじ_だ。 = ...This is it. This taste.
+ よかった_です_ね。 = I am glad.
- ざんねん_です_ね。 = That is a shame.
- からかった_です_ね。 = That was spicy.
> ありがとよ。おぼえて おく_ぜ。 = Thanks. I won't forget this.

# penguin | N4 | ペンギン_の_ごはん | The hungry penguin | The penguins will not eat.
> すいぞくかん_の ひと_が こまって いますよ。 = Someone at the aquarium needs help.
@ umino
ペンギン_が ごはん_を たべて くれない_の。 = The penguin won't eat.
+ ぐあい_が わるい_ん_です_か。 = Is it unwell?
- ぐあい_が おいしい_ん_です_か。 = Is it tasty?
- ペンギン_は がくせい_な_ん_です_か。 = Is the penguin a student?
ううん。いつも_の さかな_に あきた みたい。 = No. It seems tired of the usual fish.
+ べつ_の さかな_を さがして きます。 = I will look for another fish.
- べつ_の ペンギン_を さがして きます。 = I will look for another penguin.
- いつも_の さかな_に なります。 = I will become the usual fish.
> つり_の おじいさん_に たのんで みて。 = Try asking the old fisher.
@ fisher
また おまえ_か。こんど_は なん_だ。 = You again. What now?
+ ペンギン_に あげる さかな_が ほしい_です。 = I want fish for a penguin.
- さかな_に あげる ペンギン_が ほしい_です。 = I want a penguin for a fish.
- ペンギン_を つって ください。 = Please fish up a penguin.
きょう_は なみ_が たかくて、つれない_ん_だ。 = The waves are high today, so nothing bites.
+ なみ_の こと_は だれ_が よく しって いますか。 = Who knows about the waves?
- なみ_は だれ_が のみますか。 = Who drinks the waves?
- なみ_は いくら_です_か。 = How much is a wave?
> サーフィン_の わかい の_に きけ。 = Ask the young surfer.
@ ryou
よう！なみ、さいこう_だ_よ！ = Yo! The waves are great!
+ いつ しずか_に なりますか。 = When will it calm down?
- いつ おいしく なりますか。 = When will it get tasty?
- なみ_は どこ_で ねますか。 = Where do the waves sleep?
ゆうがた_に は しずか_に なる_と おもう_よ。 = I think it will be calm by evening.
+ じゃ、ゆうがた_まで まちます。 = Then I will wait until evening.
- じゃ、あさ_まで まちました。 = Then I waited until morning.
- じゃ、ゆうがた_を たべます。 = Then I will eat the evening.
? しずか_に なる の_は いつ？ = When will it be calm? > ゆうがた
> まつ あいだ、うみのいえ_で やすんだら？ = Why not rest at the beach house while you wait?
@ nami
いらっしゃい！なに_か たべて いく？ = Welcome! Will you eat something?
+ かきごおり_を ください。 = Shaved ice, please.
- かきごおり_を つって ください。 = Please fish up some shaved ice.
- かきごおり_は およげます_か。 = Can shaved ice swim?
ゆうがた_だ_ね。なみ_も しずか_に なった_よ。 = It's evening. The waves have calmed down.
+ おじいさん_に しらせます！ = I will tell the old man!
- おじいさん_に なります！ = I will become an old man!
- じゃ、もう ねます。 = Then I'll go to bed.
> おじいさん_は はまべ_に いる_よ。 = The old man is on the beach.
@ fisher
ほら、あじ_だ。ペンギン_も すき だろう。 = Here, horse mackerel. A penguin should like it.
+ すぐ とどけます！ = I will deliver it at once!
- すぐ たべます！ = I will eat it at once!
- すぐ かえします！ = I will return it at once!
れい_は いい。はやく いって やれ。 = No need to thank me. Hurry along.
+ ありがとう ございます！ = Thank you very much!
- どういたしまして！ = You're welcome!
- ごめん ください！ = Hello, anyone home?
> すいぞくかん_の ペンギン_が まってる ぞ。 = The penguin at the aquarium is waiting.
@ umino
あ、その さかな_は！ = Oh, that fish!
+ おじいさん_に もらいました。 = I got it from the old man.
- おじいさん_を もらいました。 = I got the old man.
- ペンギン_に もらいました。 = I got it from the penguin.
みて！ぱくぱく たべてる！ = Look! It's gobbling it up!
+ よかった！げんき_に なりました_ね。 = Great! It's lively again.
- よかった！いなく なりました_ね。 = Great! It's gone.
- おいしそう！わたし_も たべます。 = Looks tasty! I'll eat some too.
> たま_の おかげ_だ_よ。ありがとう！ = It's thanks to you, Tama!
`;
