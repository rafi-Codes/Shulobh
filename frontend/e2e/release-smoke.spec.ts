import { expect, test } from "@playwright/test";

test("unknown routes render the custom 404 and keep navigation usable", async ({ page }) => {
  await page.goto("/unknown-shulobh-route/");
  await expect(page.getByRole("heading", { name: "পাতাটি পাওয়া যায়নি" })).toBeVisible();
  await expect(page.getByRole("link", { name: "হোমে ফিরুন" })).toBeVisible();
});

test("public pricing and terms expose only confirmed pilot facts", async ({ page }) => {
  await page.goto("/pricing/");
  await expect(page.locator("main").getByText(/10 taka per household order/i).first()).toBeVisible();
  await expect(page.locator("main").getByText(/30 taka per micro-entrepreneur order/i).first()).toBeVisible();

  await page.goto("/terms/");
  await expect(page.getByText(/bKash, Nagad, SSLCommerz, and cash on delivery/i)).toBeVisible();
});

test("backend health endpoint responds", async ({ request }) => {
  const response = await request.get("http://127.0.0.1:8000/health");
  expect(response.status()).toBe(200);
  await expect(response.json()).resolves.toEqual({
    status: "ok",
    mode: "demo",
  });
});
