import { expect, test } from "@playwright/test";

test("privacy policy consent link has no animated underline", async ({ page }) => {
  await page.goto("/login/");

  const privacyPolicyLink = page.locator(".privacy-consent-link").first();
  await expect(privacyPolicyLink).toBeVisible();
  await privacyPolicyLink.hover();
  await expect(privacyPolicyLink).toHaveCSS("text-decoration-line", "underline");
  await expect(privacyPolicyLink).toHaveCSS("text-underline-offset", "3px");
  await expect.poll(() =>
    privacyPolicyLink.evaluate((element) => getComputedStyle(element, "::after").content),
  ).toBe("none");
});

test("support email underline stays aligned to the email text", async ({ page }) => {
  await page.goto("/contact/");

  await page.locator(".contact-six-newsletter-flip-button").click();
  const supportEmail = page.locator(".contact-six-newsletter-back .contact-six-email a");
  await expect(supportEmail).toBeVisible();

  const widths = await supportEmail.evaluate((element) => {
    const textWidth = Number.parseFloat(getComputedStyle(element).width);
    const underlineWidth = Number.parseFloat(
      getComputedStyle(element, "::after").width,
    );
    return { textWidth, underlineWidth };
  });
  expect(Math.abs(widths.textWidth - widths.underlineWidth)).toBeLessThan(1);

  const initialTransform = await supportEmail.evaluate((element) =>
    getComputedStyle(element, "::after").transform,
  );
  await supportEmail.hover();
  await expect(supportEmail).not.toHaveCSS("text-decoration-line", "underline");
  await expect.poll(() =>
    supportEmail.evaluate((element) => getComputedStyle(element, "::after").transform),
  ).not.toBe(initialTransform);
});

test("footer cookie settings animates its underline on focus", async ({ page }) => {
  await page.goto("/");

  const cookieSettings = page.locator(".site-footer-cookie-settings");
  await cookieSettings.scrollIntoViewIfNeeded();
  await expect(cookieSettings).toBeVisible();
  const initialTransform = await cookieSettings.evaluate((element) =>
    getComputedStyle(element, "::after").transform,
  );

  await cookieSettings.focus();
  await expect.poll(() =>
    cookieSettings.evaluate((element) => getComputedStyle(element, "::after").transform),
  ).not.toBe(initialTransform);
});

test("wholesaler sign-in entry animates its underline on focus", async ({ page }) => {
  await page.goto("/login/");

  const wholesalerSignIn = page.locator(".auth-entry-action");
  await expect(wholesalerSignIn).toBeVisible();
  const initialTransform = await wholesalerSignIn.evaluate((element) =>
    getComputedStyle(element, "::after").transform,
  );

  await wholesalerSignIn.focus();
  await expect.poll(() =>
    wholesalerSignIn.evaluate((element) => getComputedStyle(element, "::after").transform),
  ).not.toBe(initialTransform);
});

test("wholesaler sign-in does not show the household sign-in action", async ({ page }) => {
  await page.goto("/login/");
  await page.locator(".auth-entry-action").click();

  await expect(page.locator(".wholesaler-signin-form")).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: /Use household sign-in|পরিবারের সাইন-ইন ব্যবহার করুন/,
    }),
  ).toHaveCount(0);
});

test("household OTP sign-in completes a live API session", async ({ page }) => {
  await page.goto("/login/");
  await page.locator('input[aria-label="Mobile number"], input[aria-label="মোবাইল নম্বর"]').fill("01700000001");
  await page.getByRole("checkbox").check();
  await page.locator(".card button.button.full").first().click();
  await expect(page.locator(".otp-inputs")).toBeVisible();
  await expect(page.getByText(
    /Demo mode: no SMS is sent\. Enter 123456\.|ডেমো মোড: SMS পাঠানো হয় না। 123456 লিখুন।/,
  )).toBeVisible();
  await expect(page.locator(".ui-alert-toast-error")).toHaveCount(0);

  const digits = "123456";
  const inputs = page.locator(".otp-inputs input");
  for (let index = 0; index < digits.length; index += 1) {
    await inputs.nth(index).fill(digits[index]);
  }
  await page.locator(".card button.button.full").last().click();
  await expect(page).toHaveURL(/\/home\/$/);
});
