# Service talk: snow, old capital and isle areas (snow*, old*, isle*)

Text only. Folk (recorded) lines, Kansai/dialect lines, story and friend talk were left alone.

## Notable changes (old -> new)

| Scene | Old | New |
|---|---|---|
| Counter questions | どれに しますか / どちらに しますか | どれに なさいますか / どちらに なさいますか |
| Restaurant, tea house | ごちゅうもんは？ / なにに しますか | ごちゅうもんは おきまりですか |
| Bill | Xえんです / おかいけいは Xえんです | おかいけい、Xえんに なります |
| Change | Xえんの おつりです | Xえんの おかえしです (isle2 only) |
| Cafe, customer | はらいます | おかいけい、おねがいします |
| Takeaway | もって かえります | もちかえりで |
| Fried dough shop | いま たべますか。もって かえりますか | ここで たべますか。おもちかえりですか |
| Present | プレゼントですか | プレゼントようですか |
| Rentals | かえしますか | ごへんきゃくですか |
| Castle ticket desk | なんまいですか / いちまい ください | なんめいさまですか / おとな ひとりです |
| Castle shoes | くつを ぬいで ください | くつを おぬぎ ください |
| Boats | みて ください / すわって いて ください | ごらん ください / すわった まま おまちください |
| Boat arrival | おりばは こちらです | あしもとに きを つけて おおり ください |
| Dance hall | しゃしんは とらないで ください | しゃしんの さつえいは ごえんりょ ください |
| Dance hall | けいたいでんわは きって ください | けいたいでんわの でんげんは おきり ください |
| Stamp office | ごひゃくえんです | ごひゃくえん おおさめ ください |
| Temple tickets | おとな ひとり ごひゃくえんです | はいかんりょうは おとな おひとり ごひゃくえんです |
| Sweet shop | きょうの うちに たべて くださいね | きょうじゅうに おめしあがり くださいね |
| Boat office | なんじの ふね | なんじの びん |
| Short of money (old, isle) | おかねが たりません | おかねが たりないようです |

## Sources

Read on 2026-12-25:

- https://townwork.net/magazine/?p=40777 : core service phrases (いらっしゃいませ, かしこまりました, 少々お待ちください, お待たせいたしました).
- https://matcha-jp.com/jp/6559 : ramen shop (硬さはどうしますか).
- https://www.jeepe.jp/ja/articles/goshuin-how-to-get-1502 : 御朱印をお願いします (visitor side only).
- https://www.pref.akita.lg.jp/uploads/public/archive_0000031305_00/04_指差しツール（旅館）.pdf : ryokan desk phrases (no change came directly from it).
- design/natural-service/PHRASES.md : restaurant, shop and station patterns.

Not confirmed on any page I read (written from general knowledge of service Japanese): rentals (ごへんきゃく), boat and ride wording, ticket desks, dance hall notices, おおさめ ください, ice cream and fried-food counters.

## Doubtful / left alone

- "ようこそ、おまいりです" (monk, recorded voice): 「ようこそ お参りくださいました」 is the usual form. Not changed.
- "おきゃくさん、のって いきませんか！" (rickshaw, recorded voice): natural enough. Not changed.
- おおさめ ください and はいかんりょう are above N5-N4; the English line carries the meaning.
- "おつり" kept in the other shops; it is as common as おかえし.
- scripts/voices/spelling.ts still lists some replaced lines (for example コーンと カップ、どちらに しますか。, ごちゅうもんは？). If room lines are voiced from that list, the new lines need spellings and new audio.

## Second pass: checked against pages actually read (2026-12-25)

No YouTube transcripts were read (none could be fetched with these tools).

Keys for the sources:
- [MIE] https://www.pref.mie.lg.jp/common/content/001173183.pdf (easy-Japanese swaps: ご遠慮ください to しないでください, お召し上がりください to 食べてください, いかがですか to どうですか)
- [UTS] https://www.city.utsunomiya.lg.jp/_res/projects/default_project/_page_/001/007/505/202403-2.pdf (plain ます forms at counters)
- [MLIT13] https://www.mlit.go.jp/kankocho/content/810002413.pdf (靴をお脱ぎください, お写真はお控えください)
- [LJ] https://livejapan.com/ja/in-tokyo/in-pref-tokyo/in-tokyo_suburbs/article-a0002995 (ご自宅用ですか, ラッピングされますか, 〜円になります/です)
- [TOKYO] https://www.sangyo-rodo.metro.tokyo.lg.jp/tourism/d911a1c1d04d1ab682c5a37ae5206572.pdf (ラッピングしますか, ◯◯円です, お待ちください)
- [TW] https://townwork.net/magazine/?p=40777 (どちらになさいますか, お預かりします)
- [JF] https://www.jpf.go.jp/j/urawa/j_rsorcs/textbook/rensyuu_pdf/rensyuu03_4.pdf (ぜんぶで610円です, おまちください)
- [ERIN] https://www.erin.jpf.go.jp/materials/basic/download/erin_lesson04_basic_script.pdf (189円になります)

| Lines | Now | Source |
|---|---|---|
| はいかんりょうは おとな おひとり… | おとな ひとり ごひゃくえんです | [TOKYO] ◯◯円です |
| ごひゃくえん おおさめ ください | ごひゃくえんです | [TOKYO] |
| プレゼントようですか | プレゼントですか | close to [LJ], [TOKYO]; exact wording not confirmed |
| くつを おぬぎ ください | くつを ぬいで ください | plain form of [MLIT13] |
| しゃしんの さつえいは ごえんりょ ください / でんげんは おきり ください | しゃしんは とらないで ください / けいたいでんわは きって ください | [MIE] swap pattern |
| ごらん ください (castle, boat, kimono mirror, tokonoma, glass floor) | みて ください | not confirmed |
| おおり ください | おりて ください | not confirmed |
| おめしあがり くださいね | たべて くださいね | [MIE] |
| ごへんきゃく (kimono, sled, ski) | かえしますか / かえして ください | not confirmed; plain form as in [UTS] |
| なさいますか (stalls, rentals, sweet shop, box shop, ferry) | しますか / おいくつですか | not confirmed for the exact lines |
| しょっけんを おあずかりします / おあずかりします (stamp book) | しょっけん、いただきます / はい | not confirmed |
| なんじの びん | なんじの ふね | not confirmed |

Kept: なさいますか at the kimono shop, temple charms and theatre seats ([TW]); さつえいは ごえんりょ ください when the player takes a photo (common notice, not confirmed here).
ごへんきゃく, おおさめ, はいかんりょう no longer appear in these areas, so the notes above about them are out of date.
