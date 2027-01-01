/**
 * Kuroda, the boss of the town, as on the usual street (components/street/walk/BossPanel.tsx): greet him with your
 * best manners, or argue with him until one of you loses their nerve.
 */
import { dealTalk, type Said } from "@/lib/street/neighbours";
import { isAngry, levelOf } from "@/lib/street/save";
import { APOLOGY, ARGUMENTS, BOSS_BEATEN, BOSS_WINS, helloOf, NERVE } from "@/lib/street/townsfolk";
import { shuffle } from "@/lib/practice/steps";
import { argued, greeted, openTalk, standingWith } from "./friends";
import { icon } from "./pixicons";
import type { Game } from "./rooms/api";

const BOSS = "Mr Kuroda";

const under = (said: Said) => `${said.japanese}\n${said.romaji}\n${said.english}`;

export function meetBoss(game: Game, quest?: () => void) {
  const save = standingWith(game);
  const angry = isAngry(save, "kuroda");
  const hello = angry ? APOLOGY.text : helloOf(levelOf(save, "kuroda"), { rough: true });
  game.menu(BOSS, [
    // What he has for a quest is why they came, so it is first.
    ...(quest ? [{ label: "Something for your quest", kind: "quest" as const, icon: icon("quest"), pick: () => { game.closeMenu(); quest(); } }] : []),
    { label: angry ? "Say sorry" : "Greet him politely", icon: icon("bow"), pick: () => (angry ? sorry(game) : openTalk(game, "kuroda", BOSS)) },
    { label: "Argue with him", icon: icon("anger"), pick: () => argue(game) },
  ], `${under(hello)}\n${angry ? "He is still angry with you." : "People here are careful around him."}`, "choices");
  game.speak(hello.spoken ?? hello.japanese, BOSS);
}

/** One line at a time: the reply that fits, or two that do not. */
function exchange(game: Game, title: string, note: string, line: ReturnType<typeof dealTalk>[number], answer: (fits: boolean) => void) {
  game.menu(title, line.choices.map((choice) => ({
    label: choice.japanese,
    reply: choice === line.right,
    sub: `${choice.romaji} / ${choice.english}`,
    pick: () => answer(choice === line.right),
  })), `${under(line.text)}${note}`);
  game.speak(line.text.spoken ?? line.text.japanese, BOSS);
}

function sorry(game: Game) {
  exchange(game, BOSS, "", dealTalk([APOLOGY])[0], (fits) => {
    game.chime(fits ? "good" : "bad");
    if (fits) greeted(game);
    game.menu(BOSS, [
      { label: "またね", sub: "matane / See you", pick: () => game.closeMenu() },
      ...(fits ? [] : [{ label: "もういちど", sub: "mou ichido / Try again", pick: () => sorry(game) }]),
    ], fits ? "That was well said. He nods." : "That was not an apology. He is still angry.");
  });
}

function argue(game: Game) {
  const round = dealTalk(shuffle(ARGUMENTS));
  let mine = NERVE, his = NERVE, turn = 0;
  const nerve = () => `\nYou ${"■".repeat(mine)}${"□".repeat(NERVE - mine)}   Kuroda ${"■".repeat(his)}${"□".repeat(NERVE - his)}`;
  const next = () => exchange(game, BOSS, nerve(), round[turn % round.length], (fits) => {
    const line = round[turn % round.length];
    game.chime(fits ? "good" : "bad");
    if (fits) his--;
    else mine--;
    turn++;
    const over = !mine || !his;
    game.menu(BOSS, [{ label: over ? "おわり" : "つぎ", sub: over ? "owari / Finish" : "tsugi / Next", pick: () => (over ? end() : next()) }],
      `${fits ? "He has no answer." : "That is no answer. Say:"}\n${under(line.right!)}${nerve()}`);
    game.speak(line.right!.spoken ?? line.right!.japanese);
  });
  const end = () => {
    const won = !his;
    const gain = argued(game, won);
    const last = won ? BOSS_BEATEN : BOSS_WINS;
    game.chime(won ? "coin" : "bad");
    const came = gain.yen > 0 ? `+¥${gain.yen}` : gain.yen < 0 ? `You buy him a coffee. −¥${-gain.yen}` : "";
    game.menu(BOSS, [
      { label: "もういちど", sub: "mou ichido / Argue again", pick: () => argue(game) },
      { label: "またね", sub: "matane / See you", pick: () => game.closeMenu() },
    ], `${under(last)}\n${won ? "You won the argument." : "You gave in."} ${came}`);
    game.speak(last.spoken ?? last.japanese, BOSS);
  };
  next();
}
