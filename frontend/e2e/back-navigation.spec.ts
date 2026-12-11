import { expect, test } from "@playwright/test";

test("household and micro dock-level pages hide back, while subpages keep it", async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem("shulobh-locale"));
  await page.goto("/home/");
  await expect(page.locator(".app-back-button")).toHaveCount(0);

  await page.goto("/orders/");
  await expect(page.locator(".app-back-button")).toHaveCount(0);

  await page.goto("/savings/");
  await expect(page.locator(".app-back-button")).toHaveCount(0);

  await page.goto("/campaigns/");
  await expect(page.locator(".app-breadcrumb")).toBeVisible();
  await expect(page.locator(".app-back-button")).toHaveCount(0);

  await page.goto("/pledge-confirmed/");
  await page.setViewportSize({ width: 390, height: 844 });
  const backButton = page.locator(".app-back-button");
  await expect(backButton).toBeVisible();
  const backBounds = await backButton.boundingBox();
  const headingBounds = await page.locator(".screen-header").boundingBox();
  expect(backBounds).not.toBeNull();
  expect(headingBounds).not.toBeNull();
  expect(headingBounds!.y).toBeGreaterThan(backBounds!.y + backBounds!.height);

  await page.goto("/home/");
  await page.getByRole("button", { name: "Open quick actions" }).click();
  await page.getByRole("link", { name: /Micro entrepreneur|ক্ষুদ্র উদ্যোক্তা/, exact: true }).click();
  await expect(page).toHaveURL(/\/home\/$/);
  await expect(page.locator(".app-back-button")).toHaveCount(0);

  await page.goto("/orders/");
  await expect(page.locator(".app-back-button")).toHaveCount(0);
  await page.goto("/savings/");
  await expect(page.locator(".app-back-button")).toHaveCount(0);
  await page.goto("/profile/");
  await expect(page.locator(".app-back-button")).toHaveCount(0);
});

test("rider Today and dock-level pages hide back, while stop details show it", async ({ page }) => {
  await page.goto("/delivery/sign-in/");
  if (await page.locator("html").getAttribute("lang") !== "en") {
    await page.locator(".locale-button").click();
  }
  await page.getByLabel("Mobile number").fill("01711111111");
  await page.getByRole("button", { name: "Show demo OTP" }).click();
  await page.locator(".otp-code-input input").first().fill("123456");
  await page.getByRole("button", { name: "Continue to rider app" }).click();
  await expect(page).toHaveURL(/\/delivery\/$/);
  await expect(page.locator(".app-back-button")).toHaveCount(0);

  await page.getByRole("link", { name: "Route", exact: true }).click();
  await expect(page).toHaveURL(/\/delivery\/route\/$/);
  await expect(page.locator(".app-back-button")).toHaveCount(0);

  await page.getByRole("link", { name: "Open stop 3 · Soybean oil × 2" }).click();
  await expect(page).toHaveURL(/\/delivery\/stops\/3\/$/);
  await page.setViewportSize({ width: 390, height: 844 });
  const backButton = page.locator(".app-back-button");
  await expect(backButton).toBeVisible();
  const backBounds = await backButton.boundingBox();
  const headingBounds = await page.locator(".screen-header").boundingBox();
  expect(backBounds).not.toBeNull();
  expect(headingBounds).not.toBeNull();
  expect(headingBounds!.y).toBeGreaterThan(backBounds!.y + backBounds!.height);
  await backButton.click();
  await expect(page).toHaveURL(/\/delivery\/route\/$/);

  await page.getByRole("link", { name: "Earnings", exact: true }).click();
  await expect(page).toHaveURL(/\/delivery\/earnings\/$/);
  await expect(page.locator(".app-back-button")).toHaveCount(0);

  await page.getByRole("link", { name: "Profile", exact: true }).click();
  await expect(page).toHaveURL(/\/delivery\/profile\/$/);
  await expect(page.locator(".app-back-button")).toHaveCount(0);
});

test("wholesaler dock pages, including Overview, hide the back button", async ({ page }) => {
  await page.goto("/home/");
  if (await page.locator("html").getAttribute("lang") !== "en") {
    await page.locator(".locale-button").click();
  }
  await page.getByRole("button", { name: "Open quick actions" }).click();
  await page.getByRole("link", { name: "Wholesaler", exact: true }).click();
  await expect(page).toHaveURL(/\/wholesaler\/$/);
  await expect(page.locator(".app-back-button")).toHaveCount(0);

  const navigation = page.getByRole("navigation", { name: "Wholesaler portal navigation" });
  for (const label of ["Orders", "Statements", "Insights", "Profile", "Overview"]) {
    await navigation.getByRole("link", { name: label }).click();
    await expect(page.locator(".app-back-button")).toHaveCount(0);
  }
});
