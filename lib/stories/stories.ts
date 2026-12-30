import { advancedStories } from "./advanced-stories";
import { g } from "./glossary";
import type { Story } from "./model";
import { moreStories } from "./more-stories";
import { pathStories } from "./path-stories";
import { songStories } from "./song-stories";

const firstStories: Story[] = [
  {
    id: "story_tama_me",
    level: "N5",
    title: [g.tama, g.to, " ", g.watashi],
    titleEnglish: "Tama and Me",
    description: "A morning with a white cat called Tama.",
    checkedBy: null,
    lines: [
      {
        tokens: [g.watashi, g.wa, " ", g.maiasa, " ", g.shichiji, g.niTime, " ", g.okimasu, "。"],
        english: "I wake up at 7:00 every morning.",
        grammar: { title: "Why に?", text: "It marks the exact time something happens. まいあさ (every morning) isn’t a clock time, so it goes without に." },
      },
      {
        tokens: [g.watashi, g.no, " ", g.neko, g.wa, " ", g.tama, g.desu, "。"],
        english: "My cat is Tama.",
        grammar: { title: "Why の?", text: "It links the owner to the thing owned: わたしの ねこ is “my cat”." },
      },
      {
        tokens: [g.tama, g.wa, " ", g.shirokute, "、", g.totemo, " ", g.kawaii, g.desu, "。"],
        english: "Tama is white and very cute.",
        grammar: { title: "Why しろくて?", text: "To join two describing words, the い at the end of しろい becomes くて, which works like “and”." },
      },
      {
        tokens: [g.tama, g.wa, " ", g.sakana, g.to, " ", g.miruku, g.gaLike, " ", g.daisuki, g.desu, "。"],
        english: "Tama loves fish and milk.",
        grammar: { title: "Why が?", text: "With すき and だいすき, が marks the thing that is liked, where English has an object." },
      },
      {
        tokens: [g.isshoni, " ", g.kouen, g.he, " ", g.ikimasu, "。"],
        english: "We go to the park together.",
        grammar: { title: "Why へ?", text: "It marks where you are heading. As a particle it is said “e”, not “he”." },
      },
    ],
    questions: [
      {
        question: "What time does the writer wake up?",
        options: ["6:00", "7:00", "8:00", "9:00"],
        correctIndex: 1,
        explanation: "Line 1 says 七時に おきます, wake up at 7:00.",
      },
      {
        question: "What does Tama love?",
        options: ["Meat", "Fish and milk", "Bread", "Tea"],
        correctIndex: 1,
        explanation: "Line 4 says さかなと みるくが だいすきです.",
      },
    ],
  },
  {
    id: "story_my_house",
    level: "N5",
    title: [g.watashi, g.no, " ", g.ie],
    titleEnglish: "My House",
    description: "A look around the rooms of a student’s home.",
    checkedBy: null,
    lines: [
      {
        tokens: [g.kore, g.wa, " ", g.watashi, g.no, " ", g.ie, g.desu, "。"],
        english: "This is my house.",
      },
      {
        tokens: [g.ie, g.no, " ", g.naka, g.niPlace, " ", g.heya, g.ga, " ", g.mittsu, " ", g.arimasu, "。"],
        english: "Inside the house, there are three rooms.",
        grammar: { title: "Why に here?", text: "With あります (there is), に marks the place where something is." },
      },
      {
        tokens: [g.watashi, g.no, " ", g.heya, g.niwa, " ", g.tsukue, g.to, " ", g.hondana, g.ga, " ", g.arimasu, "。"],
        english: "In my room, there is a desk and a bookshelf.",
        grammar: { title: "Why には?", text: "It is に and は together: “in my room”, with the room as the topic." },
      },
      {
        tokens: [g.mainichi, " ", g.tsukue, g.de, " ", g.nihongo, g.wo, " ", g.benkyoushimasu, "。"],
        english: "Every day, I study Japanese at my desk.",
        grammar: { title: "Why で, not に?", text: "で marks the place where you do something. に marks the place where something is." },
      },
    ],
    questions: [
      {
        question: "How many rooms are there?",
        options: ["1", "2", "3", "4"],
        correctIndex: 2,
        explanation: "Line 2 says へやが 三つ あります, there are three rooms.",
      },
    ],
  },
  {
    id: "story_morning_routine",
    level: "N5",
    title: [g.asaKanji, g.no, g.yousu],
    titleEnglish: "What Mornings Are Like",
    description: "Breakfast, tea, and off to school.",
    checkedBy: null,
    lines: [
      {
        tokens: [g.asa, "、", g.gohan, g.wo, " ", g.tabete, "、", g.ocha, g.wo, " ", g.nomimasu, "。"],
        english: "In the morning, I eat a meal and drink green tea.",
        grammar: { title: "Why たべて?", text: "The て form joins actions in order: eat, and then drink." },
      },
      {
        tokens: [g.hachijihan, g.niTime, " ", g.gakkou, g.he, " ", g.ikimasu, "。"],
        english: "At 8:30, I go to school.",
      },
    ],
    questions: [
      {
        question: "What time does the writer go to school?",
        options: ["7:00", "8:00", "8:30", "9:00"],
        correctIndex: 2,
        explanation: "Line 2 says 八時半に がっこうへ いきます.",
      },
    ],
  },
  {
    id: "story_ramen_shop",
    level: "N4",
    title: [g.ramenya, g.de],
    titleEnglish: "At the Ramen Shop",
    description: "Finding a good ramen shop near the station.",
    checkedBy: null,
    lines: [
      {
        tokens: [g.eki, g.no, g.chikaku, g.niPlace, g.oishii, g.ramenya, g.ga, g.arimasu, "。"],
        english: "There is a delicious ramen shop near the station.",
        grammar: { title: "Why the の?", text: "駅の近く is “the station’s nearby area”, which is how Japanese says “near the station”." },
      },
      {
        tokens: ["「", g.irasshaimase, "！", g.nanmeisama, g.desu, g.ka, "？」", g.toQuote, g.tenin, g.ga, g.iimashita, "。"],
        english: "“Welcome! How many people?” said the shop assistant.",
        grammar: { title: "Why と?", text: "It closes a quotation. The words said come first, then と, then who said it." },
      },
    ],
    questions: [
      {
        question: "Where is the ramen shop?",
        options: ["Near the station", "Inside the school", "In front of the park", "Inside the house"],
        correctIndex: 0,
        explanation: "Line 1 says 駅の近くに, near the station.",
      },
    ],
  },
];

/** Easiest first: the polite N5 stories, then N4, and so on up to N1. */
export const stories: Story[] = [...firstStories, ...pathStories, ...moreStories, ...advancedStories, ...songStories].sort((a, b) => b.level.localeCompare(a.level));

/** The stories that were written with a song of their own. */
export const storiesWithSong = stories.filter((story) => story.song);

/** Where practice takes its sentences from. A line turns up there on its own, without warning, so nothing with a note about what is in it. */
export const practiceStories = stories.filter((story) => !story.note);

export const getStory = (id: string): Story | undefined => stories.find((s) => s.id === id);
