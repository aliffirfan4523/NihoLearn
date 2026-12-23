"""How every line on the street is acted, in the words Irodori-TTS was trained with (docs/tag_examples.md of the program).

mood() goes by the line itself. A line that needs something else is in ACTED. PEOPLE's own mood is for plain lines.
"""
import re

QUIET = {"florist", "painter", "host-book", "host-coffee", "host-pottery", "host-moon", "host-school", "host-bank", "host-hotel", "monk", "dancer", "ogawa", "itou", "miko", "okami", "teacher", "host-clock"}
ROUGH = {"tetsu", "kuroda", "fisher", "samurai", "host-castle"}

# Sounds go before the words. The rest is how the words are said.
ACTED = {
    "はあ、疲れた。": "[long breathy sigh][weary, breathy]",
    "明日も仕事だよ。": "[weary, exasperated]",
    "やばい、今日テストだ！": "[sharp gasp][frantic, breathless]",
    "あっ、しまった！焦げた！": "[sharp gasp][panicked, animated]",
    "だめだめ！お腹壊すよ！": "[startled, scolding]",
    "お客さんには内緒だよ。": "<whisper>[playful, teasing]",
    "しっ！ここは静かに。": "<whisper>[urgent, hushed]",
    "眠い…昨日、三時に寝た…": "[long breathy yawn][sleepy, breathy]",
    "ゲーム…": "[shy, hesitant]",
    "えっ…ひ、秘密！": "[flustered, stammering]",
    "でしょ？一つ、持って行って。": "[cheerful, smiling tone]",
    "うん、毎日「ワンワン！」って。": "[weary, amused]",
    "あの家の犬、怖いんだ…": "[nervous, hushed]",
    "えっ…富士山です…": "[startled, disappointed]",
    "屋根の上から「ニャー」って…": "[hushed, tense]",
    "昨日の夜、変な音がしたね。": "[hushed, curious]",
    "こら！また鳥が柿を食べてる！": "[furious, shouting]",
    "タマの十倍！": "[amazed, animated]",
    "ふう、さっぱりした！": "[long breathy exhale][relaxed, satisfied]",
    "天才！天才！": "[amazed, excited]",
    "お腹すいた！": "[playful, high-pitched]",
    "お腹すいた。": "[whining, drawn-out]",
    "この本、最後のページがない！": "[sharp gasp][startled, flustered]",
    "はあ、はあ…おはようございます！": "[panting][breathless, cheerful]",
    "あっ！抜けていました！": "[sharp gasp][embarrassed, amused]",
    "やっと金曜日だ！": "[relieved, excited]",
    "すみません、喉が痛くて…": "[weak, raspy]",
    "昨日、歌いすぎました。": "[weak, raspy]",
    "困ったなあ…道が分からない。": "[soft breathy sigh][worried, flustered]",
    "ああっ！ケーキが落ちた！": "[sharp gasp][panicked, shouting]",
    "五時間もかかったのに…": "[tearful, trembling]",
    "ありがとう…タマは優しいね。": "[tearful, warm]",
    "うちのソースは秘密だよ。": "[hushed, teasing]",
    "誰にも言っちゃだめだよ。": "<whisper>[playful, teasing]",
    "すごく強い。一度も勝ってない…": "[nervous, discouraged]",
    "あっ、充電がない！": "[sharp gasp][flustered, startled]",
    "ねえ、今、有名な人が泊まってるの。": "<whisper>[excited, hushed]",
    "あ、後ろ！後ろにいる！": "[startled, hushed]",
    "三、二、一…": "[excited, building anticipation]",
    "実は、ケーキが大好きでね。": "[soft breathy chuckle][shy, amused]",
    "昨日、三つも食べてしまった。": "[embarrassed, amused]",
    "目を閉じて、ゆっくり息をします。": "[calm, soothing]",
    "どうしよう、緊張する…": "[shaky inhale][nervous, trembling]",
    "一、二、三！": "[cheerful, rhythmic]",
    "拙者は侍でござる。": "[solemn, dramatic]",
    "もちろん…いや、実は映画の仕事です。": "[flustered, amused]",
    "うむ、拙者に任せよ！": "[solemn, commanding]",
    "今日の撮影、三回も転んだ…": "[breathy sigh][weary, discouraged]",
    "着いた！やっほー！": "[excited, shouting]",
    "あっ、流れ星！": "[soft gasp][excited, breathy]",
    "えっ？あっ、本当ですね！": "[startled, delighted]",
    "それはだめ！止まります！": "[panicked, shouting]",
    "退屈じゃ…何か面白いことはないか。": "[long breathy sigh][bored, drawn-out]",
    "今日、部長に怒られたよ…": "[breathy sigh][weary, discouraged]",
    "あっ、もう八時です！": "[sharp gasp][panicked, animated]",
    "ねえ、秘密、守れる？": "<whisper>[shy, excited]",
    "好きな人に手紙を書いたの。": "[shy, breathy]",
    "む、無理！心の準備が！": "[flustered, stammering]",
    "数学はだめだった…": "[breathy sigh][discouraged, weary]",
    "タマ、見て！虫！": "[excited, breathless]",
    "わあ、猫だ！名前は？": "[soft gasp][surprised, excited]",
    "もういいかい？": "[playful, drawn-out]",
    "宿題、やりたくない…": "[whining, drawn-out]",
    "それは早すぎますよ。": "[surprised, amused]",
    "じゃ、電気消すね…": "<whisper>[ominous, teasing]",
    "あはは、冗談だよ！": "[laughing][amused, cheerful]",
    "はあ、足が痛い…": "[breathy sigh][weary, breathy]",
    "また服を買っちゃった…": "[embarrassed, regretful]",
    "いらっしゃい！何名様ですか。": "[loud, hearty]",
    "はい、硬麺一丁！": "[loud, energetic]",
    "毎度！": "[loud, cheerful]",
    "やっぱりタマだったのか！": "[laughing][amused, surprised]",
    "ちょっと照れるな。": "[shy, amused]",
    "おい、何見てんだ？": "[low, menacing]",
    "親分に用か？": "[low, suspicious]",
    "実は俺、猫が好きなんだ。": "[shy, hushed]",
    "内緒だぞ！": "[flustered, threatening]",
    "馬鹿、夢見るな。": "[exasperated, scolding]",
    "何で分かった！？親分のおやつだ。": "[startled, flustered]",
    "そ、そうか…もう一つ食え。": "[flustered, shy]",
    "猫のつもりだ…笑うな！": "[embarrassed, indignant]",
    "おい。見ない顔だな。": "[low, menacing]",
    "ここで何をしている？": "[low, menacing]",
    "その花に触るな。": "[low, menacing]",
    "娘が電話をくれない…": "[breathy sigh][lonely, low]",
    "俺から？…緊張するな。": "[flustered, shy]",
    "ここは俺の道だ！": "[furious, shouting]",
    "このラーメンは俺のだ！": "[furious, shouting]",
    "お前、足を踏んだな！": "[furious, shouting]",
    "声がでかいぞ！": "[furious, shouting]",
    "早く謝れ！": "[furious, shouting]",
    "猫に何ができる！": "[mocking, shouting]",
    "ふん、出直して来い。": "[dismissive, low]",
    "ママが来た！バイバイ！": "[excited, joyful]",
    "押して！": "[playful, excited]",
    "大吉です！": "[delighted, cheerful]",
    "ガラスを叩かないでください。": "[gentle, concerned]",
    "魚、食べちゃだめだよ！": "[startled, amused]",
}


