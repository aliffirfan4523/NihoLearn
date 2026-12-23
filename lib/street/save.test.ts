import { describe, expect, it } from "vitest";
import { GOODS, type GoodId } from "./goods";
import { argueBoss, buy, cleanSave, dayOf, didToday, finishErrand, finishJob, finishTalk, give, greetBoss, heardTalk, isAngry, isFriend, levelOf, payLetters, priceFor, START } from "./save";

const TODAY = "2026-12-22";
const NEXT = "2026-12-23";

const HELLO = { right: 3, all: true, topic: "first" };

describe("money", () => {
  it("pays once for each letter", () => {
    const five = payLetters(START, 5);
    expect(five.money).toBe(START.money + 250);
    expect(payLetters(five, 5)).toBe(five);
    expect(payLetters(five, 7).money).toBe(five.money + 100);
  });

  it("pays for a job every time and for an errand once a day", () => {
    const [job, gain] = finishJob(START, "granny");
    expect(gain).toMatchObject({ yen: 100, points: 2 });
    const [errand] = finishErrand(job, "host-sushi", 3, TODAY);
    expect(errand.money).toBe(START.money + 190);
    expect(finishErrand(errand, "host-sushi", 3, TODAY)).toEqual([errand, { yen: 0, points: 0, already: true }]);
    expect(finishErrand(errand, "host-sushi", 2, NEXT)[1].yen).toBe(60);
  });

  it("gives a round without a right answer another go", () => {
    const [none] = finishErrand(START, "host-sushi", 0, TODAY);
    expect(didToday(none, "errand host-sushi", TODAY)).toBe(false);
  });

  it("never sells what cannot be paid, or the same hat twice", () => {
    expect(buy(START, "hat", "mori")[0]).toBe(START);
    const [bought] = buy({ ...START, money: 2000 }, "hat", "mori");
    expect(bought).toMatchObject({ money: 1100, wearing: "hat", bag: { hat: 1 } });
    expect(buy(bought, "hat", "mori")[0]).toBe(bought);
  });

  it("asks friends for less, in whole tens that fit on the tray", () => {
    const friends = { ...START, friends: { satou: 7 } };
    expect(priceFor(friends, "onigiri", "satou")).toBe(100);
    for (const id of Object.keys(GOODS) as GoodId[]) {
      for (const save of [START, friends]) {
        const price = priceFor(save, id, "satou");
        expect(price % 10).toBe(0);
        const coins = [500, 100, 50, 10].reduce(({ left, n }, coin) => ({ left: left % coin, n: n + Math.floor(left / coin) }), { left: price, n: 0 }).n;
        expect(coins, id).toBeLessThanOrEqual(10);
      }
    }
  });
});

describe("friendship", () => {
  it("grows with talks and gifts, each once a day", () => {
    const [talked] = finishTalk({ ...START, bag: { tea: 1, apple: 1 } }, "granny", HELLO, TODAY);
    expect(levelOf(talked, "granny")).toBe(1);
    expect(finishTalk(talked, "granny", HELLO, TODAY)[1].already).toBe(true);
    const [given, gain] = give(talked, "granny", "tea", TODAY);
    expect(gain).toMatchObject({ points: 4, level: 2 });
    expect(isFriend(given, "granny")).toBe(true);
    expect(given.bag.tea).toBe(0);
    expect(give(given, "granny", "apple", TODAY)[0]).toBe(given);
    expect(give(given, "granny", "apple", NEXT)[1].points).toBe(2);
    // A gift that is not in the bag does nothing.
    expect(give(given, "chef", "tea", TODAY)[0]).toBe(given);
  });

  it("suffers from a lost argument until Tama says sorry", () => {
    const [lost, loss] = argueBoss({ ...START, money: 40 }, "kuroda", false, TODAY);
    expect(loss.yen).toBe(-40);
    expect(isAngry(lost, "kuroda")).toBe(true);
    const [sorry] = greetBoss(lost, "kuroda", HELLO, TODAY);
    expect(isAngry(sorry, "kuroda")).toBe(false);
    const [won, gain] = argueBoss(sorry, "kuroda", true, TODAY);
    expect(gain).toMatchObject({ yen: 500, points: 3 });
    expect(argueBoss(won, "kuroda", true, TODAY)[1].already).toBe(true);
  });
});

describe("talks", () => {
  it("count a little when they are new, also later the same day", () => {
    const [one, first] = finishTalk(START, "ken", HELLO, TODAY);
    expect(first).toMatchObject({ points: 3, level: 1 });
    expect(heardTalk(one, "ken", "first")).toBe(true);
    const slip = finishTalk(one, "ken", { right: 2, all: false, topic: "animals" }, TODAY);
    expect(slip[1].already).toBe(true);
    expect(heardTalk(slip[0], "ken", "animals")).toBe(false);
    const [two, second] = finishTalk(slip[0], "ken", { right: 3, all: true, topic: "animals" }, TODAY);
    expect(second.points).toBe(1);
    expect(finishTalk(two, "ken", { right: 3, all: true, topic: "animals" }, TODAY)[1].already).toBe(true);
    // The next day even an old one makes friends.
    expect(finishTalk(two, "ken", HELLO, NEXT)[1].points).toBe(3);
  });

  it("with the boss pay his friends once a day", () => {
    const friend = { ...START, friends: { kuroda: 7 } };
    const [paid, gain] = greetBoss(friend, "kuroda", HELLO, TODAY);
    expect(gain).toMatchObject({ yen: 500, points: 3 });
    expect(greetBoss(paid, "kuroda", { ...HELLO, topic: "shogi" }, TODAY)[1]).toMatchObject({ yen: 0, points: 1 });
  });
});

describe("a stored save", () => {
  it("comes back as it was", () => {
    const save = { ...START, rev: 4, money: 1230, friends: { ken: 3, kuroda: -2 }, bag: { hat: 1 }, wearing: "hat" as const, from: "malaysia", day: dayOf(new Date(2026, 0, 5)), did: ["talk ken"], found: ["あ", "が"], heard: ["ken first", "host-bath after-the-bath"] };
    expect(save.day).toBe("2026-01-05");
    expect(cleanSave(JSON.parse(JSON.stringify(save)))).toEqual(save);
  });

  it("from before there were hidden letters has none", () => {
    const { found, ...old } = { ...START, rev: 2 };
    expect(cleanSave(old)?.found).toEqual(found);
  });

  it("keeps only what makes sense", () => {
    for (const bad of [null, 3, "x", {}, { rev: "1" }]) expect(cleanSave(bad)).toBeNull();
    expect(cleanSave({ rev: 1, money: -5, friends: { nobody: 4, constructor: 1, ken: 1000 }, bag: { sword: 1, tea: 2 }, wearing: "hat", did: [1, "a"], found: ["あ", "あ", "ab", "x", 2], heard: ["ken first", "ken first", 3, "<b>"], from: "<b>" })).toEqual({
      ...START, rev: 1, money: 0, friends: { ken: 99 }, bag: { tea: 2 }, did: ["a"], found: ["あ"], heard: ["ken first"],
    });
  });
});
