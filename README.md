<p align="center">
  <a href="https://niholearn.chiai.my"><img src="docs/screenshots/banner.jpg" width="100%" alt="NihoLearn. Write Japanese. Build your street. A pixel street of shops with signs in kana."></a>
</p>

<p align="center">
  Learn to write and read Japanese, from your first kana to JLPT N1.<br>
  <a href="https://niholearn.chiai.my"><b>Try it at niholearn.chiai.my</b></a>. You can trace a letter without an account.
</p>

## Every stroke is checked

Write a stroke out of order or backwards and NihoLearn stops you there and says what was wrong.

<p align="center">
  <img src="docs/screenshots/stroke-check.gif" width="380" alt="Tracing あ: stroke 2 drawn first is refused as not that stroke yet, stroke 2 drawn upwards is refused as the wrong way, then the letter is finished correctly.">
</p>

Trace over the pale line first, then write the letter from memory on a blank square. If correct order is not your goal yet, Settings lets you write strokes in any order.

## What you write builds a town

Street opens a town seen from above (2.5D). A shop stays grey until you can write its row of kana from memory, then gets its colours. Walk there with your cat Tama, travel to other regions, do small jobs, make friends and follow a story. Much of the talk is recorded, and you can answer by tapping or speaking. The older side-on street, with shop signs in your own handwriting, is still there behind "Old street" in the town's Settings.

<p align="center">
  <img src="docs/screenshots/town.png" width="100%" alt="The town: a sushi shop in colour between shops that are still grey">
</p>

## A short lesson each day

Reviews come first, then a few new letters or words. A 32-stage path leads from your first five letters to chatting the way people really talk, and short stories let you tap any word you don't know.

<p align="center">
  <img src="docs/screenshots/today.png" width="165" alt="Today: five new letters, about three minutes">
  <img src="docs/screenshots/lesson.png" width="165" alt="A new letter, あ, drawn stroke by stroke with a way to remember it">
  <img src="docs/screenshots/path.png" width="165" alt="The path, starting at stage 1">
  <img src="docs/screenshots/stories.png" width="165" alt="Stories, filtered by JLPT level">
</p>

## Also inside

- **Six ways to learn a letter:** write, read, listen, say it, tell it apart from look-alikes, and build a word.
- **Lessons that mix it up:** tap the pairs, read real words made from new and old letters, then take a ten-word test or a 60-second speed test.
- **A Kanji section:** pick a JLPT level and learn five kanji at a time, from meeting them to writing them from memory, with matching and picking questions in between.
- **Look things up:** 7,972 words and 2,136 kanji from N5 to N1, N5 grammar, and 42 things people say when they talk, such as ～ちゃった and ～なきゃ.
- **Read and watch:** 52 stories from N5 to N1, seven of them with a song of their own, and 121 Japanese videos on YouTube with subtitle words you can tap.
- **Draw to look up:** draw a letter or kanji you can't read and pick it from eight close matches. Two small models, trained in [`ml/`](ml/kanji/README.md), read all 142 kana and 2,136 kanji on the learner's own device.
- **Practise:** shiritori, missing stroke, marking Tama's handwriting (letters, words and kanji), falling words, pairs, the shop till, and a page of your own mistakes, from letters to grammar and listening.
- **Share:** add friends with a code, or turn on a public profile.
- **Install it:** it works like an app on a phone, opens today's pages and a town you have visited without a connection, and can remind you daily.

Know some Japanese already? A short test skips what you pass. New changes are listed on [What's new](https://niholearn.chiai.my/whats-new).

## Under the hood

Next.js 16, React 19 and TypeScript, Tailwind CSS 4, Postgres on Supabase through Prisma, deployed on Vercel. Tested with Vitest, and with Playwright at phone and desktop sizes.

- **A stroke checker written for this app.** It compares each line with KanjiVG's reference strokes for shape, place, direction and order.
- **Spaced reviews.** What you remember waits longer each time, and what you miss comes back the next day.
- **Private by default.** Row level security is on for every table, and you can download or delete everything stored about you.

[How it works](docs/architecture.md) goes deeper. [Development](docs/development.md) shows how to run it yourself.

## Not checked yet

No fluent speaker has checked the stories, the everyday sentences, the word levels or the recorded voices. The JLPT publishes no official word lists, so levels are estimates. The stroke checker was tuned on simulated handwriting; [`tests/handwriting/`](tests/handwriting/README.md) holds a page for measuring real people.

## Credits

Stroke data comes from [KanjiVG](https://kanjivg.tagaini.net) (CC BY-SA 3.0). Word, kanji, font and voice sources and their licences are on the app's [Sources page](https://niholearn.chiai.my/sources).
