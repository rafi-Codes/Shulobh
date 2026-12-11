import { expect, test } from "@playwright/test";

test("the notification center follows each signed-in role and keeps read state", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.addInitScript(() => {
    localStorage.removeItem("shulobh-locale");
    localStorage.removeItem("shulobh-signed-in");
  });
  await page.goto("/home/");

  const localeButton = page.locator(".locale-button");
  await expect.poll(() => page.locator("html").getAttribute("lang")).toBe("bn");
  await localeButton.click();
  await expect(localeButton).toHaveText("বাংলা");
  await expect.poll(() => page.locator("html").getAttribute("lang")).toBe("en");

  const roles = [
    { name: "Household", path: "/home", item: "Group purchase progress", irrelevant: "Business demand update" },
    { name: "Micro entrepreneur", path: "/home", item: "Business demand update", irrelevant: "Today's delivery route" },
    { name: "Delivery", path: "/delivery", item: "Today's delivery route", irrelevant: "Group demand" },
    { name: "Wholesaler", path: "/wholesaler", item: "Group demand", irrelevant: "Wholesaler verifications" },
    { name: "Admin", path: "/admin", item: "Wholesaler verifications", irrelevant: "Group purchase progress" },
  ];

  for (const [index, role] of roles.entries()) {
    await page.getByRole("button", { name: "Open quick actions" }).click();
    await page.getByRole("link", { name: role.name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${role.path}/?$`));
    if (role.name === "Admin") {
      await page.getByLabel("Admin user ID").fill("demo-admin");
      await page.getByLabel("Password").fill("demo-password");
      await page.getByRole("button", { name: "Sign in to admin" }).click();
    }

    const trigger = page.locator(".notification-trigger");
    await page.keyboard.press("Escape");
    await expect(page.locator(".notification-popover")).toHaveCount(0);
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-label", "Notifications, 3 unread");
    await trigger.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Open notification center");
    const orderedBeforeTheme = await trigger.evaluate((button) => {
      const theme = document.querySelector(".theme-toggle");
      return Boolean(theme && (button.compareDocumentPosition(theme) & Node.DOCUMENT_POSITION_FOLLOWING));
    });
    expect(orderedBeforeTheme).toBe(true);

    await trigger.click();
    await expect(page.getByRole("heading", { name: "Notifications" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Today", exact: true })).toBeVisible();
    if (index === 0) {
      await expect(page.getByRole("heading", { name: "Yesterday", exact: true })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Earlier", exact: true })).toBeVisible();
    }
    await expect(page.getByRole("link", { name: new RegExp(role.item) })).toBeVisible();
    await expect(page.getByText(role.irrelevant, { exact: true })).toHaveCount(0);

    await page.locator(".notification-mark-all").click();
    await expect(trigger).toHaveAttribute("aria-label", "Notifications");
    await expect(trigger.locator(".notification-badge")).toHaveCount(0);

    if (index === 0) {
      await page.locator(".notification-popover-footer a").click();
      await expect(page).toHaveURL(/\/notifications\/?$/);
      await expect(page.getByRole("heading", { name: "Notifications" })).toBeVisible();
      await expect(page.getByText("You're all caught up")).toBeVisible();
    } else {
      await page.keyboard.press("Escape");
    }
  }
});

test("the notifications page and bell use Bangla labels", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.removeItem("shulobh-locale");
    localStorage.removeItem("shulobh-signed-in");
  });
  await page.goto("/home/");
  await expect.poll(() => page.locator("html").getAttribute("lang")).toBe("bn");
  await page.getByRole("button", { name: "Open quick actions" }).click();
  await page.getByRole("link", { name: "পরিবার", exact: true }).click();

  const trigger = page.getByRole("button", { name: "বিজ্ঞপ্তি, ৩টি অপঠিত" });
  await expect(trigger).toBeVisible();
  await trigger.hover();
  await expect(page.getByRole("tooltip")).toHaveText("বিজ্ঞপ্তি কেন্দ্র খুলুন");
  await trigger.click();
  await expect(page.getByRole("heading", { name: "বিজ্ঞপ্তি" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "আজ" })).toBeVisible();
  await page.getByRole("link", { name: "সব বিজ্ঞপ্তি দেখুন" }).click();
  await expect(page).toHaveURL(/\/notifications\/?$/);
  await expect(page.getByRole("heading", { name: "বিজ্ঞপ্তি" })).toBeVisible();
});
