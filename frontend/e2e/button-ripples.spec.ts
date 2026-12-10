import { expect, test } from "@playwright/test";

test("standard buttons show concurrent click ripples and clean them up", async ({ page }) => {
  await page.goto("/");

  await page.evaluate(() => {
    const button = document.createElement("button");
    button.className = "button";
    button.type = "button";
    button.style.position = "fixed";
    button.style.left = "10px";
    button.style.top = "20px";
    button.style.width = "100px";
    button.style.height = "50px";
    document.body.append(button);

    const bounds = button.getBoundingClientRect();
    for (const x of [bounds.left + 20, bounds.left + 80]) {
      button.dispatchEvent(new MouseEvent("click", {
        bubbles: true,
        clientX: x,
        clientY: bounds.top + 25,
        detail: 1,
      }));
    }
  });

  const ripples = page.locator(".button-ripple-clip");
  await expect(ripples).toHaveCount(2);
  const ripplePositions = await ripples.locator(".button-ripple-circle").evaluateAll((circles) =>
    circles.map((circle) => (circle as HTMLElement).style.left),
  );
  expect(ripplePositions[0]).not.toBe(ripplePositions[1]);
  await expect(ripples).toHaveCount(0, { timeout: 1500 });
});
