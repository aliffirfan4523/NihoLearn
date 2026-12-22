import { beforeEach, describe, expect, it, vi } from "vitest";
import { createOutbox } from "./outbox";
import type { IncomingAnswer } from "./types";

const answer = (clientId: string): IncomingAnswer => ({ clientId, kind: "kana", itemId: "hira_a", mode: "write", correct: true, answeredAt: "2026-12-22T00:00:00Z" });
function memoryStorage() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
}
const reply = (status: number) => Promise.resolve(new Response("{}", { status }));

describe("answers waiting to be saved", () => {
  let storage: ReturnType<typeof memoryStorage>;
  beforeEach(() => { storage = memoryStorage(); });

  it("sends an answer and forgets it once it is saved", async () => {
    const send = vi.fn(() => reply(200));
    const box = createOutbox("u1", storage, send);
    box.add(answer("1"));
    expect(await box.flush()).toBe("saved");
    expect(send).toHaveBeenCalledWith([answer("1")]);
    expect(box.waiting()).toBe(0);
  });

  it("keeps answers while offline, also after a reload, and sends them later", async () => {
    const offline = createOutbox("u1", storage, () => Promise.reject(new TypeError("offline")));
    offline.add(answer("1"));
    expect(await offline.flush()).toBe("waiting");

    const send = vi.fn(() => reply(200));
    const later = createOutbox("u1", storage, send);
    expect(later.waiting()).toBe(1);
    expect(await later.flush()).toBe("saved");
  });

  it.each([401, 500, 503])("keeps answers when the server says %i", async (status) => {
    const box = createOutbox("u1", storage, () => reply(status));
    box.add(answer("1"));
    expect(await box.flush()).toBe("waiting");
    expect(box.waiting()).toBe(1);
  });

  it("drops an answer the server can never accept, so it cannot block the rest", async () => {
    const box = createOutbox("u1", storage, () => reply(400));
    box.add(answer("1"));
    await box.flush();
    expect(box.waiting()).toBe(0);
  });

  it("does not lose an answer added while another is being sent", async () => {
    let release = () => {};
    const send = vi.fn(() => new Promise<Response>((r) => { release = () => r(new Response("{}")); }));
    const box = createOutbox("u1", storage, send);
    box.add(answer("1"));
    const first = box.flush();
    box.add(answer("2"));
    release();
    await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(2));
    release();
    await first;
    expect(box.waiting()).toBe(0);
  });

  it("never sends one learner's answers from another's account", () => {
    createOutbox("u1", storage, () => reply(200)).add(answer("1"));
    expect(createOutbox("u2", storage, () => reply(200)).waiting()).toBe(0);
  });

  it("still works when the browser refuses storage", async () => {
    const refuse = () => { throw new Error("denied"); };
    const send = vi.fn(() => reply(200));
    const box = createOutbox("u1", { getItem: refuse, setItem: refuse, removeItem: refuse }, send);
    box.add(answer("1"));
    expect(await box.flush()).toBe("saved");
    expect(send).toHaveBeenCalled();
  });
});
