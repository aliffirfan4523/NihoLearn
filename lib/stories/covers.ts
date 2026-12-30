import { personArt } from "@/lib/street/people-art";
import { picture, train, type Picture } from "@/lib/street/scenery";
import { tamaStep, thingArt } from "@/lib/street/room-art";
import { furnitureArt } from "@/lib/street/tama-house-art";
import { goodArt, sightArt } from "@/lib/street/town-art";

const INK = "#3B2A35";
const RED = "#D63A4F";
const BLUE = "#4F7BD9";
const LIGHT_BLUE = "#9DB9F2";
const GOLD = "#F2B33D";
const DARK_GOLD = "#C98A1B";
const WHITE = "#FFFFFF";
const STONE = "#CFC6CC";

const rubbishBags = () =>
  picture("rubbish-bags", 26, 15, (g) => {
    for (const x of [6, 19]) g.ellipse(x, 9.5, 5, 4.5, WHITE).rect(x - 1, 2, 3, 3, WHITE);
    g.outline(INK);
    for (const x of [6, 19]) g.rect(x - 1, 5, 3, 1, RED).rect(x - 3, 9, 2, 1, STONE).rect(x + 1, 11, 2, 1, STONE).rect(x - 1, 8, 2, 1, STONE);
  });

const key = () =>
  picture("key", 22, 11, (g) => {
    g.ellipse(5.5, 5.5, 4.4, 4.4, GOLD).rect(9, 4, 11, 3, GOLD).rect(14, 7, 2, 2, GOLD).rect(18, 7, 2, 2, GOLD);
    g.outline(INK).ellipse(5.5, 5.5, 1.6, 1.6, INK).rect(10, 6, 10, 1, DARK_GOLD);
  });

const medicine = () =>
  picture("medicine", 14, 20, (g) => {
    g.rect(3, 6, 8, 13, LIGHT_BLUE).rect(4, 4, 6, 2, LIGHT_BLUE).rect(4, 1, 6, 3, WHITE).outline(INK);
    g.rect(3, 9, 8, 7, WHITE).rect(6, 10, 2, 5, RED).rect(5, 11, 4, 3, RED);
  });

const curry = () =>
  picture("curry", 26, 13, (g) => {
    g.ellipse(9, 6.5, 6, 4.5, WHITE).ellipse(17, 7, 6.5, 3.6, DARK_GOLD).rect(2, 8, 22, 2, LIGHT_BLUE).rect(6, 10, 14, 2, LIGHT_BLUE).outline(INK);
    g.rect(14, 5, 2, 2, "#F08A4B").rect(18, 6, 2, 1, GOLD).rect(20, 5, 1, 1, RED);
  });

const sea = () =>
  picture("sea", 80, 14, (g) => {
    g.rect(0, 0, 80, 14, LIGHT_BLUE).rect(0, 4, 80, 10, BLUE);
    for (let i = 0; i < 14; i++) g.rect(i * 6 + (i % 2) * 2, 2 + (i % 3) * 4, 3, 1, WHITE);
  });

const mirror = () =>
  picture("mirror", 16, 25, (g) => {
    g.rect(2, 2, 12, 18, DARK_GOLD).rect(3, 20, 2, 4, DARK_GOLD).rect(11, 20, 2, 4, DARK_GOLD).outline(INK);
    g.rect(4, 4, 8, 14, LIGHT_BLUE).rect(5, 5, 1, 5, WHITE).rect(7, 5, 1, 3, WHITE);
  });

const piano = () =>
  picture("piano", 30, 23, (g) => {
    g.rect(2, 2, 26, 12, "#7A4B3A").rect(1, 13, 28, 4, "#7A4B3A").rect(3, 17, 2, 5, "#7A4B3A").rect(25, 17, 2, 5, "#7A4B3A").outline(INK);
    g.rect(3, 13, 24, 3, WHITE).rect(10, 5, 10, 6, WHITE);
    for (let i = 0; i < 8; i++) g.rect(5 + i * 3, 13, 1, 2, INK);
    for (const y of [6, 8]) g.rect(11, y, 8, 1, STONE);
  });

const soup = () =>
  picture("soup", 20, 16, (g) => {
    g.rect(2, 7, 16, 4, RED).rect(4, 11, 12, 2, RED).rect(7, 13, 6, 2, RED).rect(3, 5, 14, 2, DARK_GOLD).outline(INK);
    g.rect(5, 5, 2, 2, WHITE).rect(11, 5, 2, 2, WHITE).rect(8, 5, 1, 1, "#7657B8").rect(3, 8, 1, 2, WHITE).rect(7, 0, 1, 3, WHITE).rect(12, 0, 1, 3, WHITE);
  });

const robot = () =>
  picture("robot", 20, 30, (g) => {
    g.rect(3, 3, 14, 10, WHITE).rect(3, 1, 3, 3, WHITE).rect(14, 1, 3, 3, WHITE).rect(8, 13, 4, 3, STONE).rect(2, 16, 16, 3, STONE).rect(5, 19, 10, 7, WHITE).rect(3, 26, 14, 3, STONE).outline(INK);
    g.rect(5, 5, 10, 6, INK).rect(6, 7, 2, 2, LIGHT_BLUE).rect(12, 7, 2, 2, LIGHT_BLUE).rect(9, 9, 2, 1, LIGHT_BLUE).rect(8, 21, 4, 2, RED);
  });

