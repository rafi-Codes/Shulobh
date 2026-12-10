import { expect, test } from "@playwright/test";

test("pages without breadcrumbs show a safe back button", async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem("shulobh-locale"));
  await page.goto("/orders/");

  const backButton = page.locator(".app-back-button");
  await expect(backButton).toBeVisible();
  await expect(backButton).toHaveText(/Back|ফিরে যান/);
  await backButton.click();
  await expect(page).toHaveURL(/\/home\/?$/);

  await page.goto("/campaigns/");
  await expect(page.locator(".app-breadcrumb")).toBeVisible();
  await expect(page.locator(".app-back-button")).toHaveCount(0);
});
