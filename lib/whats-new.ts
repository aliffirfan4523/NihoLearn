// What learners see on /whats-new. To announce a change, add it to the top of the list
// in the same pull request that makes it: put it under today's date, or start a new date.
// List only what is live. Dates are Malaysia time.
// Mark a new feature with kind "new" (give it an href if there is a page to try it on),
// a repair with kind "fix". Anything else counts as an improvement.

export interface Release {
  /** YYYY-MM-DD */
  date: string;
  changes: Change[];
}

export interface Change {
  title: string;
  text: string;
  kind?: "new" | "fix";
  /** Where a signed-in learner can try it. */
  href?: string;
}

/** Newest first, both the dates and the changes inside one date. */
export const releases: Release[] = [
  {
    date: "2027-01-02",
    changes: [
      { title: "Draw to look up", text: "Seen a letter or kanji you can’t read? Draw it, pick it from eight close matches, and see what it means. Your drawing stays on your device. It is under Practice, Drills.", kind: "new", href: "/draw" },
      { title: "A new narrator for the song stories", text: "One voice reads each song story along with its music, and the line on screen follows it. Tap a line to hear the story from there, and one button shows or hides all the English.", kind: "new", href: "/stories/songs" },
      { title: "Less scrolling on long pages", text: "Stories shows three of each level with the rest one tap away, later parts of your path are folded, Settings is five short groups, and word lists have tighter rows." },
    ],
  },
  {
    date: "2026-12-31",
    changes: [
      { title: "Practice for kanji too", text: "Before you write a new kanji from memory, match it with its meaning, pick it from ones that look like it, and choose its reading. Reviewed kanji come round once more at the end." },
      { title: "More ways to practise in lessons", text: "Tap the pairs, read real words that mix your new letters with old ones, and for new words pick the meaning, listen and build them. A lesson of reviews ends with a few of these too.", kind: "new", href: "/lesson" },
      { title: "Word test and word speed test", text: "Put your letters to use: ten real words to read, understand and build, or as many words as you can type in 60 seconds. Both are at the end of a lesson and under Practice, Drills.", kind: "new", href: "/practice/word-test" },
      { title: "One player for a story and its song", text: "A new story page: one Play at the foot of the screen starts the reading and the song together, and a tap on a line takes both there." },
      { title: "Romaji or meaning under every word", text: "Stories show how each word is read, or what it means, right under it. Turn it off above the story." },
      { title: "Songs keep playing in the background", text: "A story’s song now carries on when you minimise your browser or change tab, and you can pause it from your lock screen." },
      { title: "Volume for the voice and the song", text: "The speaker button, by Play all and on each part of a song story, turns the reading or the song up and down.", kind: "new", href: "/stories/songs" },
      { title: "Stories read on by themselves", text: "A line’s play button now carries on from that line, with a breath between sentences, until you tap it again." },
      { title: "A new voice for the stories", text: "Stories are now read by a soft young woman’s voice, whichever voice you picked for letters and words. While lines are read, a story’s song stays far back, and it comes up again after 20 quiet seconds." },
    ],
  },
  {
    date: "2026-12-30",
    changes: [
      { title: "The old street on upright phones", text: "The buttons in the top corner no longer get in the way of your job or story, so “Show the words” can be tapped again.", kind: "fix" },
      { title: "Stories with a song", text: "Seven longer stories, from N5 to N3, each with a song of its own that plays while you read. Every part has a key that plays the song from there. Find them on your path under Learn, or under Stories.", kind: "new", href: "/stories/songs" },
      { title: "Back to the new town in one tap", text: "If you are on the older side-on street, a New town button now sits under your yen. “Old street” has moved into the town’s Settings, so it is not tapped by accident.", kind: "fix" },
    ],
  },
  {
    date: "2026-12-29",
    changes: [
      { title: "Stories open faster on phones", text: "Covers further down the list are drawn as you reach them, so less is fetched when the page opens." },
      { title: "Watch each game being played", text: "Before you start a game, a finger plays it for you, step by step. Back and Stop are now buttons that are easier to see and tap." },
      { title: "A livelier front page", text: "Before you sign up, write あいうえお and watch your first house get its colours. Below it, see what is inside and meet the eight cats.", kind: "new" },
      { title: "Clearer letters and short words", text: "Single letters and short words are recorded again, so they no longer click past and な no longer sounds like ば.", kind: "fix" },
      { title: "A new Practice page", text: "Each game shows a small picture of how you play it, and the drills are short lists that are quicker to scan." },
      { title: "Kanji has its own section", text: "Under Learn, tap Kanji. Choose a JLPT level and learn five kanji at a time: meet, trace, then write from memory.", kind: "new", href: "/kanji" },
      { title: "Teach Tama writes words and kanji", text: "As you learn them, Tama also writes your words and kanji, not only single kana, for you to mark." },
      { title: "A clearer What’s new page", text: "Each day is a calendar page with new features first, and buttons to try them." },
      { title: "Story scores that fail to save", text: "If your connection drops as you check a story’s answers, the story now says so and offers to save again.", kind: "fix" },
      { title: "Teach Tama to write", text: "A new game under Practice. Tama writes a letter, you spot the wrong order or direction, then show Tama the right way.", kind: "new", href: "/practice/teach-tama" },
    ],
  },
  {
    date: "2026-12-27",
    changes: [
      { title: "A new town", text: "Street now opens a town seen from above, with rooms to walk into, a story and trains to new places. Your money and furniture come with you. To go back, press Old street in the town’s Settings; to return, press New town on that street.", kind: "new", href: "/street" },
      { title: "Lesson button on small phones", text: "On short screens the menu no longer covers “Start today’s lesson”.", kind: "fix" },
      { title: "Kanji reviews show one reading of each kind", text: "Past N5, a kanji review card now gives one kun reading and one on reading, where the kanji has both." },
      { title: "Calendar stops at your first month", text: "On Progress, “Earlier” no longer goes back into months before you started studying.", kind: "fix" },
      { title: "Kun and on readings shown apart", text: "A kanji’s page now says which readings are Japanese (kun) and which came from Chinese (on)." },
      { title: "Kanji readings corrected", text: "Most kanji pages showed wrong on and kun readings. Those are now fixed, along with some wrong word readings and meanings.", kind: "fix" },
      { title: "Spoken “can” counts", text: "Typing 食べれる or 来れる in Verb forms is now marked right, as well as 食べられる and 来られる.", kind: "fix" },
      { title: "Find a kanji by its sound", text: "The kanji search now takes a reading in Latin letters or either kana, such as mizu or すい." },
      { title: "Everyday kanji readings first", text: "In the daily lesson, N5 kanji cards now lead with the reading you meet most, such as ヒャク for 百 and たべる for 食." },
      { title: "Fairer quiz answers", text: "Typing a word now takes only words that really mean what was asked, and quizzes no longer offer a second right answer as wrong.", kind: "fix" },
      { title: "Longer lessons if you chose more new things a day", text: "With 10 or 15 a day, a lesson now holds up to 40 or 60 reviews, so a backlog no longer holds your new ones up most days. With 5 a day, and on your first day back after a break, it stays at 20." },
      { title: "N5 kanji show the right readings in your lesson", text: "Some cards showed a wrong or Chinese-sounding reading, such as チー under 七. They now come from the KANJIDIC dictionary. The kanji pages still need their own fix.", kind: "fix" },
      { title: "Six old practice pages removed", text: "Daily challenge, furigana drill, grammar patterns, kanji in context, polite speech converter and word association were left over from the old design and no button led to them. Your saved progress is not touched." },
      { title: "Tama stops where you tap on a slow phone", text: "On a phone that was struggling to keep up, Tama could shuffle back and forth around the spot instead of stopping.", kind: "fix" },
      { title: "A new kanji fits on tall phones", text: "The drawing of a new kanji in your lesson was wider than some phones, so the page shrank or slid sideways.", kind: "fix" },
      { title: "Word search is less noisy", text: "Searching in English now matches the start of a word, so “eat” no longer brings up weather and theater." },
      { title: "A mis-tapped Forgot can be taken back", text: "In a lesson, Forgot now waits for Next, so you can still say you did know the word.", kind: "fix" },
      { title: "Type verb forms yourself", text: "Verb forms can be typed as well as picked, in kana or English letters.", kind: "new", href: "/practice/conjugation" },
      { title: "Tell look-alike kanji apart", text: "Kanji pages show the ones that are easy to mix up, such as 右 and 石, and the kanji quiz has a Look-alikes round.", kind: "new", href: "/practice/kanji-quiz" },
      { title: "Type words from memory", text: "Word practice has a third way, Type it: read the English and type the Japanese. After a slip of the finger, here and in dictation, you can say I mistyped.", kind: "new", href: "/practice/vocabulary" },
      { title: "Town questions no longer give the answer away", text: "The meaning of a word is no longer printed under a question about it, in the story or in the houses.", kind: "fix" },
      { title: "Practice is quicker to get around", text: "Buttons at the top of Drills jump to Talk, Words, Write, Letters or Listen, and Look up a word is there too." },
      { title: "Writing from memory is fairer at the start", text: "A first line written a little high or low is no longer called the wrong stroke, as could happen with ま, ヲ and ミ.", kind: "fix" },
      { title: "The town opens a little sooner", text: "On a slow connection it now downloads less before you can walk." },
      { title: "More drills at your level", text: "Past N5, Fill in the word, Particles and Sentence order now open with sentences at your level." },
      { title: "No more stuck buttons on a weak signal", text: "When the server does not answer, the app now gives up after a while, says so and lets you try again.", kind: "fix" },
      { title: "Gentler after a break", text: "Come back to a pile of reviews and Today says what is enough for one day. Reminders no longer count the whole pile." },
      { title: "A word of the day at your level", text: "Past N5, the daily word now comes from the stories at your level, with the sentence it appears in." },
      { title: "Easier with a keyboard or screen reader", text: "The town takes the arrow keys at once and says what is in reach. Drills and the reader keep your place from one question or word to the next." },
      { title: "Tested out? The app now starts where you are", text: "Progress counts what your skip test passed over, drills open at your next level, and kana can be practised from memory." },
      { title: "Something to do after your lesson", text: "When nothing is due, Today now offers one practice: your mistakes first, then one that suits the letters you know." },
      { title: "A new front page and link picture", text: "Visitors and shared links now show the new town." },
      { title: "Practice without a connection", text: "If the connection drops during a round, your result stays on screen and your answers are saved when you are back online." },
      { title: "The town opens without a connection", text: "Once you have been to the town, it now opens offline even if you reached it by tapping the Street tab." },
      { title: "My mistakes covers grammar and listening", text: "Grammar gaps and sentences you miss in listening or dictation now show up under My mistakes, to practise again." },
      { title: "Better word meanings in town", text: "Fixed several wrong meanings under Japanese words, such as the coin, the room at the inn and the castle, and one line that named the wrong instrument.", kind: "fix" },
      { title: "The town opens sooner", text: "A phone now builds the town about a third faster, with the same map." },
      { title: "Lighter street page", text: "Coming back to the town now downloads less than half as much for the page around it, and the bag's small print is easier to read." },
      { title: "Clearer arrival notes", text: "In the town, a note such as You have arrived no longer covers the name of the area.", kind: "fix" },
      { title: "Lessons and stories indoors", text: "Inside a lesson house in the town, one button starts its lesson, or opens its story once you have written all its letters." },
      { title: "Your letters colour the town", text: "A house on the three lesson streets stays grey until you can write all its letters from memory, then gets its colours.", kind: "new", href: "/street" },
      { title: "One music switch", text: "Turning music or romaji off in Settings now holds in the town too, and the other way round." },
      { title: "More dictation", text: "Ten sentences a round, new each time, from N5 to N1. You can now answer in English letters if you have no Japanese keyboard.", kind: "new", href: "/practice/dictation" },
      { title: "Quiz on N5 grammar", text: "The N5 grammar page has Quiz me on these: ten gaps to fill from its own sentences.", kind: "new", href: "/n5/grammar" },
      { title: "Listen to whole sentences", text: "The listening quiz now has sentences from the stories, N5 to N1, with a slower replay.", kind: "new", href: "/practice/listening" },
      { title: "Your whole friend code", text: "On narrow phones the Copy code button no longer covers part of your code.", kind: "fix" },
      { title: "Stuck on a dictation?", text: "Show me gives you the sentence, so one you can't make out no longer stops the round." },
      { title: "Search by sound", text: "Word search also takes Latin letters: taberu finds 食べる." },
      { title: "Look before you are quizzed", text: "Numbers and time has a fold, How they are said, with a table for each kind." },
      { title: "More counting words", text: "Numbers and time now also counts small things (個), cups (杯), books (冊), ages (歳) and times (回)." },
      { title: "From your text to your list", text: "In Read your own text, the box for a word can now put it on one of your word lists." },
      { title: "Better word search", text: "Searching a word list or a level now shows the word that means what you typed first: eat finds 食べる before theater." },
      { title: "Your score in view", text: "When a quiz ends on a phone, the page now moves to your score." },
      { title: "Read your own text", text: "Paste Japanese under Practice, then tap any word for its reading and meaning, and add it to your reviews. A computer works these out, so some can be wrong.", kind: "new", href: "/read" },
      { title: "Numbers and time", text: "A new drill under Practice: hear or say prices, clock times, dates and how to count people, pens, paper and cats.", kind: "new", href: "/practice/numbers" },
      { title: "Rename a word list", text: "Open one of your lists and choose Rename at the bottom." },
      { title: "Try the missed ones again", text: "At the end of a quiz you can ask just the questions you missed one more time, straight away." },
      { title: "Practise your lists both ways", text: "A word list can now be practised from English to Japanese as well as from Japanese to English." },
      { title: "Typing di and du", text: "Where you type how a letter sounds, di is now accepted for ぢ and du for づ, the keys that type them.", kind: "fix" },
      { title: "Which ji, which zu", text: "When you are asked to write ji or zu, the question now says which letter it means, such as the one made from し or from ち." },
      { title: "Add words to a list from the word pages", text: "On a level's word page, pick one of your lists under Add words to, then tap Add beside each word.", kind: "new" },
      { title: "Your own word lists", text: "Practice now has word lists you make yourself: search for words, add them, practise the list or download it for Anki.", kind: "new", href: "/words" },
      { title: "Play all on phones keeps the line in sight", text: "While a story reads itself, the line being read now stays above the bottom bar.", kind: "fix" },
      { title: "Listen to a whole story", text: "Play all reads a story from the first line to the last, with the English kept shut. Progress also links straight to today's reviews.", kind: "new", href: "/stories" },
      { title: "Answer with the number keys", text: "On a computer, press 1 to 4 to answer a quiz question, then Enter to go on." },
      { title: "Word search across levels", text: "When you search a JLPT word list, it now says which other levels have the word too." },
      { title: "See the reviews coming up", text: "Progress now shows how many reviews fall due on each of the next seven days.", kind: "new", href: "/progress" },
      { title: "Take your words to Anki", text: "Download the words and kanji in your reviews from Settings, under Your data.", kind: "new", href: "/settings/data" },
      { title: "Six ways, easier to reach on phones", text: "The rows now sit on one line, so the ways to learn show without scrolling past them." },
      { title: "Clearer word building", text: "Build a word no longer offers a spare letter that sounds the same as one in the word, such as を beside お." },
      { title: "Eight new stages: talk like people really do", text: "Stages 25 to 32 of your path teach short replies, fillers, shop phrases, friends' words and gentle ways to ask or say no, with new conversations and Quick reply messages. A fluent speaker has not checked them yet.", kind: "new", href: "/path" },
    ],
  },
  {
    date: "2026-12-26",
    changes: [
      { title: "Six ways to learn a letter", text: "New letters are now read, heard, said aloud, told apart from look-alikes and built into words, not only traced. Open Six ways to learn on the Kana pages to pick one yourself.", kind: "new", href: "/kana/ways" },
      { title: "Write strokes in your own order", text: "In Settings, set Stroke order to Any order to write a letter's strokes in any order and either direction. Each stroke still needs the right shape and place.", kind: "new", href: "/settings" },
      { title: "Catching up on reviews", text: "When more than 20 reviews are waiting, Today now says how many are left after the first 20, and the end of a lesson offers to carry on with them." },
      { title: "Buttons that stay put", text: "On the street, the buttons at the top right no longer shift while the page loads, so a tap lands on the one you meant.", kind: "fix" },
    ],
  },
  {
    date: "2026-12-25",
    changes: [
      { title: "A closer check of your writing", text: "Each line now has to reach the end of its stroke, so ぬ needs its last loop, and lines that stop halfway are refused. On a blank square, the two dots on a letter such as ぐ can be written in either order." },
      { title: "See which stories you've finished", text: "Stories you have answered the questions for are marked with your best score, and the next one is offered at the end. A stricter stroke check also catches a line that is missing its first part.", kind: "new", href: "/stories" },
      { title: "Clearer filters", text: "JLPT levels are now stops on a train line, Read and Watch have pictures, and other choices sit together in one box." },
      { title: "Watch with words you can tap", text: "121 Japanese videos from N5 to N1, played inside NihoLearn. Tap a word in the subtitles to see what it means. Find them in Stories, under Watch. Some levels are our guess, and the word meanings have not been checked.", kind: "new", href: "/stories/watch" },
    ],
  },
  {
    date: "2026-12-24",
    changes: [
      { title: "A suggestion box", text: "Tell us an idea or a mistake without an account. It is in Settings and at the foot of the front page, and what you send is public.", kind: "new", href: "/suggest" },
      { title: "Cats sit on the roofs", text: "On some houses the cat seemed to float above the roof. Now it stands right on it.", kind: "fix" },
      { title: "Stories for N2 and N1", text: "12 new tap-to-read stories, from newspaper-style columns to a very polite shop notice. Not yet checked by a fluent speaker.", kind: "new", href: "/stories" },
      { title: "Lessons past N5", text: "The daily lesson now carries on with N4, N3, N2 and N1 words and kanji. The JLPT publishes no official lists, and a fluent speaker has not checked these yet.", kind: "new" },
      { title: "Speech boxes stay with the speaker", text: "Near the right side of a shop or house, the box over someone no longer drifts away from them to make room for the map and buttons.", kind: "fix" },
      { title: "Skip what you know", text: "Know kana or a JLPT level already? Take a short test in Settings, under Your level, and your lessons skip what you pass. Anything you miss goes into your reviews.", kind: "new", href: "/settings" },
      { title: "Real meows", text: "The eight cats now meow with recordings of real cats. Say hello to one, or press its picture to hear it again." },
      { title: "Eight more cats", text: "Eight cats now wait on the streets, in the town and by the sea. Say hello to one and you can walk as it. Your bag lists them all.", kind: "new", href: "/street" },
      { title: "A theme song", text: "Music now plays quietly on the street and in the town, and turns down while someone speaks. The note button turns it off.", kind: "new" },
      { title: "A clearer Google sign-in", text: "Google now names our own address when you continue with Google. Your account and progress are the same.", kind: "fix" },
      { title: "Day, night and weather", text: "The street and town follow your clock, with sun, clouds, rain and winter snow. People outside have something to say about it.", kind: "new", href: "/street" },
      { title: "Story quests", text: "Eight stories in the town and by the sea. Each person tells you in Japanese where to go next. Press Quests on the street.", kind: "new", href: "/street" },
    ],
  },
  {
    date: "2026-12-23",
    changes: [
      { title: "One way back to the street", text: "Leave the street to learn or practise, then press Back to the street to return to the very spot you left." },
      { title: "Longer streets", text: "18 new houses for the voiced kana and 29 more kanji, and more to see at the far ends of the town and the seaside." },
      { title: "Listening mode", text: "Hear what people on the street say before you read it. Turn it on with the ear button in a talk or in Settings.", kind: "new", href: "/settings" },
      { title: "My mistakes", text: "See what you have missed in one place and practise only those. Find it in Practice and on Progress.", kind: "new", href: "/practice/mistakes" },
      { title: "Start at your own pace", text: "New learners choose why they are learning, a steady, medium or hardcore order and how much to do a day. The pace can be changed in Settings.", kind: "new" },
      { title: "Events all year", text: "14 events on the streets and in the town on their real dates, each with a talk, words and a stamp to collect.", kind: "new", href: "/street" },
      { title: "Say your reply out loud", text: "In a talk, press Speak and answer with your voice. It works in browsers that can recognise Japanese speech.", kind: "new" },
      { title: "Install NihoLearn like an app", text: "Put it on your home screen, open today's pages without a connection and turn on a daily reminder. Both are in Settings.", kind: "new", href: "/settings" },
      { title: "Friends and public profiles", text: "Add friends with a code, visit their profile and Tama's house, or share a public link. The link is off until you turn it on.", kind: "new", href: "/friends" },
      { title: "16 more stories, the first at N3", text: "There are now 33 tap-to-read stories.", kind: "new", href: "/stories" },
      { title: "Fishing at the seaside", text: "Catch a fish by hearing or writing its word.", kind: "new", href: "/street" },
      { title: "A longer town and a seaside stop", text: "14 new people to meet and 155 more conversations, with topics to choose from.", kind: "new", href: "/street" },
      { title: "A voice for everyone", text: "People on the street speak with voices of their own, and you can choose the voice for letters and words." },
      { title: "Faster moving around", text: "The pages you are likely to open next now load before you tap." },
      { title: "Easier Learn pages", text: "Finished stages and grammar points fold away, and a Continue button takes you back to where you were." },
      { title: "Profile page", text: "Pick a name and picture, and see your days in a row, a year of study and your badges.", kind: "new", href: "/profile" },
      { title: "JLPT level filter for stories", text: "Show only the stories at your level." },
      { title: "Fixes across the app", text: "Faster first load, mistakes in some Japanese corrected, clearer error messages and better support for screen readers and keyboards.", kind: "fix" },
      { title: "Katakana street and kanji town", text: "New train stops with houses that open as you learn their characters, Tama's own house to furnish and letters hidden on the streets.", kind: "new", href: "/street" },
      { title: "A Japanese town", text: "Small jobs and games on the street, shops to visit by train, yen to spend and friends to make.", kind: "new", href: "/street" },
      { title: "A street you can walk", text: "Walk Tama along the street and into the houses, also on a phone held sideways.", kind: "new", href: "/street" },
    ],
  },
  {
    date: "2026-12-22",
    changes: [
      { title: "Phone screens fit", text: "Questions, games and lessons fit on a phone without scrolling.", kind: "fix" },
      { title: "A pixel town with a 24-stage path", text: "A new look all over, a path from your first five letters to telling a story, and new games.", kind: "new", href: "/path" },
      { title: "Practice is back, with everyday Japanese", text: "Quizzes for words, kanji, kana and grammar, and the way people really talk.", kind: "new", href: "/practice" },
      { title: "Writing that is checked", text: "Your strokes are checked for order, direction and shape, with a daily lesson, reviews and stories to read.", kind: "new", href: "/lesson" },
    ],
  },
];

export const latest = { date: releases[0].date, title: releases[0].changes[0].title };

/** "23 December 2026" */
export function releaseDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

const WEEKDAYS = [
  ["日", "nichi"], ["月", "getsu"], ["火", "ka"], ["水", "sui"], ["木", "moku"], ["金", "kin"], ["土", "do"],
] as const;

/** The parts of one leaf of a tear-off calendar. */
export function calendarLeaf(date: string) {
  const day = new Date(`${date}T00:00:00Z`);
  const [kanji, sound] = WEEKDAYS[day.getUTCDay()];
  return {
    month: new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(day),
    number: day.getUTCDate(),
    weekday: `${kanji}ようび`,
    romaji: `${sound}yoobi`,
  };
}