def mood(who: str, say: str, own: str) -> tuple[str, str]:
    """What stands before the line, and after it."""
    tag = ACTED.get(say) or rule(who, say, own)
    return tag, "</whisper>" if tag.startswith("<whisper>") else ""


def rule(who: str, say: str, own: str) -> str:
    quiet, rough = who in QUIET, who in ROUGH
    if re.match(r"(はっはっは|ははは|あはは|はは)", say):
        return "[laughing][hearty, amused]" if rough or say.startswith("はっ") else "[laughing][amused, cheerful]"
    if re.match(r"(ほほほ|ふふふ?)", say):
        return "[soft breathy giggle][amused, warm]"
    if "大好き" in say:
        return "[surprised, touched]" if quiet or rough else "[soft gasp][delighted, excited]"
    if re.match(r"(えっ|あっ|おっ|まあ、)", say):
        return "[startled, curious]" if say.endswith("？") else "[surprised, animated]"
    if re.match(r"(やった|よかった|できた|できました|嬉しい|すごい|見て！|見つけた|当たり|正解)", say):
        return "[happy, gentle]" if quiet else "[delighted, excited]"
    if say.startswith("ありがと"):
        return "[warm, grateful]"
    if re.match(r"(残念|大丈夫)", say):
        return "[gentle, reassuring]"
    if say.endswith("…"):
        return "[weary, hesitant]"
    if say.endswith("！"):
        return "[gruff, animated]" if rough else "[happy, gentle]" if quiet else "[cheerful, animated]"
    if re.search(r"(？|か。)$", say):
        return "[low, curious]" if rough else "[gentle, curious]" if quiet or say.endswith("か。") else "[casual, curious]"
    return f"[{own}]"
