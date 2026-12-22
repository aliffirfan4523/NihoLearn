import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

test("a brand-new account can open many pages at the same moment", async ({ playwright, baseURL }) => {
  for (let account = 0; account < 8; account++) {
    const request = await playwright.request.newContext({ baseURL });
    await signUp(request);
    const answers = await Promise.all(
      ["/", "/path", "/kana", "/practice", "/street", "/progress", "/stories", "/settings"].map((path) => request.get(path)),
    );
    expect(answers.map((answer) => answer.status())).toEqual(answers.map(() => 200));
    await request.dispose();
  }
});
