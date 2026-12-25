"""Records the story's spoken lines, with the same voice program as the street (see scripts/voices/act.py).

  npx tsx scripts/town25/story-lines.ts > /tmp/story.json
  python scripts/town25/story-voices.py /tmp/story.json

People keep the voice they have on the street or in the town. Recordings that exist are kept.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "voices"))
from act import GOOD, HERE, PUBLIC, TRIES, Ear, Program, cast, script, write  # noqa: E402
from moods import mood  # noqa: E402

# Kanji gives the program the right word and melody. What is not here is read as written.
SPELLING = {
    "たま、おねがいがあります。": "たま、お願いがあります。", "ともだちのはるにてがみをかきました。": "友達のはるに手紙を書きました。", "なまえをかいてください。": "名前を書いてください。",
    "じょうずですね！": "上手ですね！", "でも、じゅうしょがわかりません。えきできいてください。": "でも、住所が分かりません。駅で聞いてください。",
    "はるさん？よくでんしゃででかけていましたよ。": "はるさん？よく電車で出かけていましたよ。", "これはなんのことか、わかりますか。": "これは何のことか、分かりますか。", "えき": "駅。",
    "たなかさんにきいてください。": "田中さんに聞いてください。", "はるさんはふるいまちがすきでした。": "はるさんは古い町が好きでした。", "はしのむこうです。みち、わかりますか。": "橋の向こうです。道、分かりますか。", "はし": "橋。",
    "はるさんはこのまちでかんじをならいました。": "はるさんはこの町で漢字を習いました。", "やまとかわ。かいてみてください。": "山と川。書いてみてください。", "よくできました。さむらいもはるさんをしっています。": "よくできました。侍もはるさんを知っています。",
    "はるどのは木のしたでおちゃをのんでおった。": "はる殿は木の下でお茶を飲んでおった。", "こうえんのちゃやへいくがよい。": "公園の茶屋へ行くがよい。",
    "はるさんのしゃしんがあります。うらをみてください。": "はるさんの写真があります。裏を見てください。", "「うみのちかくへひっこします。」": "海の近くへ引っ越します。", "うみ": "海。",
    "しょうてんがいのゆうびんやさんにきいてください。": "商店街の郵便屋さんに聞いてください。", "はるさんのふるいてがみがあります。": "はるさんの古い手紙があります。", "きってにふねのえがあります。": "切手に船の絵があります。",
    "うみでつりをしているひとが、ふねにくわしいですよ。": "海で釣りをしている人が、船に詳しいですよ。", "そのふねはひがしへいきました。": "その船は東へ行きました。", "ひがし": "東。", "りょうがみちをしっています。": "りょうが道を知っています。",
    "ひがしのまちにはねこがたくさんいます。": "東の町には猫がたくさんいます。", "カタカナもれんしゅうしましょう。": "カタカナも練習しましょう。", "いいですね。ねこのおばあさんにあいにいってください。": "いいですね。猫のおばあさんに会いに行ってください。",
    "はるさんはねこになまえをつけるのがじょうずでした。": "はるさんは猫に名前をつけるのが上手でした。", "おんせんのおかみさんがしっていますよ。": "温泉の女将さんが知っていますよ。",
    "はるさんはゆきのくにへいきました。": "はるさんは雪の国へ行きました。", "さむいですから、水と火をおぼえてください。": "寒いですから、みずとひを覚えてください。", "火": "ひ。", "くうこうバスにのって、ひこうきでいってください。": "空港バスに乗って、飛行機で行ってください。",
    "はるさん？ふゆはいつもスキーをしていたよ。": "はるさん？冬はいつもスキーをしていたよ。", "スキーじょうのリンにきいてごらん。": "スキー場のリンに聞いてごらん。",
    "はるさんはみやこでおどりをならうといっていました。": "はるさんは都で踊りを習うと言っていました。", "おどり": "踊り。", "まいこのちよかさんをたずねてください。": "舞妓のちよかさんを訪ねてください。",
    "はるさんなら、うちのせんせいのおともだちどすえ。": "はるさんなら、うちの先生のお友達どすえ。", "「友」というじ、かけますか。": "ともという字、書けますか。", "じょうえんさんがいきさきをごぞんじどす。": "じょうえんさんが行き先をご存じどす。",
    "はるはいまはみなみのしまにおる。": "はるは今は南の島におる。", "つきとひとをかきなさい。こころがおちつく。": "月と人を書きなさい。心が落ち着く。", "さんごのしまへいきなさい。": "珊瑚の島へ行きなさい。",
    "はるおのことかね。とうだいではたらいているよ。": "はるおのことかね。灯台で働いているよ。", "とうだい": "灯台。", "くじらみさきへいきなさい。": "くじら岬へ行きなさい。",
    "…はるお。そうよばれるのはひさしぶりじゃ。": "…はるお。そう呼ばれるのは久しぶりじゃ。", "あのこはげんきか。そうか、よかった。": "あの子は元気か。そうか、よかった。", "へんじをおくりたい。「げんき」とかいてくれ。": "返事を送りたい。「元気」と書いてくれ。", "たのんだぞ、たま。": "頼んだぞ、たま。",
    "まあ！はるちゃんから！": "まあ！はるちゃんから！", "たま、ほんとうにありがとう。": "たま、本当にありがとう。", "こんどはいっしょにしまへいきましょうね。": "今度は一緒に島へ行きましょうね。",
    "ねこがすきです。": "猫が好きです。", "こうえんはいいですね。": "公園はいいですね。", "ラーメンはうまい。": "ラーメンはうまい。",
}
# Those with no voice yet.
NEW = {
    "story-tea": {"voice": "60代の茶屋の女主人。柔らかくて落ち着いた、品のある女性の声。ゆったり話す", "mood": "gentle, polite", "pitch": [170, 260]},
    "story-neko": {"voice": "70代の猫好きのおばあさん。高めでころころ笑うような、かわいらしい声", "mood": "warm, playful", "pitch": [190, 300]},
}


def main() -> None:
    lines = json.loads(Path(sys.argv[1]).read_text())
    street = json.loads((HERE / "people.json").read_text())
    people = {l["voice"]: NEW.get(l["voice"]) or street.get(l["voice"]) or {"mood": "friendly, natural"} for l in lines}
    todo = [l for l in lines if not (PUBLIC / "voices" / "town" / l["file"]).exists()]
    print(len(todo), "to record", flush=True)
    if not todo:
        return
    cast(people, {l["voice"] for l in todo})
    ear = Ear()
    program = Program("irodori-tts-v5", sorted({l["voice"] for l in todo}))
    doubtful = []
    for done, line in enumerate(todo):
        who, ja = line["voice"], line["ja"]
        say = SPELLING.get(ja, ja)
        before, after = mood(who, say, people[who]["mood"])
        best = (-1.0, "", None)
        for seed in range(1, TRIES + 1):
            sound = program.say(before + script(say) + after, who, seed=seed, steps=24)
            close, heard = ear.hears(sound, say, ja)
            if close > best[0]:
                best = (close, heard, sound)
            if close >= GOOD:
                break
        write(best[2], PUBLIC / "voices" / "town" / line["file"])
        if best[0] < GOOD:
            doubtful.append(f"{who}\t{ja}\t{best[1]}\t{best[0]:.2f}\t{line['file']}")
        print(done + 1, "of", len(todo), who, ja, f"{best[0]:.2f}", flush=True)
    program.process.kill()
    print("heard differently:", *doubtful or ["none"], sep="\n")


if __name__ == "__main__":
    main()