const microphone = () =>
  picture("microphone", 14, 27, (g) => {
    g.rect(4, 1, 6, 8, STONE).rect(6, 9, 2, 14, STONE).rect(2, 23, 10, 3, STONE).outline(INK);
    for (const y of [3, 5]) g.rect(4, y, 6, 1, INK);
  });

const notice = () =>
  picture("notice", 20, 24, (g) => {
    g.rect(1, 1, 18, 22, WHITE).outline(INK).rect(6, 3, 8, 2, RED);
    for (const x of [15, 12, 9, 6]) g.rect(x, 7, 1, x === 6 ? 6 : 11, INK);
    g.rect(3, 19, 8, 1, BLUE);
  });

const blackCat = () =>
  picture("black-cat", 18, 18, (g) => {
    g.rect(3, 3, 10, 7, INK).rect(3, 1, 2, 2, INK).rect(11, 1, 2, 2, INK).rect(4, 9, 9, 8, INK).rect(13, 14, 4, 2, INK).rect(15, 11, 2, 3, INK);
    g.rect(5, 5, 2, 2, GOLD).rect(9, 5, 2, 2, GOLD).rect(6, 10, 4, 1, RED);
  });

const watch = () =>
  picture("watch", 18, 30, (g) => {
    g.rect(5, 1, 8, 7, DARK_GOLD).rect(5, 22, 8, 7, DARK_GOLD).ellipse(8.5, 14.5, 7, 7, GOLD).rect(15, 13, 2, 3, GOLD).outline(INK);
    g.ellipse(8.5, 14.5, 5, 5, WHITE).rect(8, 11, 1, 4, INK).rect(8, 14, 3, 1, INK);
  });

const snow = () =>
  picture("snow", 80, 36, (g) => {
    for (let i = 0; i < 26; i++) g.rect((i * 29) % 78, (i * 11) % 34, 2, 2, WHITE);
  });

const flowers = () =>
  picture("flowers", 38, 16, (g) => {
    for (let i = 0; i < 12; i++) g.rect(1 + i * 3, 9 - (i % 3) * 2, 1, 7 + (i % 3) * 2, "#4C8B4A");
    for (const [x, y] of [[4, 5], [14, 3], [24, 6], [33, 4]]) g.rect(x - 2, y, 5, 1, WHITE).rect(x, y - 2, 1, 5, WHITE).rect(x - 1, y - 1, 3, 3, WHITE).rect(x, y, 1, 1, GOLD);
  });

interface Piece { art: Picture; /** From the middle of the picture. */ x: number; scale?: number; /** Up from the road. */ up?: number }

