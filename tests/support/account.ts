import { expect, type APIRequestContext } from "@playwright/test";

/** Signs up a new learner; the request context (and its page) is then signed in. */
export async function signUp(request: APIRequestContext, { name = "Test Learner" } = {}) {
  const email = `${crypto.randomUUID()}@example.test`;
  const response = await request.post("/api/auth/signup", {
    data: { email, password: "correct-horse", name, profileCompleted: true },
  });
  expect(response.ok()).toBe(true);
  return { email, name };
}
