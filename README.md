# NihoLearn

NihoLearn teaches you to write and read Japanese: hiragana and katakana first, then the words, kanji and grammar of the JLPT levels. Every line you draw is checked, and what you can write from memory builds a pixel town around you.

**Try it at [niholearn.chiai.my](https://niholearn.chiai.my).** You can trace a letter on the front page without an account.

![The front page, with a letter to trace beside the pixel street](docs/screenshots/landing-desktop.jpg)

| Today | A new letter | The path | Stories |
|---|---|---|---|
| ![Today's lesson](docs/screenshots/today.jpg) | ![A new letter with its stroke order](docs/screenshots/lesson.jpg) | ![The 24-stage path](docs/screenshots/path.jpg) | ![Tap-to-read stories](docs/screenshots/stories.jpg) |

![Walking the street with Tama, on a phone held sideways](docs/screenshots/street-wide.jpg)

## What you can do

**Write**

- Trace a letter, then write it from memory. Order, direction and shape are checked stroke by stroke, and the app says what was wrong.
- Choose to write strokes in any order in Settings, if correct order is not your goal yet.

**Learn**

- A short daily lesson: reviews first, then a few new letters or words. What you miss comes back sooner.
- A 24-stage path in three parts: read and write, first conversations, and talking like a friend.
- Six ways to learn a letter: write, read, listen, say it, tell it apart from look-alikes, and build a word.
- Already know some? Take a short test and skip it.
- Look up 7,972 words and 2,136 kanji from N5 to N1, N5 grammar, and 42 things people say when they talk, such as ～ちゃった and ～なきゃ.

**Read, listen and watch**

- 45 stories from N5 to N1. Tap a word for its reading and meaning, and save it for review.
- 121 Japanese videos on YouTube with subtitle words you can tap.

**Play**

- Walk the street with your cat Tama. Each row of kana you can write from memory opens a shop, with its sign in your own handwriting.
- Take the train to a town and the seaside. Do small jobs, earn yen, make friends, furnish Tama's house, go fishing and follow story quests.
- Talk to people who answer in recorded voices. Answer by tapping or, in browsers that support it, by speaking.
- Games such as shiritori, missing stroke, falling words, pairs and the shop till.

**Keep it going**

- See your mistakes in one place and practise only those.
- Add friends with a code, or share a public profile. It is off until you turn it on.
- Install it on a phone like an app, open today's pages offline and get a daily reminder.

New changes are listed on [What's new](https://niholearn.chiai.my/whats-new).

## Honest about what is not checked

- No fluent speaker has checked the stories, the everyday Japanese sentences, the word levels or the recorded voices yet. The app says so where it matters.
- The JLPT publishes no official word or kanji lists, so levels are other people's estimates.
- The stroke checker was tuned on simulated handwriting. [`tests/handwriting/`](tests/handwriting/README.md) holds a page for measuring real people.

## Built with

| Part | Tool |
|---|---|
| App | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Database | Postgres on Supabase, through Prisma |
| Sign-in | Supabase Auth, with email or Google |
| Hosting | Vercel |
| Tests | Vitest and Playwright, at phone and desktop sizes |

## Documentation

- [How it works](docs/architecture.md): the stroke checker, reviews, data safety and where the code lives.
- [Development](docs/development.md): run it on your machine, fill the database, test and release.

## Credits

Stroke data comes from [KanjiVG](https://kanjivg.tagaini.net) (CC BY-SA 3.0). Word, kanji, font and voice sources and their licences are on the app's [Sources page](https://niholearn.chiai.my/sources).
