// The keyboard stays inside whichever box is open, and goes back where it was when the box closes.
// Every box with role="dialog" is covered, the writing squares included.

export function keepKeyboardInBoxes() {
  let byKey = false;
  let outside: HTMLElement | null = null;
  let open: HTMLElement | null = null;
  const boxes = () => [...document.querySelectorAll<HTMLElement>("[role=dialog]")].filter((box) => !box.hidden);
  const usable = (el: HTMLElement) => el.getClientRects().length > 0 && !(el as HTMLButtonElement).disabled;
  const inside = (box: HTMLElement) =>
    [...box.querySelectorAll<HTMLElement>("button, input, select, a[href], [tabindex]:not([tabindex='-1'])")].filter(usable);

  addEventListener("pointerdown", () => (byKey = false), true);
  addEventListener("keydown", (e) => {
    byKey = true;
    const box = boxes().at(-1);
    if (e.code !== "Tab" || !box) return;
    const all = inside(box);
    if (!all.length) return;
    const at = all.indexOf(document.activeElement as HTMLElement);
    const to = at < 0 ? (e.shiftKey ? all.length - 1 : 0) : (at + (e.shiftKey ? -1 : 1) + all.length) % all.length;
    e.preventDefault();
    all[to].focus();
  }, true);
  addEventListener("focusin", (e) => {
    const el = e.target as HTMLElement;
    if (!el.closest("[role=dialog]")) outside = el;
  });

  new MutationObserver(() => {
    const now = boxes().at(-1) ?? null;
    if (now === open) return;
    const was = open;
    open = now;
    if (now) {
      now.setAttribute("aria-modal", "true");
      if (!now.contains(document.activeElement)) inside(now)[0]?.focus({ preventScroll: true });
    } else if (was) {
      // Only for someone on the keyboard: a focused button would otherwise take the next Space from jumping.
      if (byKey && outside?.isConnected && usable(outside)) outside.focus({ preventScroll: true });
      else (document.activeElement as HTMLElement | null)?.blur();
    }
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden"] });
}
