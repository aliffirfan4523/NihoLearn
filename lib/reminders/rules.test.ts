import { describe, expect, it } from "vitest";
import { isPushEndpoint, isTimeToRemind, localTime, readSubscription, reminderText } from "./rules";

const zone = "Asia/Kuala_Lumpur"; // 8 hours ahead of UTC
const keys = { p256dh: "B".repeat(87), auth: "a".repeat(22) };
const body = (change: object = {}) => ({ subscription: { endpoint: "https://fcm.googleapis.com/fcm/send/abc", keys }, hour: 19, timeZone: zone, ...change });

describe("reminders", () => {
  it("reads the learner's own day and hour", () => {
    expect(localTime(new Date("2026-12-23T17:30:00Z"), zone)).toEqual({ day: "2026-12-24", hour: 1, offset: -480 });
  });

  it("is time from the chosen hour, once a day", () => {
    const device = { hour: 19, timeZone: zone, lastSentOn: null as string | null };
    expect(isTimeToRemind(new Date("2026-12-23T10:59:00Z"), device)).toBe(false);
    expect(isTimeToRemind(new Date("2026-12-23T11:00:00Z"), device)).toBe(true);
    expect(isTimeToRemind(new Date("2026-12-23T15:50:00Z"), device)).toBe(true);
    expect(isTimeToRemind(new Date("2026-12-23T11:07:00Z"), { ...device, lastSentOn: "2026-12-23" })).toBe(false);
  });

  it("only sends to the push services browsers use", () => {
    expect(isPushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/abc")).toBe(true);
    expect(isPushEndpoint("https://web.push.apple.com/abc")).toBe(true);
    for (const bad of ["http://fcm.googleapis.com/x", "https://localhost/x", "https://fcm.googleapis.com.evil.test/x", "https://fcm.googleapis.com:8443/x", "nonsense", 3]) {
      expect(isPushEndpoint(bad)).toBe(false);
    }
  });

  it("refuses anything that is not a subscription", () => {
    expect(readSubscription(body())).toMatchObject({ hour: 19, timeZone: zone });
    expect(readSubscription(body({ hour: 3 }))).toBeNull();
    expect(readSubscription(body({ timeZone: "Mars/Base" }))).toBeNull();
    expect(readSubscription(body({ subscription: { endpoint: "https://example.test/x", keys } }))).toBeNull();
    expect(readSubscription(null)).toBeNull();
  });

  it("says how many reviews wait", () => {
    expect(reminderText(1).body).toBe("1 review is waiting for you.");
    expect(reminderText(125).body).toBe("20 reviews are a good start. The rest can wait.");
    expect(reminderText(0).body).toBe("A short lesson keeps it going.");
  });
});
