import { expect, test, type APIRequestContext } from "@playwright/test";
import { START } from "@/lib/street/save";
import { signUp } from "../support/account";

const get = async (request: APIRequestContext, path: string) => (await (await request.get(path)).json()).data;
const download = async (request: APIRequestContext) => (await request.get("/api/user/data")).json();

// word-lists.spec and friends.spec also cover renaming and deleting a list and answering another's friend request.
test("one account can't read or change what another has saved", async ({ page, playwright, baseURL }) => {
  const owner = page.request;
  const { email } = await signUp(owner, { name: "Owner Person" });
  const other = await playwright.request.newContext({ baseURL });
  await signUp(other, { name: "Other Person" });

  // A word list, a street save and a missed letter.
  const words = (await get(owner, "/api/vocab?level=N5&limit=2")) as { id: string }[];
  const list = (await (await owner.post("/api/lists", { data: { name: "Owner secret list" } })).json()).data.id as string;
  expect((await owner.post(`/api/lists/${list}/words`, { data: { wordId: words[0].id } })).ok()).toBe(true);
  expect((await owner.put("/api/town", { data: { ...START, rev: 5, money: 4321 } })).ok()).toBe(true);
  const missed = { clientId: "owner-missed", kind: "kana", itemId: "hira_a", mode: "write", correct: false, answeredAt: new Date().toISOString() };
  expect((await owner.post("/api/reviews/answers", { data: { answers: [missed] } })).ok()).toBe(true);
  const kept = await get(owner, "/api/town25");
  const before = await download(owner);

  expect((await other.post(`/api/lists/${list}/words`, { data: { wordId: words[1].id } })).status()).toBe(404);
  await other.delete(`/api/lists/${list}/words`, { data: { wordId: words[0].id } });
  for (const path of [`/words/${list}`, `/words/${list}/practise`, "/practice/mistakes"]) {
    expect(await (await other.get(path)).text()).not.toContain("Owner secret list");
  }

  // The town names its owner, so one account cannot write into another's.
  const taken = { owner: before.id, rev: 0, save: {} };
  expect((await other.put("/api/town25", { data: taken })).status()).toBe(401);
  expect(await get(owner, "/api/town25")).toEqual(kept);
  await other.put("/api/town", { data: { ...START, rev: 99, money: 1 } });

  // Nothing of the owner's changed, and the other account's own download holds none of it.
  const after = await download(owner);
  expect(after.wordLists).toEqual(before.wordLists);
  expect(after.town.money).toBe(4321);
  expect(after.answers).toEqual(before.answers);
  expect(after.answers).toHaveLength(1);
  const theirs = await download(other);
  expect(theirs.answers).toEqual([]);
  expect(theirs.wordLists).toEqual([]);
  for (const secret of [email, "Owner Person", "Owner secret list", list, before.id]) expect(JSON.stringify(theirs)).not.toContain(secret);
  await other.dispose();
});
