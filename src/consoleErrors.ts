import type { Page } from "@playwright/test";

/** Call before navigating. Returns the list, which fills in as the page
 * runs — read its contents after your assertions, not its return value. */
export function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}