/** Covers for the stories that do not belong to a shop on the street. */
export const STORY_COVERS: Record<string, { label: string; pieces: Piece[] }> = {
  story_next_door: { label: "Two neighbours saying hello", pieces: [{ art: personArt("mori"), x: -17 }, { art: personArt("tanaka"), x: 4 }] },
  story_rubbish_day: { label: "Two rubbish bags waiting by the road", pieces: [{ art: personArt("student"), x: -23 }, { art: rubbishBags(), x: -6 }] },
  story_no_key: { label: "Someone looking for a key", pieces: [{ art: personArt("tanaka"), x: -23 }, { art: key(), x: -4, scale: 1.2, up: 8 }] },
  story_medicine: { label: "A bottle of medicine", pieces: [{ art: personArt("teacher"), x: -20 }, { art: medicine(), x: 2 }] },
  story_heavy_parcel: { label: "Someone next to a big box", pieces: [{ art: personArt("satou"), x: -24 }, { art: thingArt("box", true), x: -7, scale: 1.4 }] },
  story_spicy_curry: { label: "A plate of curry", pieces: [{ art: personArt("mori"), x: -24 }, { art: curry(), x: -8, scale: 1.3 }] },
  story_wrong_train: { label: "A train beside the sea", pieces: [{ art: sea(), x: -40, up: 11 }, { art: train(), x: -38 }] },
  story_borrowed_umbrella: { label: "Someone holding out an umbrella", pieces: [{ art: personArt("florist"), x: -20 }, { art: furnitureArt("umbrella"), x: 0 }] },
  story_no_chopsticks: { label: "A shop clerk and a rice ball", pieces: [{ art: personArt("clerk"), x: -22 }, { art: goodArt("onigiri"), x: -4, scale: 1.3 }] },
  story_park_photo: { label: "Someone with a camera", pieces: [{ art: personArt("tourist"), x: -22 }, { art: thingArt("camera", true), x: -2 }] },
  story_cat_name: { label: "A small cat", pieces: [{ art: tamaStep("stand"), x: -14, scale: 1.4 }] },
  story_too_short: { label: "Someone looking in a mirror", pieces: [{ art: personArt("mori"), x: -22 }, { art: mirror(), x: 0 }] },
  story_secret_plan: { label: "A friend with a cake", pieces: [{ art: personArt("ken"), x: -22 }, { art: goodArt("cake"), x: -2, scale: 1.3 }] },
  story_piano_next_door: { label: "A girl beside a piano", pieces: [{ art: personArt("mei"), x: -26 }, { art: piano(), x: -8 }] },
  story_diet_tomorrow: { label: "Someone staring at a cake", pieces: [{ art: goodArt("cake"), x: -20, scale: 1.3 }, { art: personArt("singer"), x: 4 }] },
  story_umbrella_returned: { label: "A train and an umbrella", pieces: [{ art: train(), x: -44 }, { art: furnitureArt("umbrella"), x: 8 }] },
  story_first_shift: { label: "A café worker with a cup of coffee", pieces: [{ art: personArt("suzuki"), x: -22 }, { art: thingArt("coffee", true), x: -2 }] },
  story_typhoon_night: { label: "A lamp in the rain", pieces: [{ art: thingArt("rain", true), x: -24, up: 10 }, { art: furnitureArt("lamp"), x: 4 }] },
  story_grandfathers_soup: { label: "An old man with a bowl of soup", pieces: [{ art: personArt("matsuda"), x: -22 }, { art: soup(), x: -3 }] },
  story_wrong_chat: { label: "Someone with a phone", pieces: [{ art: personArt("tanaka"), x: -22 }, { art: thingArt("smartphone", true), x: -2 }] },
  story_library_letter: { label: "A bench and a letter", pieces: [{ art: sightArt("bench"), x: -26 }, { art: goodArt("envelope"), x: 6, up: 6 }] },
  story_too_much_change: { label: "A shopkeeper and a banknote", pieces: [{ art: personArt("chef"), x: -22 }, { art: thingArt("banknote", true), x: -3 }] },
  story_erai: { label: "An old woman and a student", pieces: [{ art: personArt("granny"), x: -17 }, { art: personArt("student"), x: 4 }] },
  story_robot_waiter: { label: "An old woman and a robot with a cat’s face", pieces: [{ art: personArt("granny"), x: -24 }, { art: robot(), x: 0, scale: 1.2 }] },
  story_last_bath: { label: "The owner of a bathhouse and Mount Fuji", pieces: [{ art: personArt("matsuda"), x: -24 }, { art: thingArt("mountain", true), x: -2, up: 4 }] },
  story_power_cut: { label: "Someone beside a lamp and a desk", pieces: [{ art: furnitureArt("desk"), x: -24 }, { art: personArt("tanaka"), x: 6 }] },
  story_short_speech: { label: "Someone at a microphone", pieces: [{ art: personArt("ken"), x: -20 }, { art: microphone(), x: 2 }] },
  story_unopened_box: { label: "A cardboard box, still closed", pieces: [{ art: thingArt("box", true), x: -13, scale: 1.8 }] },
  story_giving_seat: { label: "A student beside a train", pieces: [{ art: train(), x: -44 }, { art: personArt("student"), x: 8 }] },
  story_closing_notice: { label: "A notice on a door, and a black cat", pieces: [{ art: notice(), x: -20, up: 4 }, { art: blackCat(), x: 4 }] },
  story_stopped_watch: { label: "An old watch with its winder", pieces: [{ art: personArt("carpenter"), x: -22 }, { art: watch(), x: 0, up: 4 }] },
  story_snowed_in: { label: "A train standing in the snow", pieces: [{ art: snow(), x: -40, up: 8 }, { art: train(), x: -38 }] },
  story_untranslatable: { label: "A translator with books", pieces: [{ art: personArt("teacher"), x: -22 }, { art: thingArt("books", true), x: 0 }] },
  story_master_of_apology: { label: "One man in front of another", pieces: [{ art: personArt("tanaka"), x: -20 }, { art: personArt("kuroda"), x: 5 }] },
  story_empty_lot: { label: "White flowers in an empty lot", pieces: [{ art: flowers(), x: -30 }, { art: personArt("satou"), x: 10 }] },
};

/** The drawn covers of the songs that some stories have, in public/music/covers. In a frame that is not square, the part around `focus` stays in view. */
export const SONG_COVERS: Record<string, { label: string; focus: string }> = {
  "the-long-way-home": { label: "A girl with a cup beside a green delivery bike, looking at the sea", focus: "48%" },
  "two-knocks": { label: "Two rings in dark wood above a piano, with one key glowing", focus: "50%" },
  tonari: { label: "Two people on a bench in the rain, and someone standing apart with an umbrella", focus: "70%" },
  "senko-hanabi": { label: "A sparkler burning above dark water", focus: "75%" },
  "the-last-bus": { label: "A lit bus with its door open at a snowy stop, and a red scarf on the bench", focus: "50%" },
  voicemail: { label: "An answering machine with a red light, beside a door that opens onto the sea", focus: "55%" },
  "yukis-lullaby": { label: "Footprints in the snow from one small lit house", focus: "50%" },
};
