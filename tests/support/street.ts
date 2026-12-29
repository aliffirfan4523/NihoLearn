import { expect, type Page } from "@playwright/test";

/**
 * Waits until a room or a street is drawn and listening for keys, which it shows by taking focus.
 * The address changes a moment before that, and the last room's note can read the same as the new
 * one's, so neither is enough before a key is pressed.
 */
export const standingIn = (page: Page, place: string) => expect(page.getByLabel(`${place}. Use the arrow keys`)).toBeFocused();
