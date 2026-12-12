import { expect, test, type Page } from "@playwright/test";

async function openWholesalerPortal(page: Page) {
  await page.goto("/home/");
  const localeButton = page.locator(".locale-button");
  if (await localeButton.textContent() !== "বাংলা") await localeButton.click();
  await page.getByRole("button", { name: "Open quick actions" }).click();
  await page.getByRole("link", { name: "Wholesaler", exact: true }).click();
  await expect(page).toHaveURL(/\/wholesaler\/$/);
  await expect(page.getByRole("heading", { name: "Wholesaler portal" })).toBeVisible();
}

async function mockDemoPasswordLogin(page: Page) {
  await page.route("**/auth/password/login", async (route) => {
    const credentials = route.request().postDataJSON() as { email?: string; password?: string };
    const account = [
      { email: "admin@shulobh.local", password: "Demo@123456", role: "admin" },
      { email: "wholesaler1@shulobh.local", password: "Demo@123456", role: "wholesaler" },
    ].find((candidate) =>
      candidate.email === credentials.email && candidate.password === credentials.password,
    );
    if (account) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ access_token: `test-${account.role}-session`, role: account.role }),
      });
      return;
    }
    await route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({
        code: "INVALID_CREDENTIALS",
        message: "Email or password is incorrect.",
        details: {},
      }),
    });
  });
}

async function signInAdmin(page: Page) {
  await mockDemoPasswordLogin(page);
  await page.goto("/admin/");
  const localeButton = page.locator(".locale-button");
  if (await localeButton.textContent() !== "বাংলা") await localeButton.click();
  await page.getByLabel("Admin email address").fill("admin@shulobh.local");
  await page.getByLabel("Password").fill("Demo@123456");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Sign in to admin" }).click();
  await expect(page.getByRole("heading", { name: "Automation inbox" })).toBeVisible();
}

test("household pledge can be delivered with the demo code", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-01T12:00:00+06:00"));
  await page.route("**/auth/otp/send", (route) => route.fulfill({
    status: 202,
    contentType: "application/json",
    body: JSON.stringify({ status: "sent", demo_otp: "123456" }),
  }));
  await page.route("**/auth/otp/verify", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ access_token: "test-session", role: "household" }),
  }));
  await page.goto("/");
  const localeButton = page.locator(".locale-button");
  if (await localeButton.textContent() !== "বাংলা") {
    await localeButton.click();
  }
  await page.getByRole("banner").getByRole("link", { name: "Sign in" }).click();
  await page.getByLabel("Mobile number").fill("01711111111");
  const accountAccessConsent = page.getByRole("checkbox").first();
  await page.getByRole("button", { name: "Send OTP code" }).click();
  await expect(page.locator(".privacy-consent-error")).toBeVisible();
  await accountAccessConsent.check();
  await page.getByRole("button", { name: "Send OTP code" }).click();
  const otp = page.getByRole("group", { name: "6-digit code" });
  await otp.getByLabel("Digit 1 of 6").fill("123456");
  for (let digit = 1; digit <= 6; digit++) {
    await expect(otp.getByLabel(`Digit ${digit} of 6`)).toHaveValue(String(digit));
  }
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/home\/$/);
  const avatar = page.getByRole("link", { name: /Nilufar.*(profile|প্রোফাইল)/ });
  await expect(avatar).toBeVisible();
  await expect(avatar).toHaveText("N");
  const avatarBesideLanguage = await page.locator(".locale-button").evaluate((languageButton, avatarElement) => {
    const languageRight = languageButton.getBoundingClientRect().right;
    return (avatarElement as HTMLElement).getBoundingClientRect().left - languageRight;
  }, await avatar.elementHandle());
  expect(avatarBesideLanguage).toBeGreaterThanOrEqual(0);
  expect(avatarBesideLanguage).toBeLessThanOrEqual(10);
  await page.reload();
  await expect(avatar).toBeVisible();

  await page.getByRole("link", { name: /Join|যোগ দিন/, exact: true }).first().click();
  await expect(page).toHaveURL(/\/campaigns\/mirpur-oil\/$/);
  if (await page.locator(".locale-button").textContent() !== "বাংলা") {
    await page.locator(".locale-button").click();
  }
  await page.getByRole("button", { name: /Join this purchase|এই কেনাকাটায় যোগ দিন/ }).click();
  await expect(page).toHaveURL(/\/campaigns\/mirpur-oil\/join\/$/);
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /Confirm pledge|অঙ্গীকার নিশ্চিত করুন/ }).click();
  await expect(page.getByRole("heading", { name: /Your pledge is recorded|অঙ্গীকার নথিভুক্ত হয়েছে/ })).toBeVisible();
  await page.goto("/orders/");
  await page.getByRole("link", { name: /Order SH-1042/ }).click();
  await expect(page.getByLabel("Delivery code 4729")).toBeVisible();

  await page.goto("/delivery/sign-in/");
  if (await page.locator(".locale-button").textContent() !== "বাংলা") {
    await page.locator(".locale-button").click();
  }
  await page.getByLabel("Mobile number").fill("01711111111");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Show demo OTP" }).click();
  await page.locator(".otp-code-input input").first().fill("123456");
  await page.getByRole("button", { name: "Continue to rider app" }).click();
  await expect(page).toHaveURL(/\/delivery\/$/);
  await page.getByRole("link", { name: "Open ordered stops" }).click();
  await page.getByRole("link", { name: /Open stop 3/ }).click();
  const deliveryCode = page.getByRole("group", { name: "Ask the household for its 4-digit delivery code" });
  for (const [index, digit] of Array.from("4729").entries()) {
    await deliveryCode.getByRole("textbox").nth(index).fill(digit);
  }
  await page.getByRole("button", { name: "Confirm delivery" }).click();
  await expect(page.getByText("Demo code accepted; delivery was marked complete on this screen. Address access controls are not verified.")).toBeVisible();
});

test("order detail separates the delivery code, courier card, and report action", async ({ page }) => {
  await page.evaluate(() => { document.body.style.zoom = ""; });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/orders/SH-1042/");

  const detail = page.locator(".order-detail-card");
  const parts = await Promise.all([
    detail.locator(".card-title").boundingBox(),
    detail.locator(".order-detail-meta").boundingBox(),
    detail.locator(".order-code-instructions").boundingBox(),
    detail.locator(".order-code-boxes").boundingBox(),
    detail.locator(".order-rider-card").boundingBox(),
    detail.locator(".order-report-button").boundingBox(),
  ]);
  expect(parts.every(Boolean)).toBeTruthy();
  for (let index = 1; index < parts.length; index += 1) {
    expect(parts[index]!.y - parts[index - 1]!.y - parts[index - 1]!.height).toBeGreaterThanOrEqual(12);
  }
});

test("household dock highlights the current section and navigates between tabs", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/home/");

  const dock = page.getByRole("navigation", { name: /Household navigation|পরিবারের নেভিগেশন/ });
  const homeTab = dock.getByRole("link", { name: /Home|হোম/, exact: true });
  const ordersTab = dock.getByRole("link", { name: /Orders|অর্ডার/, exact: true });
  await expect(homeTab).toHaveAttribute("aria-current", "page");
  await expect(homeTab.locator(".bottom-nav-dot")).toBeVisible();
  await ordersTab.click();
  await expect(page).toHaveURL(/\/orders\/$/);
  await expect(ordersTab).toHaveAttribute("aria-current", "page");
  await expect(homeTab).not.toHaveAttribute("aria-current", "page");
});

test("household dock shrinks to icons while scrolled and expands at the top", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/profile/");
  const dock = page.locator(".bottom-nav");
  await expect(dock).not.toHaveClass(/is-compact/);
  const expandedBounds = await dock.boundingBox();
  expect(expandedBounds).not.toBeNull();

  await page.evaluate(() => window.scrollTo(0, 600));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(24);
  await expect(dock).toHaveClass(/is-compact/);
  await expect(dock.getByRole("link", { name: /Profile|প্রোফাইল/ })).toBeVisible();
  await expect(dock.locator(".bottom-nav-label").first()).toHaveCSS("position", "absolute");
  await expect.poll(async () => (await dock.boundingBox())?.width ?? 0).toBeLessThan(expandedBounds!.width);
  await expect.poll(async () => (await dock.boundingBox())?.height ?? 0).toBeLessThan(expandedBounds!.height);

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(dock).not.toHaveClass(/is-compact/);
});

test("pledge details align in desktop columns and stack cleanly on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/campaigns/mirpur-oil/join/");

  const layout = page.locator(".pledge-content-grid");
  await expect(layout.getByRole("heading", { name: "Full cost, no surprises" })).toHaveCount(0);
  const quantity = await layout.locator(".pledge-quantity-card").boundingBox();
  const cost = await layout.locator(".pledge-cost-card").boundingBox();
  const delivery = await layout.locator(".pledge-delivery-card").boundingBox();
  const cancelNote = await layout.locator(".pledge-cancel-note").boundingBox();
  const confirm = await layout.locator(".pledge-confirm-button").boundingBox();
  const layoutBounds = await layout.boundingBox();
  expect(quantity).not.toBeNull();
  expect(cost).not.toBeNull();
  expect(delivery).not.toBeNull();
  expect(cancelNote).not.toBeNull();
  expect(confirm).not.toBeNull();
  expect(layoutBounds).not.toBeNull();
  expect(Math.abs(quantity!.y - cost!.y)).toBeLessThanOrEqual(1);
  expect(delivery!.y - quantity!.y - quantity!.height).toBeGreaterThanOrEqual(16);
  expect(cancelNote!.y).toBeGreaterThanOrEqual(cost!.y + cost!.height);
  expect(confirm!.width).toBeCloseTo(layoutBounds!.width, 0);

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileCards = await Promise.all([
    layout.locator(".pledge-quantity-card").boundingBox(),
    layout.locator(".pledge-delivery-card").boundingBox(),
    layout.locator(".pledge-cost-card").boundingBox(),
    layout.locator(".pledge-cancel-note").boundingBox(),
    layout.locator(".pledge-confirm-button").boundingBox(),
  ]);
  expect(mobileCards.every(Boolean)).toBeTruthy();
  expect(mobileCards[0]!.y).toBeLessThan(mobileCards[1]!.y);
  expect(mobileCards[1]!.y).toBeLessThan(mobileCards[2]!.y);
  expect(mobileCards[2]!.y).toBeLessThan(mobileCards[3]!.y);
  expect(mobileCards[3]!.y).toBeLessThan(mobileCards[4]!.y);

  const quantityStepper = layout.locator(".quantity-stepper");
  const iconCenters = await quantityStepper.locator("button").evaluateAll((buttons) =>
    buttons.map((button) => {
      const buttonBounds = button.getBoundingClientRect();
      const iconBounds = button.querySelector("svg")!.getBoundingClientRect();
      return {
        x: Math.abs(buttonBounds.left + buttonBounds.width / 2 - iconBounds.left - iconBounds.width / 2),
        y: Math.abs(buttonBounds.top + buttonBounds.height / 2 - iconBounds.top - iconBounds.height / 2),
      };
    }),
  );
  expect(iconCenters).toHaveLength(2);
  for (const center of iconCenters) {
    expect(center.x).toBeLessThanOrEqual(1);
    expect(center.y).toBeLessThanOrEqual(1);
  }
});

test("quick actions expand from a bottom-right floating action button", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const ariaWarnings: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "warning" && message.text().includes("Blocked aria-hidden")) {
      ariaWarnings.push(message.text());
    }
  });
  await page.goto("/home/");
  if (await page.locator("html").getAttribute("lang") !== "en") {
    await page.locator(".locale-button").click();
  }

  const fab = page.locator(".demo-fab-toggle");
  await expect(fab).toHaveAttribute("aria-label", /Open quick actions|দ্রুত কার্যক্রম খুলুন/);
  await expect(fab.locator(".demo-fab-demo-icon")).toHaveCSS("opacity", "1");
  const fabBounds = await fab.boundingBox();
  const dockBounds = await page.locator(".bottom-nav").boundingBox();
  expect(fabBounds).not.toBeNull();
  expect(dockBounds).not.toBeNull();
  expect(fabBounds!.x + fabBounds!.width).toBeGreaterThan(370);
  expect(fabBounds!.y + fabBounds!.height).toBeLessThan(dockBounds!.y);

  await fab.click();
  await expect(fab).toHaveAttribute("aria-expanded", "true");
  await expect(fab.locator(".demo-fab-close-icon")).toHaveCSS("opacity", "1");
  const actions = page.locator("#demo-fab-menu .demo-fab-action");
  await expect(actions).toHaveCount(4);
  await expect(page.getByRole("button", { name: "Guided tour" })).toBeVisible();
  await expect(page.locator("#demo-fab-menu").getByRole("link", { name: "Frequently asked questions" })).toBeVisible();
  await expect(page.locator("#demo-fab-menu").getByRole("button", { name: "Support chat" })).toBeVisible();
  await expect(page.locator("#demo-fab-menu").getByRole("button", { name: "বাংলায় দেখুন" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(fab).toHaveAttribute("aria-expanded", "false");
  await expect(fab).toBeFocused();

  await fab.click();
  await page.getByRole("button", { name: "Support chat" }).click();
  await expect(page.getByRole("dialog", { name: "How can we help?" })).toBeVisible();
  await expect(page.getByText("Hi! How can we help with your Shulobh purchase today?")).toBeVisible();
  await page.getByRole("button", { name: "5 out of 5 stars" }).click();
  await expect(page.getByText("Thanks for your rating")).toBeVisible();
  await page.keyboard.press("Escape");
  expect(ariaWarnings).toEqual([]);
});

test("header theme toggle animates between moon and sun icons", async ({ page }) => {
  await page.goto("/home/");

  const themeToggle = page.locator(".theme-toggle");
  const currentTheme = await themeToggle.getAttribute("data-theme");
  expect(currentTheme).toMatch(/^(light|dark)$/);
  await expect(themeToggle).toHaveAttribute("role", "switch");
  if (currentTheme === "dark") {
    await themeToggle.click();
  }
  await expect(themeToggle).toHaveAttribute("data-theme", "light");
  await expect(themeToggle).toHaveAttribute("aria-checked", "false");
  await expect(themeToggle.locator(".theme-toggle-sun")).toHaveCSS("opacity", "1");

  await themeToggle.click();
  await expect(themeToggle).toHaveAttribute("data-theme", "dark");
  await expect(themeToggle).toHaveAttribute("aria-checked", "true");
  await expect(themeToggle.locator(".theme-toggle-moon")).toHaveCSS("opacity", "1");
  await expect(themeToggle.locator(".theme-toggle-sun")).toHaveCSS("color", "rgb(6, 19, 11)");
  await expect(themeToggle.locator(".theme-toggle-sun")).toHaveCSS("opacity", "1");
});

test("campaign search offers filtered trending and recent suggestions", async ({ page }) => {
  await page.goto("/home/");
  await page.locator(".locale-button").click();
  const search = page.getByRole("combobox", { name: "Search campaigns" });
  const suggestions = page.getByRole("dialog", { name: "Search suggestions" });
  await search.focus();
  await expect(suggestions.getByRole("heading", { name: "Trending suggestions" })).toBeVisible();
  await search.fill("rice");
  await expect(suggestions.getByRole("button", { name: "Rice", exact: true })).toBeVisible();
  await suggestions.getByRole("checkbox").check();
  await suggestions.getByRole("button", { name: "Rice", exact: true }).click();
  await expect(search).toHaveValue("Rice");

  await search.fill("");
  const recentSection = suggestions.locator(".search-suggestion-section").first();
  await expect(recentSection.getByRole("heading", { name: "Recent searches" })).toBeVisible();
  await expect(recentSection.getByRole("button", { name: "Rice", exact: true })).toBeVisible();
  await suggestions.getByRole("button", { name: "Remove Rice from recent searches" }).click();
  await expect(suggestions.getByRole("heading", { name: "Recent searches" })).toHaveCount(0);

  await search.fill("milk");
  await expect(page.getByRole("button", { name: "Clear search" })).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(search).toHaveValue("");
  await expect(suggestions).toBeVisible();
  await page.getByRole("banner").getByRole("link", { name: /Shulobh/ }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(suggestions).toHaveCount(0);
});

test("landing FAQ expands one answer and View all opens the full FAQ page", async ({ page }) => {
  await page.goto("/");
  const faqSection = page.getByRole("region", { name: "নতুন ক্রেতাদের সাধারণ প্রশ্ন" });
  await expect(faqSection).toBeVisible();
  const firstCard = faqSection.locator(".faq-item").first();
  await firstCard.scrollIntoViewIfNeeded();
  await expect(firstCard).toHaveCSS("opacity", "1");
  const firstQuestion = faqSection.getByRole("button", { name: "সুলভ কী?" });
  const secondQuestion = faqSection.getByRole("button", { name: "সম্মিলিত কেনাকাটা কীভাবে কাজ করে?" });
  await firstQuestion.click();
  await expect(firstQuestion).toHaveAttribute("aria-expanded", "true");
  await expect(faqSection.getByRole("region", { name: "সুলভ কী?" })).toBeVisible();
  await secondQuestion.click();
  await expect(secondQuestion).toHaveAttribute("aria-expanded", "true");
  await expect(firstQuestion).toHaveAttribute("aria-expanded", "false");
  await page.locator(".hero").scrollIntoViewIfNeeded();
  await expect(firstCard).toHaveCSS("opacity", "0");
  await firstCard.scrollIntoViewIfNeeded();
  await expect(firstCard).toHaveCSS("opacity", "1");
  await faqSection.getByRole("link", { name: "সব প্রশ্ন দেখুন" }).click();
  await expect(page).toHaveURL(/\/faq\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "সচরাচর জিজ্ঞাসা" })).toBeVisible();
  const faqCards = page.locator(".faq-page-content .faq-item");
  await expect(faqCards).toHaveCount(27);
  await expect(faqCards.first()).toHaveCSS("opacity", "1");
  await expect(faqCards.first()).toHaveCSS("filter", "none");
  await expect(page.locator(".faq-category-tabs")).toHaveCount(0);
  await page.getByRole("searchbox", { name: "প্রশ্ন খুঁজুন" }).fill("ডেলিভারি কোড");
  await expect(page.locator(".faq-page-content .faq-item")).toHaveCount(2);
  await page.getByRole("button", { name: "খোঁজা মুছুন" }).click();
  const categoryFilter = page.getByRole("button", { name: "বিভাগ বাছাই" });
  await categoryFilter.click();
  await page.getByRole("menuitemradio", { name: "পাইকার" }).click();
  await expect(page.locator(".faq-page-content .faq-item")).toHaveCount(4);
  await categoryFilter.click();
  await page.getByRole("menuitemradio", { name: "সব" }).click();
  await expect(page.locator(".faq-page-content .faq-item")).toHaveCount(27);
  await faqCards.last().evaluate((card) => card.scrollIntoView({ block: "start", behavior: "auto" }));
  await expect(faqCards.last()).toHaveCSS("opacity", "1");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("shared footer presents responsive localized links on public and app pages", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const footer = page.locator("footer.site-footer");
  await expect(footer).toBeVisible();
  await expect(footer.getByRole("link", { name: "সুলভের হোম" })).toHaveAttribute("href", "/");
  await expect(footer.locator(".site-footer-group")).toHaveCount(3);
  await expect(footer.getByRole("link", { name: "সাধারণ প্রশ্ন" })).toHaveAttribute("href", "/faq/");
  await expect(footer.getByRole("link", { name: "গোপনীয়তা" })).toHaveAttribute("href", "/privacy/");
  await expect(footer.getByRole("link", { name: "শর্তাবলি" })).toHaveAttribute("href", "/terms/");
  await expect(footer.getByRole("link", { name: "রিফান্ড" })).toHaveAttribute("href", "/refunds/");
  await expect(footer.locator('a[href="#"]')).toHaveCount(0);
  await expect(footer.locator(".site-footer-disclaimer")).toContainText("নমুনা তথ্য নির্দেশনামূলক");

  const groupColumns = await footer.locator(".site-footer-groups").evaluate((element) =>
    getComputedStyle(element).gridTemplateColumns.split(" ").length,
  );
  expect(groupColumns).toBe(2);

  await page.goto("/home/");
  await expect(page.locator("footer.site-footer")).toBeVisible();
  await expect(page.locator("footer.site-footer").getByRole("link", { name: "ক্রেতার হোম" })).toHaveAttribute("href", "/home/");
});

test("landing delivery scene scrubs, recolors, releases its pin, and cleans up on navigation", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  const stage = page.locator(".hub-delivery-stage");
  const canvas = page.locator(".hub-delivery-canvas canvas");
  const cards = page.locator("[data-journey-step]");
  await expect(stage).toBeVisible();
  await expect(page.locator(".hub-delivery")).toHaveAttribute("data-scroll-ready", "true");
  await expect(canvas).toHaveAttribute("role", "img");
  await expect(page.locator(".hub-delivery-caption")).toHaveCount(0);
  await expect(cards).toHaveCount(4);
  await expect(cards.nth(0)).toHaveAttribute("data-active", "true");

  const initialTheme = await page.locator("html").getAttribute("data-theme");
  await page.locator(".theme-toggle").click();
  const changedTheme = initialTheme === "dark" ? "light" : "dark";
  await expect(canvas).toHaveAttribute("data-theme-mode", changedTheme);

  await stage.scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 1440);
  await expect(cards.nth(2)).toHaveAttribute("data-active", "true");
  const pinnedTop = await stage.evaluate((element) => element.getBoundingClientRect().top);
  expect(Math.abs(pinnedTop - 80)).toBeLessThan(4);

  await page.mouse.wheel(0, 1800);
  await expect(page.locator(".hub-delivery-progress")).toHaveAttribute("aria-valuenow", "100");
  await expect(cards.nth(3)).toHaveAttribute("data-active", "true");
  await expect.poll(() => stage.evaluate((element) => element.getBoundingClientRect().top)).toBeLessThan(0);

  await page.getByRole("link", { name: "সব প্রশ্ন দেখুন" }).click();
  await expect(page).toHaveURL(/\/faq\/$/);
  await expect(page.locator(".hub-delivery-canvas canvas")).toHaveCount(0);
  await page.locator('a[href="/"]').first().click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator(".hub-delivery-canvas canvas")).toHaveCount(1);
});

test("reduced motion keeps the journey static without Lenis or scroll pinning", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expect(page.locator(".hub-delivery-stage")).toBeVisible();
  await expect(page.locator(".hub-delivery-progress")).toHaveAttribute("aria-valuenow", "100");
  await expect(page.locator("[data-journey-step]").nth(3)).toHaveAttribute("data-active", "true");
  await expect(page.locator(".hub-delivery")).not.toHaveAttribute("data-scroll-ready", "true");
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
});

test("landing hex background has eight animated pairs and honors theme and motion preferences", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");

  const hero = page.locator(".hero-hex-background");
  const background = hero.locator(".hex-background");
  await expect(background).toBeVisible();
  const heroWidths = await hero.evaluate((element) => ({
    background: element.getBoundingClientRect().width,
    content: element.querySelector(".hero-content")?.getBoundingClientRect().width ?? 0,
  }));
  expect(heroWidths.background).toBeGreaterThan(heroWidths.content + 200);
  expect(heroWidths.content).toBeLessThanOrEqual(860);
  await expect(background.locator("svg")).toHaveAttribute("viewBox", "0 0 680 290");
  const edgeFade = await background.evaluate((element) => getComputedStyle(element, "::after").backgroundImage);
  expect(edgeFade.match(/linear-gradient/g) ?? []).toHaveLength(2);
  const overlayOrder = await background.locator("svg").evaluate((svg) =>
    Array.from(svg.children).map((child) => child.tagName.toLowerCase()),
  );
  expect(overlayOrder.slice(-2)).toEqual(["ellipse", "ellipse"]);
  await expect(background.locator(".hex-lit")).toHaveCount(16);
  await expect(background.locator(".hex-ring")).toHaveCount(8);
  await expect(background.locator(".hex-lit").first()).toHaveCSS("animation-duration", "7s");

  const initialTheme = await page.locator("html").getAttribute("data-theme");
  const initialBackground = await hero.evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(initialBackground).toBe(initialTheme === "dark" ? "rgb(6, 19, 11)" : "rgb(248, 250, 252)");
  await page.locator(".theme-toggle").click();
  const changedBackground = await hero.evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(changedBackground).not.toBe(initialBackground);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(background.locator(".hex-lit").first()).toHaveCSS("animation-name", "none");
  await expect(background.locator(".hex-lit").first()).toHaveCSS("opacity", "0.12");
  await expect(background.locator(".hex-ring").first()).toHaveCSS("opacity", "0.3");

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(background).toBeHidden();
  await expect(hero).toHaveCSS("background-color", changedBackground);
});

test("suggest product form uses shared field and area-selector components", async ({ page }) => {
  await page.goto("/suggest/");
  await expect(page.getByRole("heading", { name: "পণ্যের প্রস্তাব দিন" })).toBeVisible();
  const formCard = page.locator(".suggest-product-card");
  await page.setViewportSize({ width: 1280, height: 900 });
  const desktopCardLayout = await formCard.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    const mainBounds = element.parentElement!.getBoundingClientRect();
    return {
      width: bounds.width,
      centered: Math.abs((bounds.left + bounds.right) / 2 - (mainBounds.left + mainBounds.right) / 2) < 2,
      columnEnd: getComputedStyle(element).gridColumnEnd,
    };
  });
  expect(desktopCardLayout.width).toBeLessThanOrEqual(680);
  expect(desktopCardLayout.centered).toBe(true);
  expect(desktopCardLayout.columnEnd).toBe("-1");
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileCardWidth = await formCard.evaluate((element) => element.getBoundingClientRect().width);
  const mobileMainWidth = await page.locator("main.mobile-wrap").evaluate((element) => element.getBoundingClientRect().width);
  expect(mobileCardWidth).toBeLessThanOrEqual(mobileMainWidth);
  expect(mobileCardWidth).toBeGreaterThan(mobileMainWidth - 40);
  const formFields = [
    page.locator(".suggest-product-form .floating-input-wrap").nth(0),
    page.locator(".suggest-product-form .floating-input-wrap").nth(1),
    page.locator(".suggest-product-area"),
    page.locator(".suggest-product-image-field"),
    page.getByRole("button", { name: "Send suggestion" }),
  ];
  const fieldBounds = await Promise.all(formFields.map((field) => field.boundingBox()));
  expect(fieldBounds.every(Boolean)).toBe(true);
  const fieldGaps = fieldBounds.slice(1).map((bounds, index) =>
    bounds!.y - fieldBounds[index]!.y - fieldBounds[index]!.height,
  );
  for (const gap of fieldGaps) expect(gap).toBeCloseTo(16, 1);
  await page.getByLabel("Product name").fill("Lentils");
  await page.getByLabel("Pack size").fill("1 kg");
  await expect(page.getByLabel("Product name")).toHaveClass(/floating-input-control/);
  const areaSelector = page.getByRole("button", { name: "সরবরাহের এলাকা" });
  await expect(areaSelector).toHaveText("সরবরাহের এলাকা");
  const productInputBorder = await page.getByLabel("Product name").evaluate((element) => {
    const style = getComputedStyle(element);
    return { width: style.borderTopWidth, color: style.borderTopColor };
  });
  const areaSelectorBorder = await areaSelector.evaluate((element) => {
    const style = getComputedStyle(element);
    return { width: style.borderTopWidth, color: style.borderTopColor };
  });
  expect(areaSelectorBorder).toEqual(productInputBorder);
  await expect(page.locator(".suggest-product-area > .profile-edit-field")).toHaveCount(0);
  const uploadButton = page.getByRole("button", { name: "Upload product image" });
  const uploadBorderBeforeSelection = await uploadButton.evaluate((element) => getComputedStyle(element).borderTopColor);
  const areaBorderColor = await areaSelector.evaluate((element) => getComputedStyle(element).borderTopColor);
  expect(uploadBorderBeforeSelection).toBe(areaBorderColor);
  const uploadWidth = await uploadButton.evaluate((element) => element.getBoundingClientRect().width);
  const formWidth = await page.locator(".suggest-product-image-field").evaluate((element) => element.getBoundingClientRect().width);
  expect(Math.abs(uploadWidth - formWidth)).toBeLessThan(2);
  await areaSelector.click();
  await page.getByRole("option", { name: "মোহাম্মদপুর (নমুনা)" }).click();
  await expect(areaSelector).toContainText("মোহাম্মদপুর (নমুনা)");
  await page.getByLabel("Product image").setInputFiles({
    name: "lentils.png",
    mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a2ioAAAAASUVORK5CYII=", "base64"),
  });
  await expect(page.getByRole("img", { name: "Selected product preview" })).toBeVisible();
  await expect(uploadButton).toHaveClass(/has-image/);
  await expect.poll(() => uploadButton.evaluate((element) => getComputedStyle(element).borderTopColor))
    .not.toBe(uploadBorderBeforeSelection);
  await formCard.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Send suggestion" }).click();
  await expect(page.getByRole("status")).toHaveText("Thanks. Your demo suggestion has been noted on this screen.");
});

test("admin portal requires its own sign-in and exposes spec-driven sections after access", async ({ page }) => {
  await mockDemoPasswordLogin(page);
  await page.goto("/login/");
  const localeButton = page.locator(".locale-button");
  if (await localeButton.textContent() !== "বাংলা") await localeButton.click();
  await expect(page.locator(".auth-entry-card").getByRole("link", { name: /admin/i })).toHaveCount(0);

  await page.goto("/admin/");
  await expect(page).toHaveURL(/\/admin\/$/);
  if (await localeButton.textContent() !== "বাংলা") await localeButton.click();
  await expect(page.getByRole("heading", { name: "Admin sign in" })).toBeVisible();
  await page.goto("/admin/campaigns/");
  await expect(page).toHaveURL(/\/admin\/$/);
  if (await localeButton.textContent() !== "বাংলা") await localeButton.click();
  await expect(page.getByRole("heading", { name: "Admin sign in" })).toBeVisible();
  await expect(page.getByText("Campaign management")).toHaveCount(0);

  const accountAccessConsent = page.getByRole("checkbox");
  await accountAccessConsent.check();
  await page.getByRole("button", { name: "Sign in to admin" }).click();
  await expect(page.locator(".form-error")).toHaveText("Enter the admin email address.");
  await page.getByLabel("Admin email address").fill("not-an-admin@shulobh.local");
  await page.getByRole("button", { name: "Sign in to admin" }).click();
  await expect(page.locator(".form-error")).toHaveText("Enter the password.");
  await page.getByLabel("Password").fill("WrongPassword123");
  await page.getByRole("button", { name: "Sign in to admin" }).click();
  await expect(page.locator(".form-error")).toHaveText("The admin email or password is incorrect.");
  await page.getByLabel("Admin email address").fill("admin@shulobh.local");
  await page.getByLabel("Password").fill("Demo@123456");
  await page.getByRole("button", { name: "Sign in to admin" }).click();
  await expect(page.getByRole("heading", { name: "Automation inbox" })).toBeVisible();
  await expect(page.locator(".admin-portal-nav-link")).toHaveCount(10);
  await expect(page.locator(".header-nav")).toHaveCount(0);
  await expect(page.locator(".header-avatar")).toHaveCount(0);

  await page.getByRole("link", { name: "Verifications", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Wholesaler verification queue" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Delivery staff verification queue" })).toBeVisible();
  await page.getByRole("link", { name: "Impact", exact: true }).click();
  await expect(page.locator(".admin-impact-card")).toHaveCount(5);
  await expect(page.getByText(/Survey results are aggregate-only/)).toBeVisible();
});

test("admin zones, award review, disputes, and campaigns keep deliberate breathing space", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await signInAdmin(page);
  const nav = page.getByRole("navigation", { name: "Admin portal navigation" });
  const gap = async (selector: string, property: "rowGap" | "columnGap", expected: string) => {
    const cssProperty = property === "rowGap" ? "row-gap" : "column-gap";
    const actual = await page.locator(selector).first().evaluate(
      (element, key) => getComputedStyle(element).getPropertyValue(key),
      cssProperty,
    );
    expect(actual).toBe(expected);
  };

  await nav.getByRole("link", { name: "Suggested zones", exact: true }).click();
  await gap(".admin-zones-layout", "rowGap", "24px");
  await gap(".admin-zones-list", "rowGap", "18px");
  await gap(".admin-zone-card", "rowGap", "12px");

  await nav.getByRole("link", { name: "Award review", exact: true }).click();
  await gap(".admin-award-layout", "rowGap", "24px");
  await gap(".admin-award-quote-card", "rowGap", "18px");
  await gap(".admin-award-side", "rowGap", "18px");

  await nav.getByRole("link", { name: "Disputes", exact: true }).click();
  await gap(".admin-dispute-card", "rowGap", "18px");
  await gap(".admin-dispute-actions", "columnGap", "12px");

  await nav.getByRole("link", { name: "Campaigns", exact: true }).click();
  await gap(".admin-campaigns-grid", "rowGap", "18px");
  await gap(".admin-campaign-create", "rowGap", "18px");
  await gap(".admin-campaign-actions", "columnGap", "12px");

  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("admin automation controls have spacing and wrap on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await signInAdmin(page);

  const heading = page.locator(".screen-header");
  const controls = page.locator(".admin-auto-mode-controls");
  const headingBounds = await heading.boundingBox();
  const controlsBounds = await controls.boundingBox();
  expect(headingBounds).not.toBeNull();
  expect(controlsBounds).not.toBeNull();
  expect(controlsBounds!.y - headingBounds!.y - headingBounds!.height).toBeGreaterThanOrEqual(16);
  await expect(heading).toBeVisible();

  await page.setViewportSize({ width: 360, height: 780 });
  const statusBounds = await controls.locator(".pill").boundingBox();
  const buttonBounds = await controls.getByRole("button").boundingBox();
  expect(statusBounds).not.toBeNull();
  expect(buttonBounds).not.toBeNull();
  expect(buttonBounds!.y).toBeGreaterThanOrEqual(statusBounds!.y + statusBounds!.height);
  expect(buttonBounds!.width).toBeGreaterThan(300);
});

test("guided tour dialog stays inside a short mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 220 });
  await page.goto("/");
  const localeButton = page.locator(".locale-button");
  if (await localeButton.textContent() !== "বাংলা") await localeButton.click();
  await page.getByRole("button", { name: "Open quick actions" }).click();
  await page.getByRole("button", { name: "Guided tour" }).click();

  const dialog = page.getByRole("dialog", { name: "See how group buying works" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Explore how it works" })).toHaveAttribute("href", "/faq/");
  const bounds = await dialog.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.y).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(220);
  await dialog.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("heading", { name: "Create your buyer account" })).toBeVisible();
});

test("visitor guided tour explains the signup and sign-in paths", async ({ page }) => {
  await page.goto("/");
  const localeButton = page.locator(".locale-button");
  if (await localeButton.textContent() !== "বাংলা") await localeButton.click();
  await page.getByRole("button", { name: "Open quick actions" }).click();
  await page.getByRole("button", { name: "Guided tour" }).click();

  const visitorSteps = [
    { title: "See how group buying works", href: "/faq/" },
    { title: "Create your buyer account", href: "/signup/" },
    { title: "Join as a wholesaler", href: "/wholesaler/sign-up/" },
    { title: "Join as a delivery rider", href: "/delivery/sign-up/" },
    { title: "Admin accounts are managed internally", href: "/admin/" },
    { title: "Already have an account?", href: "/login/" },
  ];
  for (const [index, step] of visitorSteps.entries()) {
    const dialog = page.getByRole("dialog", { name: step.title });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link")).toHaveAttribute("href", step.href);
    if (index < visitorSteps.length - 1) {
      await dialog.getByRole("button", { name: "Next" }).click();
    }
  }
});

const guidedTourRoleScenarios = [
  { audience: "household", sessionRole: "household", apiRole: "household", title: "Find a campaign near you", href: "/campaigns/" },
  { audience: "entrepreneur", sessionRole: "entrepreneur", apiRole: "micro_entrepreneur", title: "Plan your next bulk purchase", href: "/campaigns/" },
  { audience: "wholesaler", sessionRole: "wholesaler", apiRole: "wholesaler", title: "Get your profile verified", href: "/wholesaler/profile/#wholesaler-verification" },
  { audience: "delivery rider", sessionRole: "delivery_staff", apiRole: "delivery_staff", title: "Start with a careful pickup", href: "/delivery/" },
  { audience: "admin", sessionRole: "admin", apiRole: "admin", title: "Review new business and rider accounts", href: "/admin/verifications/" },
] as const;

for (const scenario of guidedTourRoleScenarios) {
  test(`guided tour opens the ${scenario.audience} workflow`, async ({ page }) => {
    await page.addInitScript(({ sessionRole }) => {
      localStorage.setItem("shulobh-access-token", "guided-tour-test-token");
      localStorage.setItem("shulobh-session-role", sessionRole);
      localStorage.setItem("shulobh-signed-in", "true");
    }, { sessionRole: scenario.sessionRole });
    await page.route("**/auth/me", (route) => route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: 1,
        name: "Guided Tour Tester",
        phone: "01711111111",
        email: "tour@example.test",
        role: scenario.apiRole,
        area_id: 1,
        delivery_address: null,
        map_x: null,
        map_y: null,
      }),
    }));

    const sessionResponse = page.waitForResponse((response) => response.url().includes("/auth/me") && response.ok());
    await page.goto("/");
    await sessionResponse;
    const localeButton = page.locator(".locale-button");
    if (await localeButton.textContent() !== "বাংলা") await localeButton.click();
    await page.getByRole("button", { name: "Open quick actions" }).click();
    await page.getByRole("button", { name: "Guided tour" }).click();

    const dialog = page.getByRole("dialog", { name: scenario.title });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link")).toHaveAttribute("href", scenario.href);
  });
}

test("switching to portal sign-in clears the household OTP notice and inputs", async ({ page }) => {
  await page.route("**/auth/otp/send", (route) =>
    route.fulfill({ status: 200, json: { delivery_mode: "demo" } }),
  );
  await page.route("**/privacy/consents", (route) =>
    route.fulfill({ status: 201, body: "" }),
  );
  await page.goto("/login/");
  if (await page.locator(".locale-button").textContent() !== "বাংলা") {
    await page.locator(".locale-button").click();
  }
  await page.getByLabel("Mobile number").fill("01712345678");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Send OTP code" }).click();
  const otp = page.getByRole("group", { name: "6-digit code" });
  await expect(otp).toBeVisible();
  await otp.getByLabel("Digit 1 of 6").fill("123456");
  await page.getByRole("button", { name: "Resend code" }).click();
  await expect(otp.getByLabel("Digit 1 of 6")).toHaveValue("");
  await expect(page.locator(".ui-alert")).toHaveText("The verification code was resent.");
  await page.getByRole("button", { name: "Wholesaler sign in" }).click();

  await expect(page.getByText(/your code is 123456/i)).toHaveCount(0);
  await expect(page.getByText(/shown on screen instead of SMS/i)).toHaveCount(0);
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
  await expect(page.getByRole("link", { name: "Rider sign in" })).toHaveCount(0);
  await expect(page.getByRole("group", { name: "6-digit code" })).toHaveCount(0);

  await expect(page.getByRole("button", { name: "Use household sign-in" })).toHaveCount(0);
});

test("sign-in page content follows the selected locale across modes", async ({ page }) => {
  await page.route("**/auth/otp/send", (route) =>
    route.fulfill({ status: 200, json: { delivery_mode: "demo" } }),
  );
  await page.route("**/privacy/consents", (route) =>
    route.fulfill({ status: 201, body: "" }),
  );
  await page.goto("/login/");
  const welcome = page.locator("main.mobile-wrap > .card > .eyebrow").first();
  const ensureLocale = async (locale: "bn" | "en") => {
    const switchLabel = locale === "en" ? "বাংলা" : "EN";
    if (await page.locator(".locale-button").textContent() !== switchLabel) {
      await page.locator(".locale-button").click();
    }
  };

  await ensureLocale("bn");
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.getByRole("link", { name: "Shulobh-এ ফিরে যান" })).toBeVisible();
  await expect(page.locator(".auth-logo img").first()).toHaveAttribute("alt", "Shulobh-এর কার্টের প্রতীক");
  await expect(welcome).toHaveText("স্বাগতম");
  await expect(page.getByRole("heading", { name: "সম্মিলিত ক্রয়, সবার সাশ্রয়" })).toBeVisible();
  await expect(page.getByText("যাচাইকৃত মোবাইল নম্বর দিয়ে নিরাপদে সাইন ইন করুন।")).toBeVisible();
  await expect(page.getByLabel("মোবাইল নম্বর")).toBeVisible();
  await expect(page.getByRole("button", { name: "পাইকারি সাইন ইন" })).toBeVisible();
  await expect(page.getByRole("link", { name: "অ্যাকাউন্ট তৈরি করুন" })).toBeVisible();
  await expect(page.getByRole("link", { name: "রাইডার সাইন ইন" })).toBeVisible();
  await expect(page.locator(".auth-entry-card").first()).toContainText("Shulobh-এর সঙ্গে পণ্য সরবরাহ করবেন?");
  await expect(page.locator(".auth-entry-card").last()).toContainText("Shulobh-এর সঙ্গে ডেলিভারি করবেন?");
  await expect(page.locator(".auth-entry-card")).toHaveCount(3);
  await expect(page.locator(".auth-entry-card > svg")).toHaveCount(3);
  await page.getByLabel("মোবাইল নম্বর").fill("01712345678");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "OTP কোড পাঠান" }).click();
  const banglaOtp = page.getByRole("group", { name: "৬ অঙ্কের কোড" });
  await expect(banglaOtp).toBeVisible();
  await expect(banglaOtp.getByLabel("৬ অঙ্কের কোডের ১ নম্বর ঘর")).toBeVisible();
  await expect(page.getByText("ডেমো মোড: SMS পাঠানো হয় না। 123456 লিখুন।")).toBeVisible();
  await page.getByRole("button", { name: "সাইন ইন", exact: true }).click();
  await expect(page.locator(".ui-alert")).toHaveText("সাইন ইন করতে ৬ অঙ্কের যাচাই কোড লিখুন।");

  await page.locator(".locale-button").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(welcome).toHaveText("Welcome back");
  await expect(page.getByRole("link", { name: "Back to Shulobh" })).toBeVisible();
  await expect(page.locator(".auth-logo img").first()).toHaveAttribute("alt", "Shulobh cart mark");
  await expect(page.getByRole("heading", { name: "সম্মিলিত ক্রয়, সবার সাশ্রয়" })).toBeVisible();
  await expect(page.getByText("Sign in securely with your verified mobile number.")).toBeVisible();
  await expect(page.getByLabel("Mobile number")).toBeVisible();
  const englishOtp = page.getByRole("group", { name: "6-digit code" });
  await expect(englishOtp).toBeVisible();
  await expect(englishOtp.getByLabel("Digit 1 of 6")).toBeVisible();
  await expect(page.locator(".ui-alert")).toHaveText("Enter the 6-digit verification code to sign in.");
  await expect(page.getByText("Demo mode: no SMS is sent. Enter 123456.")).toBeVisible();
  await expect(page.getByText("Didn't receive a code?")).toBeVisible();
  await expect(page.getByRole("button", { name: "Wholesaler sign in" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Create an account" })).toBeVisible();
  await expect(page.locator(".auth-entry-card").first()).toContainText("Supply products with Shulobh?");
  await expect(page.locator(".auth-entry-card").last()).toContainText("Deliver with Shulobh?");
  await expect(page.getByRole("button", { name: /Wholesaler or admin/i })).toHaveCount(0);
  await expect(page.locator(".auth-entry-card")).toHaveCount(3);
  await expect(page.locator(".auth-entry-card > svg")).toHaveCount(3);
  await page.getByRole("button", { name: "Wholesaler sign in" }).click();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue as Wholesaler" })).toBeVisible();
  await expect(page.getByText("For local demos, use a seeded wholesaler account documented in the README. The backend verifies your credentials.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Use household sign-in" })).toHaveCount(0);

  await ensureLocale("bn");
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.getByLabel("ইমেইল ঠিকানা")).toBeVisible();
  await expect(page.getByLabel("পাসওয়ার্ড")).toBeVisible();
  await expect(page.getByRole("button", { name: "পাইকার হিসেবে চালিয়ে যান" })).toBeVisible();
  await expect(page.getByRole("button", { name: "পরিবারের সাইন-ইন ব্যবহার করুন" })).toHaveCount(0);
});

test("wholesaler email sign-in validates input and opens the demo portal", async ({ page }) => {
  await mockDemoPasswordLogin(page);
  await page.goto("/login/");
  if (await page.locator(".locale-button").textContent() !== "বাংলা") {
    await page.locator(".locale-button").click();
  }
  await page.getByRole("button", { name: "Wholesaler sign in" }).click();

  const email = page.getByLabel("Email address");
  const password = page.getByLabel("Password");
  const submit = page.getByRole("button", { name: "Continue as Wholesaler" });
  await page.getByRole("checkbox").check();
  await email.fill("not-an-email");
  await password.fill("demo-password");
  await submit.click();
  const validationAlert = page.locator(".wholesaler-signin-form .ui-alert");
  await expect(validationAlert).toContainText("Enter a valid email address.");

  await email.fill("wholesaler1@shulobh.local");
  await password.fill(" ");
  await submit.click();
  await expect(validationAlert).toContainText("Enter a password to continue.");

  await password.fill("WrongPassword123");
  await submit.click();
  await expect(validationAlert).toContainText("The email or password is incorrect.");

  await password.fill("Demo@123456");
  await submit.click();
  await expect(page).toHaveURL(/\/wholesaler\/$/);
});

test("wholesaler signup creates a pending local profile after demo mobile verification", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/login/");
  if (await page.locator("html").getAttribute("lang") !== "bn") {
    await page.locator(".locale-button").click();
  }
  await page.getByRole("button", { name: "পাইকারি সাইন ইন" }).click();
  await page.getByRole("link", { name: "পাইকারি অ্যাকাউন্ট তৈরি করুন" }).click();
  await expect(page).toHaveURL(/\/wholesaler\/sign-up\/$/);
  await expect(page.getByRole("heading", { name: "পাইকারি অ্যাকাউন্ট তৈরি করুন" })).toBeVisible();
  await expect(page.getByLabel("ব্যবসার নাম")).toBeVisible();
  await expect(page.locator(".wholesaler-line-drawing")).toBeVisible();
  await page.locator(".locale-button").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  const signupSteps = page.getByRole("list", { name: "Wholesaler signup steps" });
  await expect(signupSteps.getByRole("button", { name: "Business details · Current" })).toHaveAttribute("aria-current", "step");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  const businessName = page.getByLabel("Business name");
  const continueButton = page.getByRole("button", { name: "Continue to mobile verification" });
  const consent = page.getByRole("checkbox", { name: /creating and verifying my account/ });
  await expect(page.getByLabel("Password")).toHaveCount(0);
  await expect(page.getByLabel("Confirm password")).toHaveCount(0);
  await expect(consent).not.toBeChecked();
  await continueButton.click();
  await expect(page.locator(".privacy-consent-error")).toHaveText("Please give consent before submitting this form.");
  await consent.check();
  await continueButton.click();
  await expect(businessName).toHaveAttribute("aria-invalid", "true");
  await expect(businessName.locator("..").getByRole("alert")).toHaveText("This field is required.");
  await businessName.fill("New Demo Wholesale");
  await expect(businessName).not.toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("Contact person").fill("Demo Contact");
  await page.getByLabel("Email address").fill("not-an-email");
  await page.getByLabel("Phone number").fill("01711112222");
  await page.getByLabel("Shop or unit number").fill("Shop 14");
  await page.getByLabel("Street, market, or landmark").fill("Central Market, Road 2");
  await page.getByRole("button", { name: "Service area" }).click();
  await page.getByRole("option", { name: "Mirpur 10" }).click();
  await continueButton.click();
  const error = page.locator(".wholesaler-signup-card [role=alert]");
  await expect(error).toContainText("Enter a valid email address.");

  await page.getByLabel("Email address").fill("supplier@example.test");
  await continueButton.click();

  const otpSection = page.getByRole("region", { name: "Mobile verification" });
  await expect(signupSteps.getByRole("button", { name: "Verify mobile · Current" })).toHaveAttribute("aria-current", "step");
  await expect(otpSection).toContainText("Demo only: no SMS is sent. Enter 123456.");
  await otpSection.locator(".otp-code-input input").first().fill("000000");
  await page.getByRole("button", { name: "Verify and create demo account" }).click();
  await expect(error).toContainText("That demo code is incorrect. Enter 123456.");
  await otpSection.locator(".otp-code-input input").first().fill("123456");
  await page.getByRole("button", { name: "Verify and create demo account" }).click();

  await expect(page.getByRole("heading", { name: "Demo account created" })).toBeVisible();
  await page.getByRole("link", { name: "Open profile verification" }).click();
  const profile = page.locator(".wholesaler-profile-summary");
  await expect(profile).toContainText("New Demo Wholesale");
  await expect(profile).toContainText("Demo Contact");
  await expect(profile).toContainText("supplier@example.test");
  await expect(page.locator("#wholesaler-verification .wholesaler-document-item[data-document-status='not-submitted']")).toHaveCount(3);
});

test("cookie preferences can be rejected, reopened, and accepted", async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem("shulobh-cookie-consent"));
  await page.goto("/");
  if (await page.locator("html").getAttribute("lang") !== "en") {
    await page.locator(".locale-button").click();
  }
  const panel = page.getByRole("dialog", { name: "Privacy and cookie preferences" });
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "Reject optional cookies" }).click();
  await expect(panel).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("shulobh-cookie-consent"))).toBe("rejected");

  await page.locator(".site-footer-cookie-settings").click();
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "Accept optional cookies" }).click();
  await expect(panel).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("shulobh-cookie-consent"))).toBe("accepted");
});

test("cookie preference layout stays inside narrow viewports", async ({ page }) => {
  await page.setViewportSize({ width: 737, height: 600 });
  await page.addInitScript(() => localStorage.removeItem("shulobh-cookie-consent"));
  await page.goto("/");

  const panel = page.locator(".cookie-consent-panel");
  await expect(panel).toBeVisible();
  for (const width of [737, 390]) {
    await page.setViewportSize({ width, height: 600 });
    const bounds = await panel.evaluate((element) => {
      const panelRect = element.getBoundingClientRect();
      const copyRect = element.querySelector(".cookie-consent-copy")!.getBoundingClientRect();
      const actionsRect = element.querySelector(".cookie-consent-actions")!.getBoundingClientRect();
      const buttons = Array.from(element.querySelectorAll("button")).map((button) => {
        const rect = button.getBoundingClientRect();
        return { left: rect.left, right: rect.right };
      });
      return {
        left: panelRect.left,
        right: panelRect.right,
        copyBottom: copyRect.bottom,
        actionsTop: actionsRect.top,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
        buttons,
      };
    });

    expect(bounds.left).toBeGreaterThanOrEqual(0);
    expect(bounds.right).toBeLessThanOrEqual(width);
    expect(bounds.scrollWidth).toBeLessThanOrEqual(bounds.clientWidth);
    expect(bounds.actionsTop).toBeGreaterThanOrEqual(bounds.copyBottom);
    for (const button of bounds.buttons) {
      expect(button.left).toBeGreaterThanOrEqual(bounds.left);
      expect(button.right).toBeLessThanOrEqual(bounds.right);
    }
  }
});

test("public compliance pages show draft status and supplied business details", async ({ page }) => {
  await page.goto("/privacy/");
  if (await page.locator(".locale-button").textContent() !== "বাংলা") {
    await page.locator(".locale-button").click();
  }
  await expect(page.getByRole("heading", { name: "Privacy Policy" })).toBeVisible();
  await expect(page.locator(".compliance-draft-notice")).toBeVisible();
  await expect(page.getByRole("link", { name: "support.shulobh@gmail.com" })).toHaveAttribute(
    "href",
    "mailto:support.shulobh@gmail.com",
  );
  await expect(page.locator(".compliance-placeholder").first()).toContainText("PLACEHOLDER");

  await page.goto("/terms/#prices-orders-payment");
  await expect(page.locator("#prices-orders-payment")).toBeVisible();
  await page.goto("/contact/");
  await expect(page.locator(".contact-grievance-card")).toBeVisible();
  const grievanceEmail = page.getByRole("link", { name: "m.rafiulhasan.dev@gmail.com" });
  await expect(grievanceEmail).toHaveAttribute(
    "href",
    "mailto:m.rafiulhasan.dev@gmail.com",
  );
  const underlineWidths = await grievanceEmail.evaluate((element) => ({
    textWidth: Number.parseFloat(getComputedStyle(element).width),
    underlineWidth: Number.parseFloat(getComputedStyle(element, "::after").width),
  }));
  expect(Math.abs(underlineWidths.textWidth - underlineWidths.underlineWidth)).toBeLessThan(1);
  const initialUnderline = await grievanceEmail.evaluate((element) =>
    getComputedStyle(element, "::after").transform,
  );
  await grievanceEmail.hover();
  await expect(grievanceEmail).toHaveCSS("text-decoration-line", "none");
  await expect.poll(() =>
    grievanceEmail.evaluate((element) => getComputedStyle(element, "::after").transform),
  ).not.toBe(initialUnderline);
});

test("wholesaler forgot-password flow validates email and confirms the demo request", async ({ page }) => {
  await page.goto("/login/");
  if (await page.locator(".locale-button").textContent() !== "বাংলা") {
    await page.locator(".locale-button").click();
  }
  await page.getByRole("button", { name: "Wholesaler sign in" }).click();
  const forgotLink = page.getByRole("link", { name: "Forgot password?" });
  const continueButton = page.getByRole("button", { name: "Continue as Wholesaler" });
  const linkButtonGap = await continueButton.evaluate((button, linkElement) =>
    button.getBoundingClientRect().top - (linkElement as HTMLElement).getBoundingClientRect().bottom,
    await forgotLink.elementHandle(),
  );
  expect(linkButtonGap).toBeGreaterThanOrEqual(16);
  await forgotLink.click();
  await expect(page).toHaveURL(/\/wholesaler\/forgot-password\/$/);

  const email = page.getByLabel("Email address");
  const consent = page.getByRole("checkbox");
  await email.fill("not-an-email");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.locator(".privacy-consent-error")).toBeVisible();
  await consent.check();
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.locator("#forgot-email-error")).toContainText("valid email address");

  await email.fill("supplier@example.com");
  const submit = page.locator(".forgot-password-card form button[type=submit]");
  await submit.click();
  await expect(submit).toBeDisabled();
  await expect(submit).toContainText("Sending");
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible({ timeout: 5000 });
  await expect(page.getByText("This prototype does not send reset emails.")).toBeVisible();
  await page.getByRole("link", { name: "Back to login" }).click();
  await expect(page).toHaveURL(/\/login\/$/);
});

test("wholesaler profile edits persist across portal navigation and follow the selected locale", async ({ page }) => {
  await openWholesalerPortal(page);
  const localeButton = page.locator(".locale-button");
  await localeButton.hover();
  await expect(page.getByRole("tooltip", { name: "Switch language" })).toBeVisible();
  await page.mouse.move(12, 240);
  await expect(page.getByRole("tooltip", { name: "Switch language" })).toHaveCount(0);

  const themeToggle = page.locator(".theme-toggle");
  await themeToggle.click();
  await expect(themeToggle).toBeFocused();
  await expect(page.getByRole("tooltip", { name: "Switch theme" })).toBeVisible();
  await page.mouse.move(12, 240);
  await expect(page.getByRole("tooltip", { name: "Switch theme" })).toHaveCount(0);

  const wholesalerAvatar = page.getByRole("link", { name: "Demo Wholesale B's profile" });
  await expect(wholesalerAvatar).toBeVisible();
  await expect(wholesalerAvatar.locator("[data-verified='true']")).toBeVisible();
  await expect(wholesalerAvatar.getByText("Verified wholesaler")).toBeAttached();
  const avatarBounds = await wholesalerAvatar.locator(".verified-avatar").boundingBox();
  const badgeBounds = await wholesalerAvatar.locator(".verified-avatar-badge").boundingBox();
  expect(avatarBounds).not.toBeNull();
  expect(badgeBounds).not.toBeNull();
  if (!avatarBounds || !badgeBounds) throw new Error("The wholesaler avatar badge should be measurable.");
  expect(badgeBounds.y).toBeGreaterThan(avatarBounds.y + avatarBounds.height / 2);
  await wholesalerAvatar.hover();
  const profileTooltip = page.getByRole("tooltip", { name: "Profile" });
  await expect(profileTooltip).toBeVisible();
  const tooltipBounds = await profileTooltip.boundingBox();
  expect(tooltipBounds).not.toBeNull();
  if (!tooltipBounds) throw new Error("The profile tooltip should be measurable.");
  expect(tooltipBounds.y).toBeGreaterThanOrEqual(avatarBounds.y + avatarBounds.height);

  const navigation = page.getByRole("navigation", { name: "Wholesaler portal navigation" });
  await expect(navigation).toHaveClass(/bottom-nav/);
  await expect(navigation.getByRole("link")).toHaveText(["Overview", "Orders", "Statements", "Insights", "Profile"]);
  await expect(navigation.getByRole("link", { name: "Verification" })).toHaveCount(0);
  await expect(page.locator(".wholesaler-verification-alert")).toHaveCount(0);
  await expect(page.locator(".wholesaler-metrics > .card")).toHaveCount(2);
  await wholesalerAvatar.click();
  await expect(page).toHaveURL(/\/wholesaler\/profile\/$/);
  let verificationSection = page.locator("#wholesaler-verification");
  await expect(verificationSection.getByRole("heading", { name: "Business documents" })).toBeVisible();
  await expect(verificationSection.getByRole("checkbox")).toHaveCount(0);
  const documentProgress = verificationSection.getByRole("progressbar", { name: "Document review progress" });
  await expect(documentProgress).toHaveCount(0);
  await expect(verificationSection.getByText("3 of 3 documents complete")).toHaveCount(0);
  await expect(verificationSection.locator(".wholesaler-document-item[data-document-status='done']")).toHaveCount(3);
  await expect(verificationSection.locator(".wholesaler-document-upload-trigger")).toHaveCount(0);
  await page.getByRole("button", { name: "Request changes" }).click();
  await expect(documentProgress).toHaveAttribute("aria-valuenow", "0");
  await expect(verificationSection.locator(".wholesaler-document-item[data-document-status='not-submitted']")).toHaveCount(3);
  await expect(verificationSection.locator(".wholesaler-document-upload-trigger")).toHaveCount(3);
  await expect(verificationSection.locator(".verification-status-badge")).toHaveCount(0);
  await expect(wholesalerAvatar.locator("[data-verified='false']")).toBeVisible();
  await expect(wholesalerAvatar.getByText("Wholesaler verification needs changes")).toHaveCount(0);

  await page.locator(".wholesaler-bottom-nav a[href='/wholesaler/']").click();
  await expect(page).toHaveURL(/\/wholesaler\/$/);
  const verificationAlert = page.locator(".wholesaler-verification-alert");
  await expect(verificationAlert).toContainText("Your business documents need verification.");
  await expect(page.locator(".wholesaler-metrics > .card")).toHaveCount(2);
  await verificationAlert.getByRole("link", { name: "Review verification" }).click();
  await expect(page).toHaveURL(/\/wholesaler\/profile\/#wholesaler-verification$/);
  verificationSection = page.locator("#wholesaler-verification");

  await page.setViewportSize({ width: 293, height: 844 });
  const tradeLicenceRow = verificationSection.locator('[data-document-key="tradeLicence"]');
  await tradeLicenceRow.locator(".wholesaler-document-upload-trigger").click();
  const tradeLicencePopover = page.getByRole("dialog", { name: "Upload Trade licence · demo placeholder" });
  await expect(tradeLicencePopover).toBeVisible();
  const popoverBounds = await tradeLicencePopover.boundingBox();
  expect(popoverBounds).not.toBeNull();
  if (!popoverBounds) throw new Error("The document upload popover should be measurable.");
  expect(popoverBounds.x).toBeGreaterThanOrEqual(0);
  expect(popoverBounds.y).toBeGreaterThanOrEqual(0);
  expect(popoverBounds.x + popoverBounds.width).toBeLessThanOrEqual(293);
  expect(popoverBounds.y + popoverBounds.height).toBeLessThanOrEqual(844);
  const uploadDropzone = tradeLicencePopover.getByRole("button", { name: /Drag files for Trade licence/ });
  await uploadDropzone.dispatchEvent("dragenter");
  await expect(uploadDropzone).toHaveClass(/is-dragging/);
  await uploadDropzone.dispatchEvent("dragleave", { relatedTarget: null });
  await expect(uploadDropzone).not.toHaveClass(/is-dragging/);
  await uploadDropzone.evaluate((element) => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File(["demo document"], "misc-file.bin", { type: "application/octet-stream" }));
    element.dispatchEvent(new DragEvent("drop", { dataTransfer, bubbles: true, cancelable: true }));
  });
  const genericUpload = tradeLicencePopover.locator('.wholesaler-upload-file[data-upload-file="misc-file.bin"]');
  await expect(genericUpload.locator(".wholesaler-upload-file-icon")).toHaveClass(/is-generic/);
  await expect(tradeLicenceRow).toHaveAttribute("data-document-status", "in-progress");
  await expect(tradeLicenceRow.locator(".wholesaler-document-upload-trigger")).toHaveCount(0);
  await expect(genericUpload).toHaveAttribute("data-upload-status", "done", { timeout: 5000 });
  await expect(genericUpload.locator(".wholesaler-upload-complete-icon")).toBeVisible();
  await expect(tradeLicenceRow).toHaveAttribute("data-document-status", "done");
  await expect(tradeLicenceRow.locator(".wholesaler-document-upload-trigger")).toHaveCount(0);
  await expect(tradeLicencePopover).toHaveCount(0);
  await expect(documentProgress).toHaveAttribute("aria-valuenow", "1");

  const taxIdentificationRow = verificationSection.locator('[data-document-key="taxIdentification"]');
  await taxIdentificationRow.locator(".wholesaler-document-upload-trigger").click();
  const taxIdentificationPopover = page.getByRole("dialog", { name: "Upload Tax identification · demo placeholder" });
  await taxIdentificationPopover.getByLabel("Upload Tax identification · demo placeholder").setInputFiles([
    { name: "trade-license.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(3072) },
    { name: "shop-front.png", mimeType: "image/png", buffer: Buffer.alloc(2048) },
  ]);
  const pdfUpload = taxIdentificationPopover.locator('.wholesaler-upload-file[data-upload-file="trade-license.pdf"]');
  const imageUpload = taxIdentificationPopover.locator('.wholesaler-upload-file[data-upload-file="shop-front.png"]');
  await expect(pdfUpload).toHaveAttribute("data-upload-status", "uploading");
  await expect(imageUpload).toHaveAttribute("data-upload-status", "uploading");
  await expect(pdfUpload.locator(".wholesaler-upload-file-icon")).toHaveClass(/is-document/);
  await expect(imageUpload.locator(".wholesaler-upload-file-icon")).toHaveClass(/is-image/);
  await expect(pdfUpload).toContainText("3.0 KB");
  await taxIdentificationPopover.getByRole("button", { name: "Remove trade-license.pdf" }).click();
  await expect(pdfUpload).toHaveCount(0);
  await expect(imageUpload).toHaveAttribute("data-upload-status", "done", { timeout: 5000 });
  await expect(imageUpload.locator(".wholesaler-upload-complete-icon")).toBeVisible();
  await expect(taxIdentificationRow).toHaveAttribute("data-document-status", "done");
  await expect(taxIdentificationRow.locator(".wholesaler-document-upload-trigger")).toHaveCount(0);
  await expect(taxIdentificationPopover).toHaveCount(0);
  await expect(documentProgress).toHaveAttribute("aria-valuenow", "2");

  const qualityDeclarationRow = verificationSection.locator('[data-document-key="qualityDeclaration"]');
  await qualityDeclarationRow.locator(".wholesaler-document-upload-trigger").click();
  const qualityDeclarationPopover = page.getByRole("dialog", { name: "Upload Quality and packaging declaration" });
  const qualityFileInput = qualityDeclarationPopover.getByLabel("Upload Quality and packaging declaration");
  await qualityFileInput.setInputFiles([
    { name: "quality-certificate.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(1024) },
  ]);
  await expect(qualityDeclarationRow).toHaveAttribute("data-document-status", "in-progress");
  await expect(qualityDeclarationRow.locator(".wholesaler-document-upload-trigger")).toHaveCount(0);
  await qualityDeclarationPopover.getByRole("button", { name: "Remove quality-certificate.pdf" }).click();
  await expect(qualityDeclarationRow).toHaveAttribute("data-document-status", "cancelled");
  await expect(qualityDeclarationRow.getByText("Cancelled")).toBeVisible();
  await expect(qualityDeclarationRow.locator(".wholesaler-document-upload-trigger")).toHaveCount(0);
  await qualityFileInput.setInputFiles([
    { name: "quality-certificate.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(1024) },
  ]);
  await expect(qualityDeclarationRow).toHaveAttribute("data-document-status", "in-progress");
  await expect(
    qualityDeclarationPopover.locator('.wholesaler-upload-file[data-upload-file="quality-certificate.pdf"]'),
  ).toHaveAttribute("data-upload-status", "done", { timeout: 5000 });
  await expect(qualityDeclarationRow).toHaveAttribute("data-document-status", "done");
  await expect(qualityDeclarationPopover).toHaveCount(0);
  await expect(documentProgress).toHaveCount(0);
  await expect(verificationSection.getByText("3 of 3 documents complete")).toHaveCount(0);
  await expect(verificationSection.locator(".wholesaler-document-item[data-document-status='done']")).toHaveCount(3);
  await expect(verificationSection.locator(".wholesaler-document-upload-trigger")).toHaveCount(0);
  await page.setViewportSize({ width: 1280, height: 900 });

  await page.getByRole("button", { name: "Mark demo verified" }).click();
  await expect(documentProgress).toHaveCount(0);
  await expect(verificationSection.locator(".wholesaler-document-item[data-document-status='done']")).toHaveCount(3);
  await expect(wholesalerAvatar.locator("[data-verified='true']")).toBeVisible();
  await expect(wholesalerAvatar.getByText("Verified wholesaler")).toBeAttached();

  await page.getByRole("button", { name: "Edit profile" }).click();
  const editor = page.getByRole("dialog", { name: "Edit business details" });
  await expect(editor).toBeVisible();
  await expect(editor.locator(".wholesaler-service-area-field > span")).toHaveCount(0);
  await expect(editor.getByRole("button", { name: "Service area" })).toBeVisible();
  const mapHelp = editor.locator(".map-picker-help");
  const mapTrigger = editor.getByRole("button", { name: "Choose a location on map" });
  await expect(mapTrigger).toHaveAttribute("aria-expanded", "false");
  const collapsedMapColors = await mapTrigger.evaluate((element) => ({
    border: getComputedStyle(element).borderTopColor,
    text: getComputedStyle(element.querySelector(".map-picker-toggle-content")!).color,
  }));
  const areaBorderColor = await editor.locator(".searchable-area-trigger").evaluate(
    (element) => getComputedStyle(element).borderTopColor,
  );
  expect(collapsedMapColors.border).toBe(areaBorderColor);
  const mapHelpBounds = await mapHelp.boundingBox();
  const mapTriggerBounds = await mapTrigger.boundingBox();
  expect(mapHelpBounds).not.toBeNull();
  expect(mapTriggerBounds).not.toBeNull();
  expect(mapHelpBounds!.y).toBeGreaterThanOrEqual(mapTriggerBounds!.y + mapTriggerBounds!.height - 1);
  await expect(mapHelp).toHaveCSS("font-size", "10px");
  await expect(mapTrigger).toHaveCSS("border-radius", "16px");
  await expect(editor.locator(".profile-map-picker")).toHaveCSS("row-gap", "8px");
  const editorFieldsFit = await editor.locator(".wholesaler-profile-edit-fields").evaluate((element) =>
    element.scrollWidth <= element.clientWidth,
  );
  expect(editorFieldsFit).toBe(true);
  const serviceAreaBounds = await editor.locator(".wholesaler-service-area-field .searchable-area-trigger").boundingBox();
  const serviceMapBounds = await editor.locator(".map-picker-toggle").boundingBox();
  expect(serviceAreaBounds).not.toBeNull();
  expect(serviceMapBounds).not.toBeNull();
  expect(Math.abs(serviceAreaBounds!.y - serviceMapBounds!.y)).toBeLessThan(4);
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileLocationColumns = await editor.locator(".wholesaler-profile-location-row").evaluate((element) =>
    getComputedStyle(element).gridTemplateColumns.split(" ").length,
  );
  expect(mobileLocationColumns).toBe(1);
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(editor.getByLabel("Business name")).toBeVisible();
  await editor.getByLabel("Business name").fill("Updated Demo Wholesale");
  await expect(editor.locator(".wholesaler-profile-edit-preview")).toContainText("Updated Demo Wholesale");
  await editor.getByLabel("Contact person").fill("Demo Contact");
  await editor.getByLabel("Phone number").fill("01234567890");
  await editor.getByLabel("Email address").fill("contact@example.com");
  await editor.getByLabel("Shop or unit number").fill("Unit 12");
  await editor.getByLabel("Street, market, or landmark").fill("Demo Market Road");
  const serviceArea = editor.getByRole("button", { name: "Service area" });
  await serviceArea.click();
  await editor.getByRole("searchbox", { name: "Search delivery areas" }).fill("Mohammadpur");
  await editor.getByRole("option", { name: "Mohammadpur" }).click();
  const serviceMap = page.getByRole("button", {
    name: "Illustrative map of Mohammadpur. Select a point to mark this business's service location.",
  });
  const editorBodyHeightBeforeMap = await editor.locator(".wholesaler-profile-edit-body").evaluate(
    (element) => element.scrollHeight,
  );
  await mapTrigger.click();
  await expect(mapTrigger).toHaveAttribute("aria-expanded", "true");
  const expandedMapColors = await mapTrigger.evaluate((element) => ({
    border: getComputedStyle(element).borderTopColor,
    text: getComputedStyle(element.querySelector(".map-picker-toggle-content")!).color,
  }));
  expect(expandedMapColors.border).not.toBe(collapsedMapColors.border);
  expect(expandedMapColors.text).not.toBe(collapsedMapColors.text);
  await expect(page.locator(".map-picker-popover")).toBeVisible();
  const editorBodyHeightWithMap = await editor.locator(".wholesaler-profile-edit-body").evaluate(
    (element) => element.scrollHeight,
  );
  expect(Math.abs(editorBodyHeightWithMap - editorBodyHeightBeforeMap)).toBeLessThanOrEqual(8);
  await serviceMap.click({ position: { x: 120, y: 80 } });
  await expect(page.locator(".profile-map-marker")).toBeVisible();
  await expect(mapTrigger.locator(".map-picker-toggle-content > svg")).toHaveCount(1);
  await expect(editor.getByLabel("Street, market, or landmark")).toHaveValue(
    "Map pin near Mohammadpur (demo)",
  );
  await expect(page.getByRole("button", { name: "Close map" })).toBeVisible();
  await page.getByRole("button", { name: "Close map" }).click();
  await expect(mapTrigger).toHaveAttribute("aria-expanded", "false");
  await expect.poll(() => mapTrigger.evaluate((element) => getComputedStyle(element).borderTopColor))
    .toBe(collapsedMapColors.border);
  await expect.poll(() => mapTrigger.evaluate(
    (element) => getComputedStyle(element.querySelector(".map-picker-toggle-content")!).color,
  )).toBe(collapsedMapColors.text);
  await expect(page.locator(".profile-map-canvas")).toHaveCount(0);
  const reopenMap = editor.getByRole("button", { name: "Choose a location on map" });
  await expect(reopenMap).toHaveAttribute("aria-expanded", "false");
  await reopenMap.click();
  await expect(page.locator(".profile-map-marker")).toBeVisible();
  await expect(editor.locator(".wholesaler-profile-edit-preview")).toContainText(
    "Map pin near Mohammadpur (demo)",
  );
  await page.setViewportSize({ width: 1071, height: 753 });
  const footerInViewport = await editor.locator(".profile-edit-footer").evaluate(
    (element) => element.getBoundingClientRect().bottom <= innerHeight,
  );
  expect(footerInViewport).toBe(true);
  const mapInViewport = await page.locator(".profile-map-canvas").evaluate(
    (element) => element.getBoundingClientRect().bottom <= innerHeight,
  );
  expect(mapInViewport).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.locator(".map-picker-popover").evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return bounds.left >= 0 && bounds.right <= innerWidth && bounds.top >= 0 && bounds.bottom <= innerHeight;
  })).toBe(true);
  await page.setViewportSize({ width: 1280, height: 900 });
  await serviceArea.click();
  await editor.getByRole("option", { name: "Mirpur 10" }).click();
  await expect(page.locator(".profile-map-marker")).toHaveCount(0);
  await expect(editor.getByLabel("Street, market, or landmark")).toHaveValue("");
  await serviceArea.click();
  await editor.getByRole("option", { name: "Mohammadpur" }).click();
  await editor.getByRole("button", { name: "Choose a location on map" }).click();
  await serviceMap.click({ position: { x: 140, y: 90 } });
  await expect(page.locator(".profile-map-marker")).toBeVisible();
  await expect(editor.getByLabel("Street, market, or landmark")).toHaveValue(
    "Map pin near Mohammadpur (demo)",
  );
  const saveButton = editor.getByRole("button", { name: "Save profile" });
  await saveButton.click();
  await expect(saveButton).toHaveAttribute("data-save-status", "loading");

  await expect(page.getByRole("status")).toHaveText("Profile saved in this demo.");
  await expect(editor).toBeHidden();
  await expect(page.getByText("Updated Demo Wholesale", { exact: true })).toBeVisible();
  await expect(page.getByText(
    "Unit 12, Map pin near Mohammadpur (demo), Mohammadpur",
  )).toBeVisible();
  await page.getByRole("button", { name: "Edit profile" }).click();
  const reopenedEditor = page.getByRole("dialog", { name: "Edit business details" });
  await reopenedEditor.getByRole("button", { name: "Choose a location on map" }).click();
  await expect(page.locator(".profile-map-marker")).toBeVisible();
  await reopenedEditor.getByRole("button", { name: "Close profile editor" }).click();
  await navigation.getByRole("link", { name: "Overview" }).click();
  await navigation.getByRole("link", { name: "Profile" }).click();
  await expect(page.getByText("Updated Demo Wholesale", { exact: true })).toBeVisible();
  await expect(page.getByText("Demo Contact", { exact: true })).toBeVisible();

  await page.locator(".locale-button").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  await expect(page.getByRole("heading", { name: "পাইকারি ব্যবসার প্রোফাইল" })).toBeVisible();
  const banglaNavigation = page.getByRole("navigation", { name: "পাইকার পোর্টাল নেভিগেশন" });
  await expect(banglaNavigation.getByRole("link")).toHaveText(["সারসংক্ষেপ", "অর্ডার", "বিক্রয় বিবরণী", "ইনসাইট", "প্রোফাইল"]);
  await expect(page.getByText("Updated Demo Wholesale", { exact: true })).toBeVisible();

  await expect(page.getByText("Demo Wholesale B", { exact: true })).toBeVisible();
  await expect(page.getByText("Demo Supplier", { exact: true })).toBeVisible();

  await page.goto("/wholesaler/verification/");
  await expect(page).toHaveURL(/\/wholesaler\/profile\/#wholesaler-verification$/);
  await expect(page.locator("#wholesaler-verification")).toBeVisible();
});

test("signed-in profile avatar keeps its circular shape on narrow mobile screens", async ({ page }) => {
  await page.goto("/home/");
  await page.goto("/home/");
  await expect(page.locator(".header-avatar")).toBeVisible();
  await page.setViewportSize({ width: 293, height: 844 });

  const avatar = page.locator(".header-avatar");
  const bounds = await avatar.boundingBox();
  expect(bounds).not.toBeNull();
  if (!bounds) throw new Error("The signed-in profile avatar should be measurable.");
  expect(bounds.width).toBe(42);
  expect(bounds.height).toBe(42);
});

test("wholesaler portal fits desktop, tablet, and mobile widths", async ({ page }) => {
  await openWholesalerPortal(page);
  await expect(page.locator(".site-header-account-logo .logo-wordmark")).toHaveText("সুলভ পাইকার");
  for (const width of [1280, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const dock = page.locator(".wholesaler-bottom-nav");
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(dock).not.toHaveClass(/is-compact/);
    const overflow = await page.evaluate(() => ({
      hasHorizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      elements: Array.from(document.body.querySelectorAll<HTMLElement>("*"))
        .filter((element) => {
          const bounds = element.getBoundingClientRect();
          return bounds.left < -1 || bounds.right > document.documentElement.clientWidth + 1;
        })
        .slice(0, 8)
        .map((element) => ({
          tag: element.tagName,
          className: element.className,
          name: element.getAttribute("name"),
          label: element.closest("label")?.innerText,
          left: Math.round(element.getBoundingClientRect().left),
          right: Math.round(element.getBoundingClientRect().right),
        })),
    }));
    expect(overflow.hasHorizontalOverflow, `horizontal overflow at ${width}px: ${JSON.stringify(overflow.elements)}`).toBe(false);
  }

  const dock = page.locator(".wholesaler-bottom-nav");
  await page.evaluate(() => window.scrollTo(0, 100));
  await expect(dock).toHaveClass(/is-compact/);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(dock).not.toHaveClass(/is-compact/);

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator(".wholesaler-bottom-nav")).not.toHaveClass(/is-compact/);
  const zoomedNav = await page.evaluate(() => {
    document.body.style.zoom = "50%";
    const navigation = document.querySelector<HTMLElement>(".wholesaler-bottom-nav");
    if (!navigation) throw new Error("Wholesaler navigation was not rendered.");
    return {
      hasPageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      labels: Array.from(navigation.querySelectorAll<HTMLElement>(".bottom-nav-label")).map((label) => ({
        whiteSpace: getComputedStyle(label).whiteSpace,
        height: label.clientHeight,
        lineHeight: Number.parseFloat(getComputedStyle(label).lineHeight),
        textAlign: getComputedStyle(label).textAlign,
      })),
    };
  });
  expect(zoomedNav.hasPageOverflow).toBe(false);
  expect(zoomedNav.labels).toHaveLength(5);
  for (const label of zoomedNav.labels) {
    expect(label.whiteSpace).toBe("nowrap");
    expect(label.height).toBeLessThanOrEqual(label.lineHeight + 1);
    expect(label.textAlign).toBe("center");
  }

  await page.evaluate(() => { document.body.style.zoom = "100%"; });
  await page.setViewportSize({ width: 293, height: 844 });
  await page.locator(".wholesaler-bottom-nav a[href='/wholesaler/insights/']").click();
  await page.waitForTimeout(300);
  const selectedDockBounds = await page.evaluate(() => {
    const navigation = document.querySelector<HTMLElement>(".wholesaler-bottom-nav");
    const selectedItem = navigation?.querySelector<HTMLElement>('[aria-current="page"]');
    const selectedIcon = selectedItem?.querySelector<HTMLElement>(".bottom-nav-icon");
    if (!navigation || !selectedItem) throw new Error("The selected wholesaler navigation item was not rendered.");
    return {
      viewportWidth: document.documentElement.clientWidth,
      navigation: navigation.getBoundingClientRect().toJSON(),
      selected: selectedItem.getBoundingClientRect().toJSON(),
      icon: selectedIcon?.getBoundingClientRect().toJSON(),
      pageOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  expect(selectedDockBounds.pageOverflow, JSON.stringify(selectedDockBounds)).toBe(false);
  expect(selectedDockBounds.navigation.left).toBeGreaterThanOrEqual(0);
  expect(selectedDockBounds.navigation.right).toBeLessThanOrEqual(selectedDockBounds.viewportWidth);
  expect(selectedDockBounds.selected.left, JSON.stringify(selectedDockBounds)).toBeGreaterThanOrEqual(selectedDockBounds.navigation.left - 1);
  expect(selectedDockBounds.selected.right, JSON.stringify(selectedDockBounds)).toBeLessThanOrEqual(selectedDockBounds.navigation.right + 1);
  expect(selectedDockBounds.icon?.top, JSON.stringify(selectedDockBounds)).toBeGreaterThanOrEqual(selectedDockBounds.navigation.top);
  expect(selectedDockBounds.icon?.bottom, JSON.stringify(selectedDockBounds)).toBeLessThanOrEqual(selectedDockBounds.navigation.bottom);
  expect(selectedDockBounds.icon?.left, JSON.stringify(selectedDockBounds)).toBeGreaterThanOrEqual(selectedDockBounds.navigation.left - 1);
  expect(selectedDockBounds.icon?.right, JSON.stringify(selectedDockBounds)).toBeLessThanOrEqual(selectedDockBounds.navigation.right + 1);

  await page.locator(".wholesaler-bottom-nav a[href='/wholesaler/profile/']").click();
  await expect(page).toHaveURL(/\/wholesaler\/profile\/$/);
  for (const width of [828, 554, 293, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const profileLayout = await page.evaluate(() => {
      const heading = document.querySelector<HTMLElement>(".screen-header");
      const profile = document.querySelector<HTMLElement>(".wholesaler-profile-summary");
      const verification = document.querySelector<HTMLElement>(".wholesaler-verification-section");
      if (!heading || !profile || !verification) throw new Error("The wholesaler profile sections were not rendered.");
      return {
        heading: heading.getBoundingClientRect().toJSON(),
        profile: profile.getBoundingClientRect().toJSON(),
        verification: verification.getBoundingClientRect().toJSON(),
      };
    });
    expect(profileLayout.profile.top - profileLayout.heading.bottom, JSON.stringify(profileLayout)).toBeGreaterThanOrEqual(16);
    expect(profileLayout.verification.top - profileLayout.profile.bottom, JSON.stringify(profileLayout)).toBeGreaterThanOrEqual(16);
    expect(profileLayout.profile.left, JSON.stringify(profileLayout)).toBeCloseTo(profileLayout.verification.left, 0);
    expect(profileLayout.profile.right, JSON.stringify(profileLayout)).toBeCloseTo(profileLayout.verification.right, 0);

    const mobileDockLayout = await page.evaluate(() => {
      const navigation = document.querySelector<HTMLElement>(".wholesaler-bottom-nav");
      if (!navigation) throw new Error("The wholesaler navigation was not rendered.");
      return {
        navigation: navigation.getBoundingClientRect().toJSON(),
        clientWidth: navigation.clientWidth,
        scrollWidth: navigation.scrollWidth,
        items: Array.from(navigation.querySelectorAll<HTMLElement>("a")).map((item) => {
          const label = item.querySelector<HTMLElement>(".bottom-nav-label");
          if (!label) throw new Error("A navigation label was not rendered.");
          return {
            bounds: item.getBoundingClientRect().toJSON(),
            labelBounds: label.getBoundingClientRect().toJSON(),
            labelClientWidth: label.clientWidth,
            labelScrollWidth: label.scrollWidth,
          };
        }),
      };
    });
    expect(mobileDockLayout.scrollWidth, JSON.stringify(mobileDockLayout)).toBeLessThanOrEqual(mobileDockLayout.clientWidth);
    expect(mobileDockLayout.navigation.width, JSON.stringify(mobileDockLayout)).toBeLessThanOrEqual(Math.min(440, width - 24) + 1);
    expect(mobileDockLayout.items).toHaveLength(5);
    for (const item of mobileDockLayout.items) {
      expect(item.bounds.left, JSON.stringify(mobileDockLayout)).toBeGreaterThanOrEqual(mobileDockLayout.navigation.left);
      expect(item.bounds.right, JSON.stringify(mobileDockLayout)).toBeLessThanOrEqual(mobileDockLayout.navigation.right);
      expect(item.labelBounds.left, JSON.stringify(mobileDockLayout)).toBeGreaterThanOrEqual(item.bounds.left);
      expect(item.labelBounds.right, JSON.stringify(mobileDockLayout)).toBeLessThanOrEqual(item.bounds.right);
      expect(item.labelScrollWidth, JSON.stringify(mobileDockLayout)).toBeLessThanOrEqual(item.labelClientWidth);
    }
  }
  for (const width of [293, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const headerLayout = await page.evaluate(() => {
      const logo = document.querySelector<HTMLElement>(".site-header-account-logo");
      const wordmark = logo?.querySelector<HTMLElement>(".logo-wordmark");
      const visibleImage = Array.from(logo?.querySelectorAll<HTMLImageElement>("img") ?? [])
        .find((image) => getComputedStyle(image).display !== "none");
      const actions = document.querySelector<HTMLElement>(".header-actions");
      if (!logo || !wordmark || !visibleImage || !actions) throw new Error("The wholesaler brand header was not rendered.");
      return {
        logo: logo.getBoundingClientRect().toJSON(),
        image: visibleImage.getBoundingClientRect().toJSON(),
        wordmark: wordmark.getBoundingClientRect().toJSON(),
        wordmarkFontSize: Number.parseFloat(getComputedStyle(wordmark).fontSize),
        actions: actions.getBoundingClientRect().toJSON(),
      };
    });
    expect(headerLayout.wordmarkFontSize / headerLayout.image.height).toBeGreaterThan(0.4);
    expect(headerLayout.wordmarkFontSize / headerLayout.image.height).toBeLessThan(0.5);
    expect(headerLayout.logo.bottom, JSON.stringify(headerLayout)).toBeLessThan(headerLayout.actions.top);
  }
});

test("wholesaler pages keep consistent spacing between sections", async ({ page }) => {
  await openWholesalerPortal(page);
  const routes = [
    "/wholesaler/",
    "/wholesaler/orders/",
    "/wholesaler/statements/",
    "/wholesaler/insights/",
    "/wholesaler/profile/",
  ];

  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.locator(`.wholesaler-bottom-nav a[href="${route}"]`).evaluate((link) => {
        (link as HTMLAnchorElement).click();
      });
      await expect(page).toHaveURL(new RegExp(`${route.replaceAll("/", "\\/")}$`));
      const gaps = await page.evaluate(() => {
        const content = document.querySelector<HTMLElement>(".wholesaler-page-content");
        const heading = content?.querySelector<HTMLElement>(".screen-header");
        const sections = content?.querySelector<HTMLElement>(".wholesaler-page-sections");
        if (!heading || !sections) throw new Error("The wholesaler page layout was not rendered.");
        const children = Array.from(sections.children);
        const headingGap = sections.getBoundingClientRect().top - heading.getBoundingClientRect().bottom;
        const sectionGaps = children.slice(1).map((section, index) =>
          section.getBoundingClientRect().top - children[index].getBoundingClientRect().bottom,
        );
        return { headingGap, sectionGaps, sectionCount: children.length };
      });

      expect(gaps.headingGap, `${route} heading gap at ${width}px`).toBeGreaterThanOrEqual(20);
      expect(gaps.sectionCount, route).toBeGreaterThan(0);
      for (const gap of gaps.sectionGaps) {
        expect(gap, `${route} section gap at ${width}px`).toBeGreaterThanOrEqual(20);
      }
    }
  }
});

test("desktop header controls stay separated and sign-in stays on one line", async ({ page }) => {
  await page.goto("/");
  const localeButton = page.locator(".locale-button");
  for (const locale of ["en", "bn"] as const) {
    if ((await page.locator("html").getAttribute("lang")) !== locale) await localeButton.click();
    const navigation = page.locator(".header-nav");
    const expectedNavigation = locale === "en" ? ["Browse", "Orders", "Profile"] : ["কেনাকাটা", "অর্ডার", "প্রোফাইল"];
    await expect(navigation.getByRole("link")).toHaveText(expectedNavigation);
    await expect(navigation.getByRole("link")).toHaveClass(["button-20", "button-20", "button-20"]);

    if (locale === "en") {
      const browseLink = navigation.getByRole("link").first();
      const underlineTransform = () => browseLink.evaluate((link) => getComputedStyle(link, "::after").transform);
      await expect.poll(underlineTransform).toMatch(/^matrix\(0,/);
      await browseLink.hover();
      await expect.poll(underlineTransform).toMatch(/^matrix\(1,/);
    }

    for (const width of [1101, 1150, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const signIn = page.locator(".header-signin");
      await expect(signIn).toBeVisible();
      await expect(signIn).toHaveCSS("white-space", "nowrap");
      const signInBounds = await signIn.boundingBox();
      const overlaps = await page.locator(".header-search").evaluate((search) => {
        const nav = document.querySelector(".header-nav");
        if (!(nav instanceof HTMLElement)) throw new Error("Desktop header navigation is unavailable.");
        const searchBounds = search.getBoundingClientRect();
        const navBounds = nav.getBoundingClientRect();
        return !(
          searchBounds.right <= navBounds.left
          || navBounds.right <= searchBounds.left
          || searchBounds.bottom <= navBounds.top
          || navBounds.bottom <= searchBounds.top
        );
      });
      expect(signInBounds, `sign-in at ${locale} ${width}px`).not.toBeNull();
      if (!signInBounds) throw new Error(`The sign-in action should be measurable at ${locale} ${width}px.`);
      expect(signInBounds.height, `sign-in height at ${locale} ${width}px`).toBeLessThanOrEqual(52);
      expect(overlaps, `header overlap at ${locale} ${width}px`).toBe(false);
    }

    const searchControl = page.locator(".header-search-control");
    await searchControl.hover();
    await expect.poll(() => searchControl.evaluate((element) =>
      getComputedStyle(element, "::after").getPropertyValue("--header-search-outline-progress").trim(),
    )).toBe("100%");
    await expect.poll(() => searchControl.evaluate((element) =>
      getComputedStyle(element, "::after").opacity,
    )).toBe("1");
  }
});

test("landing feedback card catches attention as it enters the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 650 });
  await page.goto("/");

  const feedbackSection = page.locator(".landing-feedback");
  await expect(feedbackSection).toHaveCSS("opacity", "0");
  const journey = page.locator(".hub-delivery");
  await expect(journey).toHaveAttribute("data-scroll-ready", "true");
  await journey.scrollIntoViewIfNeeded();
  await expect(journey.locator(".hub-delivery-progress")).not.toHaveAttribute("aria-valuenow", "100");
  await expect(feedbackSection).toHaveCSS("opacity", "0");
  await feedbackSection.scrollIntoViewIfNeeded();
  await expect(feedbackSection).toHaveCSS("opacity", "1");
  await expect(feedbackSection).toHaveCSS("visibility", "visible");
  await expect(feedbackSection.locator(".feedback-card")).toHaveCSS("outline-width", "0px");
  await expect(feedbackSection.locator(".feedback-star").first()).toHaveCSS("opacity", "1");

  await page.locator("#how-it-works").scrollIntoViewIfNeeded();
  await expect(feedbackSection).toHaveCSS("opacity", "0");
  await expect(feedbackSection).toHaveCSS("visibility", "hidden");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator(".landing-feedback")).toHaveCSS("opacity", "1");
});

test("text links draw the shared underline without changing card links", async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem("shulobh-locale"));
  await page.goto("/home/");
  if ((await page.locator("html").getAttribute("lang")) !== "en") {
    await page.locator(".locale-button").click();
  }

  const seeAllLink = page.locator(".campaign-see-all");
  await expect(seeAllLink).toBeVisible();
  const underlineTransform = () => seeAllLink.evaluate((link) => getComputedStyle(link, "::after").transform);
  await expect.poll(underlineTransform).toMatch(/^matrix\(0,/);
  await seeAllLink.hover();
  await expect.poll(underlineTransform).toMatch(/^matrix\(1,/);

  await page.goto("/orders/");
  const orderCardLink = page.locator("a.order-summary-card");
  await expect(orderCardLink).toBeVisible();
  await expect(orderCardLink).toHaveCSS("text-decoration-line", "none");
  expect(await orderCardLink.evaluate((link) => getComputedStyle(link, "::after").content)).toBe("none");
});

test("wholesaler profile provides notification, data, and delete settings", async ({ page }) => {
  await openWholesalerPortal(page);
  await page.locator(".wholesaler-bottom-nav a[href='/wholesaler/profile/']").click();

  const sms = page.getByRole("switch", { name: "SMS alerts" });
  const inApp = page.getByRole("switch", { name: "In-app alerts" });
  await expect(sms).toBeChecked();
  await expect(inApp).toBeChecked();
  await sms.click();
  await expect(sms).not.toBeChecked();
  await expect(page.locator(".notification-switch-label").first()).toHaveText("SMS alerts paused");

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my data" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("shulobh-wholesaler-demo-data.json");

  await page.getByRole("button", { name: "Delete my account" }).click();
  const deleteDialog = page.getByRole("dialog", { name: "Delete demo account?" });
  await expect(deleteDialog).toBeVisible();
  await expect(deleteDialog).toContainText("does not delete a real account");
  await expect(deleteDialog.locator(".account-delete-dialog-icon svg")).toHaveCount(1);
  await expect(deleteDialog.getByRole("button", { name: "Confirm demo" })).toHaveClass(/danger-button/);
  await deleteDialog.getByRole("button", { name: "Cancel" }).click();
  await expect(deleteDialog).toHaveCount(0);
});

test("data tables use rounded surfaces and clear status indicators", async ({ page }) => {
  await openWholesalerPortal(page);
  await page.locator(".wholesaler-bottom-nav a[href='/wholesaler/orders/']").click();

  const table = page.locator(".table-wrap table");
  await expect(table).toBeVisible();
  await expect(table.locator("tbody tr")).toHaveCount(3);
  await expect(table.locator(".table-status-complete svg")).toHaveCount(1);
  await expect(table.locator(".table-status-pending svg")).toHaveCount(2);
  await expect(page.locator(".table-wrap")).toHaveCSS("border-radius", "16px");
  await expect(page.locator(".table-wrap")).toHaveCSS("overflow-x", "auto");
});

test("wholesalers can sign out from their profile in either locale", async ({ page }) => {
  await openWholesalerPortal(page);
  await expect(page.getByRole("button", { name: "Sign out", exact: true })).toHaveCount(0);
  await page.locator(".wholesaler-bottom-nav a[href='/wholesaler/orders/']").click();
  await expect(page).toHaveURL(/\/wholesaler\/orders\/$/);
  await expect(page.getByRole("button", { name: "Sign out", exact: true })).toHaveCount(0);
  await page.locator(".wholesaler-bottom-nav a[href='/wholesaler/profile/']").click();
  const englishSignOut = page.getByRole("button", { name: "Sign out", exact: true });
  await expect(englishSignOut).toBeVisible();
  await expect(englishSignOut).toHaveClass(/button secondary full/);
  await englishSignOut.click();
  const englishDialog = page.getByRole("dialog", { name: "Sign out?" });
  await expect(englishDialog).toBeVisible();
  await englishDialog.getByRole("button", { name: "Cancel" }).click();
  await expect(englishDialog).toHaveCount(0);
  await expect(page).toHaveURL(/\/wholesaler\/profile\/$/);

  await page.locator(".locale-button").click();
  const signOut = page.getByRole("button", { name: "সাইন আউট", exact: true });
  await expect(signOut).toBeVisible();
  await signOut.click();
  const banglaDialog = page.getByRole("dialog", { name: "সাইন আউট করবেন?" });
  await expect(banglaDialog).toBeVisible();
  await banglaDialog.getByRole("button", { name: "হ্যাঁ, সাইন আউট" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "সাইন ইন", exact: true })).toBeVisible();
  await expect(page.locator(".header-avatar")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("shulobh-signed-in"))).toBe("false");
});

test("household sign-out requires confirmation and can be cancelled", async ({ page }) => {
  await page.goto("/");
  await page.locator(".locale-button").click();
  await page.getByRole("link", { name: "Sign in", exact: true }).click();
  await page.getByRole("button", { name: "Send OTP code" }).click();
  await page.getByRole("group", { name: "6-digit code" }).getByLabel("Digit 1 of 6").fill("123456");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/home\/$/);
  await page.locator(".header-nav").getByRole("link", { name: "Profile" }).click();
  await expect(page).toHaveURL(/\/profile\/$/);

  const signOut = page.getByRole("button", { name: "Sign out", exact: true });
  await signOut.click();
  const dialog = page.getByRole("dialog", { name: "Sign out?" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Are you sure you want to sign out?");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator(".header-avatar")).toBeVisible();

  await signOut.click();
  await dialog.getByRole("button", { name: "Yes, sign out" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("shulobh-signed-in"))).toBe("false");
});

test("wholesaler quotes enforce the ceiling and demand limit and reveal rank only", async ({ page }) => {
  await openWholesalerPortal(page);
  await page.getByLabel("Unit price (৳)").fill("831");
  await page.getByRole("button", { name: /Stock expiry date/ }).click();
  await expect(page.getByRole("button", { name: "Wednesday, December 9th, 2026" })).toBeDisabled();
  await page.getByRole("button", { name: "Friday, December 11th, 2026" }).click();
  await page.getByRole("button", { name: /Pickup start date/ }).click();
  await page.getByRole("button", { name: "Thursday, December 10th, 2026" }).click();
  await page.getByLabel("Pickup start time").fill("09:00:00");
  await page.getByRole("button", { name: /Pickup end date/ }).click();
  await expect(page.getByRole("button", { name: "Wednesday, December 9th, 2026" })).toBeDisabled();
  await page.getByRole("button", { name: "Thursday, December 10th, 2026" }).click();
  await page.getByLabel("Pickup end time").fill("11:00:00");
  await page.getByRole("button", { name: "Seal and submit quotation" }).click();
  await expect(page.locator(".wholesaler-form-error")).toHaveText("Your unit price must not exceed the campaign ceiling.");

  await page.getByLabel("Unit price (৳)").fill("820");
  await page.getByLabel("Minimum quantity").fill("91");
  await page.getByLabel("Maximum quantity").fill("91");
  await page.getByRole("button", { name: "Seal and submit quotation" }).click();
  await expect(page.locator(".wholesaler-form-error")).toHaveText("The minimum must not exceed the maximum, and the maximum cannot exceed locked demand.");

  await page.getByLabel("Minimum quantity").fill("1");
  await page.getByLabel("Maximum quantity").fill("90");
  await page.getByRole("button", { name: "Seal and submit quotation" }).click();
  const result = page.getByRole("status");
  await expect(result).toContainText("Your current rank range");
  await expect(result.locator(".wholesaler-rank-range-value")).toContainText(/Top range|Middle range|Lower range/);
  await expect(result).toContainText("Only a broad rank range is shown.");
  await expect(result).not.toContainText("of 3");
  const resultText = await result.innerText();
  expect(resultText).not.toContain("800");
  expect(resultText).not.toContain("810");
});

test("wholesaler pickup date-time fields match the stacked responsive design", async ({ page }) => {
  await openWholesalerPortal(page);
  const startDate = page.getByRole("button", { name: /Pickup start date/ });
  const endDate = page.getByRole("button", { name: /Pickup end date/ });
  const stockExpiryDate = page.getByRole("button", { name: /Stock expiry date/ });
  await expect(startDate).toBeVisible();
  await expect(endDate).toBeVisible();
  await expect(stockExpiryDate).toBeVisible();
  await expect(startDate).toHaveCSS("border-top-width", "2px");
  await expect(stockExpiryDate).toHaveCSS("border-top-width", "2px");
  await expect(page.getByLabel("Pickup start time")).toHaveCSS("border-top-width", "2px");
  await expect(page.getByLabel("Pickup start time")).toHaveValue("10:10:00");
  await expect(page.getByLabel("Pickup end time")).toHaveValue("18:10:00");
  await page.locator(".locale-button").click();
  await expect(page.getByRole("button", { name: /পিকআপ শুরুর তারিখ/ })).toBeVisible();
  await expect(page.getByLabel("পিকআপ শুরুর সময়")).toBeVisible();

  for (const width of [1280, 390, 293]) {
    await page.setViewportSize({ width, height: 900 });
    const bounds = await page.evaluate(() => {
      const startRow = document.querySelector<HTMLElement>('[data-pickup-window="start"]');
      const endRow = document.querySelector<HTMLElement>('[data-pickup-window="end"]');
      if (!startRow || !endRow) throw new Error("The wholesaler pickup date-time fields were not rendered.");
      return {
        start: startRow.getBoundingClientRect().toJSON(),
        end: endRow.getBoundingClientRect().toJSON(),
      };
    });

    expect(bounds.start.width).toBeGreaterThan(0);
    expect(bounds.end.width).toBeCloseTo(bounds.start.width, 0);
    expect(bounds.end.left).toBeCloseTo(bounds.start.left, 0);
    expect(bounds.end.top).toBeGreaterThan(bounds.start.bottom);
  }

  await page.setViewportSize({ width: 293, height: 844 });
  await page.getByRole("button", { name: /পিকআপ শুরুর তারিখ/ }).click();
  const popover = page.locator(".date-time-range-popover");
  await expect(popover).toBeVisible();
  const popoverBounds = await popover.boundingBox();
  expect(popoverBounds).not.toBeNull();
  expect(popoverBounds!.x).toBeGreaterThanOrEqual(0);
  expect(popoverBounds!.x + popoverBounds!.width).toBeLessThanOrEqual(293);
  await page.keyboard.press("Escape");
});

test("household layout switches from portrait to landscape responsively", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/home/");
  const portrait = await page.locator("main.adaptive-layout").evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      columns: style.gridTemplateColumns.split(" ").length,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  expect(portrait.columns).toBe(1);
  expect(portrait.overflow).toBe(false);

  await page.setViewportSize({ width: 1280, height: 900 });
  const landscapeColumns = await page.locator("main.adaptive-layout").evaluate((element) =>
    getComputedStyle(element).gridTemplateColumns.split(" ").length,
  );
  expect(landscapeColumns).toBe(2);
});

test("campaign cards show per-unit savings and current unit quantity", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("combobox", { name: /Search campaigns|ক্যাম্পেইন খুঁজুন/ });
  await expect(search).toHaveAttribute("placeholder", /Search products or areas|পণ্য বা এলাকা খুঁজুন/);
  await expect(page.getByRole("link", { name: /Nilufar.*(profile|প্রোফাইল)/ })).toHaveCount(0);
  const desktopSearchOffset = await search.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return Math.abs(bounds.left + bounds.width / 2 - window.innerWidth / 2);
  });
  expect(desktopSearchOffset).toBeLessThanOrEqual(2);
  await search.fill("chili");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/home\/$/);
  const cards = page.locator(".group-purchase-card");
  await expect(cards).toHaveCount(2);
  await expect(cards.first().getByRole("heading", { name: /Chili powder|মরিচ গুঁড়া/ })).toBeVisible();
  await expect(cards.first().getByRole("group", { name: /Price comparison|দামের তুলনা/ })).toBeVisible();
  await expect(cards.first().locator(".group-purchase-artwork")).toBeVisible();
  await expect(cards.first().getByRole("progressbar", { name: /Group purchase progress|সম্মিলিত ক্রয়ের অগ্রগতি/ })).toBeVisible();
  const firstCardHeader = await cards.first().evaluate((card) => {
    const heading = card.querySelector(".group-purchase-heading")!.getBoundingClientRect();
    const text = card.querySelector(".group-purchase-heading > div:first-child")!.getBoundingClientRect();
    const badges = card.querySelector(".group-purchase-badges")!;
    const badgeBounds = badges.getBoundingClientRect();
    return {
      badgesDisplay: getComputedStyle(badges).display,
      badgeLeft: badgeBounds.left,
      badgeRight: badgeBounds.right,
      textRight: text.right,
      headingRight: heading.right,
    };
  });
  expect(firstCardHeader.badgesDisplay).toBe("grid");
  expect(firstCardHeader.badgeLeft).toBeGreaterThanOrEqual(firstCardHeader.textRight);
  expect(firstCardHeader.badgeRight).toBeLessThanOrEqual(firstCardHeader.headingRight);
  await search.fill("no matching campaign");
  await expect(page.getByRole("heading", { name: /No matching purchases found|মিলযুক্ত কোনো কেনাকাটা পাওয়া যায়নি/ })).toBeVisible();
  await search.fill("");
  await expect(cards).toHaveCount(10);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(search).toBeVisible();
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(mobileOverflow).toBe(false);

  await page.setViewportSize({ width: 320, height: 740 });
  const narrowHeading = page.locator(".group-purchase-card").first().locator(".group-purchase-heading");
  const headingLayout = await narrowHeading.evaluate((element) => {
    const text = element.querySelector(":scope > div:first-child")!.getBoundingClientRect();
    const badge = element.querySelector(".group-purchase-badges")!.getBoundingClientRect();
    const heading = element.getBoundingClientRect();
    return {
      display: getComputedStyle(element).display,
      textWidthRatio: text.width / heading.width,
      badgeLeft: badge.left,
      textRight: text.right,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  expect(headingLayout.display).toBe("grid");
  expect(headingLayout.badgeLeft).toBeGreaterThanOrEqual(headingLayout.textRight);
  expect(headingLayout.textWidthRatio).toBeGreaterThan(0.45);
  expect(headingLayout.overflow).toBe(false);
});

test("campaign join buttons align at the bottom of cards with different content", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto("/campaigns/");
  const cards = page.locator(".group-purchase-card");
  await expect(cards).toHaveCount(10);

  const firstRowButtons = await Promise.all(
    [0, 1].map(async (index) => {
      const card = cards.nth(index);
      const cardBounds = await card.boundingBox();
      const buttonBounds = await card.locator(":scope > .button.full:last-child").boundingBox();
      expect(cardBounds).not.toBeNull();
      expect(buttonBounds).not.toBeNull();
      return {
        top: buttonBounds!.y,
        bottomGap: cardBounds!.y + cardBounds!.height - buttonBounds!.y - buttonBounds!.height,
      };
    }),
  );
  expect(Math.abs(firstRowButtons[0].top - firstRowButtons[1].top)).toBeLessThanOrEqual(1);
  expect(Math.abs(firstRowButtons[0].bottomGap - firstRowButtons[1].bottomGap)).toBeLessThanOrEqual(1);

  const secondRowTextGaps = await Promise.all(
    [3, 4, 5].map((index) =>
      cards.nth(index).locator(".group-purchase-card-content").evaluate((content) => {
        const children = Array.from(content.children);
        return children.slice(1).map((child, childIndex) =>
          child.getBoundingClientRect().top - children[childIndex].getBoundingClientRect().bottom,
        );
      }),
    ),
  );
  expect(Math.max(...secondRowTextGaps.flat())).toBeGreaterThanOrEqual(16);
});

test("long pack and area details wrap onto separate lines in narrow campaign cards", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto("/campaigns/");
  const card = page.locator('.group-purchase-card[data-campaign-id="mohammadpur-milk"]');
  const details = card.locator(".group-purchase-area");
  await expect(details).toHaveText("১ লিটারের বোতল · মোহাম্মদপুর");
  await expect(details.locator(".group-purchase-pack")).toHaveText("১ লিটারের বোতল ·");
  await expect(details.locator(".group-purchase-area-location")).toHaveText("মোহাম্মদপুর");

  const layout = await details.evaluate((element) => {
    const heading = element.closest(".group-purchase-heading")!;
    const pack = element.querySelector(".group-purchase-pack")!.getBoundingClientRect();
    const area = element.querySelector(".group-purchase-area-location")!.getBoundingClientRect();
    return {
      display: getComputedStyle(heading).display,
      areaDisplay: getComputedStyle(element.querySelector(".group-purchase-area-location")!).display,
      areaY: area.y,
      packY: pack.y,
      contentWidth: element.clientWidth,
      textWidth: element.scrollWidth,
    };
  });
  expect(layout.display).toBe("grid");
  expect(layout.areaDisplay).toBe("block");
  expect(layout.areaY).toBeGreaterThan(layout.packY);
  expect(layout.textWidth).toBeLessThanOrEqual(layout.contentWidth);
});

test("demo role selection controls the home pool and account wordmark", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/home/");
  if (await page.locator(".locale-button").textContent() !== "বাংলা") {
    await page.locator(".locale-button").click();
  }
  const cards = page.locator(".group-purchase-card");
  const demoMenu = page.getByRole("button", { name: "Open quick actions" });
  await expect(page.locator(".pool-switcher")).toHaveCount(0);
  await expect(cards).toHaveCount(10);
  await demoMenu.click();
  await page.getByRole("link", { name: "Micro entrepreneur", exact: true }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveClass(/group-purchase-card-b2b/);
  await expect(cards.first().getByRole("heading", { name: /Rice carton|চালের কার্টন/ })).toBeVisible();
  await expect(page.locator(".site-header .logo-wordmark")).toHaveText("সুলভ ক্ষুদ্র উদ্যোক্তা");
  await expect(page.locator(".site-header .logo-image:visible")).toHaveCount(1);
  await expect(page.locator(".site-header .logo-wordmark")).toHaveCSS("font-size", "18px");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".site-header .logo-wordmark")).toHaveCSS("font-size", "14px");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  await page.setViewportSize({ width: 1280, height: 900 });

  await demoMenu.click();
  await page.getByRole("link", { name: /Household|পরিবার/, exact: true }).click();
  await expect(cards).toHaveCount(10);
  await expect(page.locator(".site-header .logo-wordmark")).toHaveText("সুলভ পরিবার");
  await expect(page.locator(".site-header .logo-image:visible")).toHaveCount(1);
  await page.goto("/campaigns/");
  await expect(page.locator(".pool-switcher")).toHaveCount(0);
  await expect(page.locator(".campaign-grid-filtered .group-purchase-card")).toHaveCount(10);

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(mobileOverflow).toBe(false);
});

test("micro entrepreneur orders, savings, and profile show business-specific information", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/home/");
  if (await page.locator(".locale-button").textContent() !== "বাংলা") {
    await page.locator(".locale-button").click();
  }
  await page.getByRole("button", { name: "Open quick actions" }).click();
  await page.getByRole("link", { name: "Micro entrepreneur", exact: true }).click();

  await page.locator('a[href="/orders/"]:visible').first().click();
  await expect(page.getByRole("heading", { name: /Business orders|ব্যবসার অর্ডার/ })).toBeVisible();
  await expect(page.locator(".entrepreneur-order-card")).toHaveCount(1);
  await expect(page.locator(".order-summary-card")).toHaveCount(0);
  await expect(page.locator(".entrepreneur-order-card")).toContainText(/Rice carton|চালের কার্টন/);
  await expect(page.locator(".entrepreneur-order-card")).toContainText(/5 of 10 cartons committed|লক্ষ্য ১০টি কার্টনের মধ্যে ৫টি অঙ্গীকার হয়েছে/);
  const poolDetailsLink = page.locator(".entrepreneur-order-link");
  await expect(poolDetailsLink).toHaveCSS("display", "inline-flex");
  await expect(poolDetailsLink).toHaveCSS("white-space", "nowrap");
  const arrowLayout = await poolDetailsLink.evaluate((element) => {
    const label = element.querySelector("span")!.getBoundingClientRect();
    const arrow = element.querySelector("svg")!.getBoundingClientRect();
    return {
      sameLine: Math.abs(label.top + label.height / 2 - arrow.top - arrow.height / 2) <= 1,
      gap: arrow.left - label.right,
    };
  });
  expect(arrowLayout.sameLine).toBe(true);
  expect(arrowLayout.gap).toBeGreaterThanOrEqual(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);

  await page.locator('a[href="/savings/"]').click();
  await expect(page.getByRole("heading", { name: /Business savings|ব্যবসার সাশ্রয়/ })).toBeVisible();
  await expect(page.getByText(/Total margin saved|মোট সাশ্রয় হওয়া লাভ/).first()).toBeVisible();
  await expect(page.getByText(/2 successful bulk pools|২টি সফল বাল্ক পুল/)).toBeVisible();
  await expect(page.getByText(/3,050|৩,০৫০/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);

  await page.locator('a[href="/profile/"]:visible').first().click();
  await expect(page.getByRole("heading", { name: /Business profile|ব্যবসার প্রোফাইল/ })).toBeVisible();
  await expect(page.locator(".profile-summary-copy")).toContainText(/Micro entrepreneur account|ক্ষুদ্র উদ্যোক্তার অ্যাকাউন্ট/);
  await expect(page.locator(".profile-summary-copy")).not.toContainText(/Household of|সদস্যের পরিবার/);
  await page.getByRole("button", { name: /Edit business profile|ব্যবসার প্রোফাইল সম্পাদনা/ }).click();
  const editor = page.getByRole("dialog");
  await expect(editor).toBeVisible();
  await expect(editor.getByText(/Business contact name|ব্যবসার যোগাযোগের ব্যক্তির নাম/)).toBeVisible();
  await expect(editor.getByText(/Household size|পরিবারের সদস্যসংখ্যা/)).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  await page.keyboard.press("Escape");
  await page.locator(".locale-button").click();
  await expect(page.getByRole("heading", { name: "ব্যবসার প্রোফাইল" })).toBeVisible();
  await page.locator('a[href="/orders/"]:visible').first().click();
  await expect(page.getByRole("heading", { name: "ব্যবসার অর্ডার" })).toBeVisible();
  await page.locator('a[href="/savings/"]').click();
  await expect(page.getByRole("heading", { name: "ব্যবসার সাশ্রয়" })).toBeVisible();
});

test("home carousel browses the first ten campaign cards before see-all", async ({ page }) => {
  await page.goto("/home/");
  const carousel = page.getByRole("region", { name: /Featured group purchases|নির্বাচিত দলীয় কেনাকাটা/ });
  const indicators = carousel.locator(".campaign-slide-indicator");
  await expect(indicators).toHaveCount(10);
  await expect(carousel).toHaveAttribute("data-active-campaign", "mirpur-oil");
  await expect(carousel.locator(".group-purchase-card").first().locator(".group-purchase-artwork")).toBeVisible();

  await carousel.getByRole("button", { name: /Next campaign|পরের কেনাকাটা/ }).click();
  await expect(carousel).toHaveAttribute("data-active-campaign", "mirpur-chili");
  await indicators.nth(9).click();
  await expect(carousel).toHaveAttribute("data-active-campaign", "mohammadpur-rice");
  await carousel.getByRole("button", { name: /Next campaign|পরের কেনাকাটা/ }).click();
  await expect(carousel).toHaveAttribute("data-active-campaign", "mirpur-oil");

  await page.getByRole("link", { name: /See all|সব দেখুন/ }).click();
  await expect(page).toHaveURL(/\/campaigns\/$/);
  await expect(page.locator(".group-purchase-card")).toHaveCount(10);
});

test("see all navigation opens a page with every campaign card", async ({ page }) => {
  await page.goto("/home/");
  const seeAll = page.locator(".campaign-see-all");
  await expect(seeAll).toHaveAttribute("href", "/campaigns/");
  await seeAll.click();
  await expect(page).toHaveURL(/\/campaigns\/$/);
  await expect(page.getByRole("heading", { name: /All group purchases|সব দলীয় কেনাকাটা/ })).toBeVisible();
  await expect(page.locator(".group-purchase-card")).toHaveCount(10);
  await expect(page.locator('.group-purchase-card[data-campaign-id="mohammadpur-oil"]')).toBeVisible();
  await page.getByRole("navigation", { name: /Breadcrumb|পাতার অবস্থান/ })
    .getByRole("link", { name: /Home|হোম/ })
    .click();
  await expect(page).toHaveURL(/\/home\/$/);
});

test("campaign detail keeps the product, cost and timeline in a balanced layout", async ({ page }) => {
  await page.setViewportSize({ width: 993, height: 800 });
  await page.goto("/campaigns/mirpur-oil/");
  const detail = page.locator(".campaign-detail-layout");
  const product = page.locator(".campaign-detail-product");
  const cost = page.locator(".campaign-detail-cost");
  const timeline = page.locator(".campaign-detail-timeline");
  const detailBounds = await detail.boundingBox();
  const productBounds = await product.boundingBox();
  const costBounds = await cost.boundingBox();
  const timelineBounds = await timeline.boundingBox();

  expect(detailBounds).not.toBeNull();
  expect(productBounds).not.toBeNull();
  expect(costBounds).not.toBeNull();
  expect(timelineBounds).not.toBeNull();
  expect(detailBounds!.width).toBeGreaterThan(800);
  expect(Math.abs(detailBounds!.x + detailBounds!.width / 2 - 993 / 2)).toBeLessThanOrEqual(2);
  expect(productBounds!.x).toBeLessThan(costBounds!.x);
  expect(productBounds!.width).toBeGreaterThan(0);
  expect(costBounds!.width).toBeGreaterThan(0);
  expect(timelineBounds!.y).toBeGreaterThan(productBounds!.y + productBounds!.height);
  expect(Math.abs(timelineBounds!.width - detailBounds!.width)).toBeLessThanOrEqual(1);
  expect(await product.evaluate((element) => getComputedStyle(element).rowGap)).toBe("18px");
  await expect(product.locator(".campaign-detail-heading")).toBeVisible();
  await expect(product.locator(".campaign-detail-facts")).toBeVisible();
  await expect(cost.getByRole("heading", { name: /Cost preview|সম্ভাব্য খরচ/ })).toBeVisible();
  await expect(timeline.getByRole("heading")).toHaveCount(0);
  await expect(timeline).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(timeline).toHaveCSS("box-shadow", "none");
  const statusSteps = timeline.getByRole("list", { name: /Purchase and delivery status|ক্রয় ও সরবরাহের অবস্থা/ });
  await expect(statusSteps.getByRole("listitem")).toHaveCount(6);
  await expect(statusSteps.locator('[aria-current="step"]')).toHaveCount(1);
  await expect(product.locator(".price-compare-savings-row .payment-type-badge")).toHaveText("পণ্য পেয়ে মূল্য দিন");
  const paymentChipLayout = await product.locator(".price-compare-savings-row").evaluate((row) => {
    const saving = row.querySelector(".saving")!.getBoundingClientRect();
    const badge = row.querySelector(".payment-type-badge")!.getBoundingClientRect();
    const bounds = row.getBoundingClientRect();
    return { savingRight: saving.right, badgeLeft: badge.left, badgeRight: badge.right, rowRight: bounds.right };
  });
  expect(paymentChipLayout.badgeLeft).toBeGreaterThanOrEqual(paymentChipLayout.savingRight);
  expect(paymentChipLayout.badgeRight).toBeLessThanOrEqual(paymentChipLayout.rowRight);
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileColumns = await detail.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length);
  expect(mobileColumns).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("perishable campaigns show the payment notice before continuing to pledge", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/campaigns/");
  const dryCard = page.locator('.group-purchase-card[data-campaign-id="mirpur-oil"]');
  const perishableCard = page.locator('.group-purchase-card[data-campaign-id="mohammadpur-milk"]');
  const dryBadge = dryCard.locator(".product-condition-badge");
  const perishableBadge = perishableCard.locator(".product-condition-badge");
  await expect(dryBadge).toHaveText("অপচনশীল");
  await expect(perishableBadge).toHaveText("পচনশীল");
  await expect(dryCard.getByText("পণ্য পেয়ে মূল্য দিন")).toHaveCount(0);
  await expect(perishableCard.getByText("পচনশীল পণ্যে অগ্রিম মূল্য দিন")).toHaveCount(0);

  await page.evaluate(() => {
    document.documentElement.classList.add("dark");
    document.documentElement.dataset.theme = "dark";
  });
  const darkBadgeStyles = await perishableBadge.evaluate((element) => {
    const styles = getComputedStyle(element);
    return {
      fontSize: styles.fontSize,
      fontWeight: styles.fontWeight,
      borderColor: styles.borderColor,
      color: styles.color,
      backgroundColor: styles.backgroundColor,
    };
  });
  expect(darkBadgeStyles).toEqual({
    fontSize: "14px",
    fontWeight: "800",
    borderColor: "rgb(217, 208, 172)",
    color: "rgb(237, 246, 243)",
    backgroundColor: "rgb(35, 33, 25)",
  });

  await page.goto("/campaigns/mohammadpur-milk/");
  await expect(page.locator(".campaign-detail-product .price-compare-savings-row .payment-type-badge"))
    .toHaveText("পচনশীল পণ্যে অগ্রিম মূল্য দিন");
  await page.getByRole("button", { name: "এই কেনাকাটায় যোগ দিন" }).click();
  const alert = page.getByRole("alertdialog");
  await expect(alert.getByRole("heading", { name: "এই পচনশীল পণ্যে অগ্রিম মূল্য প্রযোজ্য" })).toBeVisible();
  await expect(alert.getByText(/সরবরাহ নীতিমালা অনুযায়ী পচনশীল পণ্যের জন্য ডিজিটাল অগ্রিম মূল্য দিতে হয়/)).toBeVisible();
  await expect(alert.getByRole("link", { name: "সরবরাহ ব্যবস্থার নীতিমালা দেখুন" }))
    .toHaveAttribute("href", "/terms-privacy/#delivery-system-policy");
  await alert.getByRole("button", { name: "এখন নয়" }).click();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  await page.getByRole("button", { name: "এই কেনাকাটায় যোগ দিন" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.getByRole("alertdialog").getByRole("button", { name: "অঙ্গীকার চালিয়ে যান" }).click();
  await expect(page).toHaveURL(/\/campaigns\/mohammadpur-milk\/join\/$/);
  await expect(page.getByText(/এই পচনশীল পণ্যের জন্য নমুনা অগ্রিম মূল্য দরকার/)).toBeVisible();
});

test("delivery policy link opens the payment and handover guidance", async ({ page }) => {
  await page.goto("/terms-privacy/#delivery-system-policy");
  const policy = page.locator("#delivery-system-policy");
  await expect(policy).toBeVisible();
  await expect(policy.getByRole("heading", { name: "সরবরাহ ব্যবস্থার নীতিমালা" })).toBeVisible();
  await expect(policy.getByText(/পচনশীল পণ্যের ক্ষেত্রে বিজয়ী সরবরাহকারী ঘোষণার ২ ঘণ্টার মধ্যে/)).toBeVisible();
  await expect(policy.getByText(/৪ অঙ্কের সরবরাহ কোড দেওয়ার আগে কারখানার সিল ও মেয়াদ যাচাই করুন/)).toBeVisible();
});

test("buyer breadcrumbs show and navigate the campaign and order hierarchy", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/campaigns/mirpur-milk/");

  let breadcrumb = page.getByRole("navigation", { name: /Breadcrumb|পাতার অবস্থান/ });
  await expect(breadcrumb.getByRole("link", { name: "হোম" })).toHaveAttribute("href", "/home/");
  await expect(breadcrumb.getByRole("link", { name: "ক্যাম্পেইন" })).toHaveAttribute("href", "/campaigns/");
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText("দুধ");
  await breadcrumb.getByRole("link", { name: "ক্যাম্পেইন" }).click();
  await expect(page).toHaveURL(/\/campaigns\/$/);
  breadcrumb = page.getByRole("navigation", { name: /Breadcrumb|পাতার অবস্থান/ });
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText("ক্যাম্পেইন");

  await page.goto("/campaigns/mirpur-milk/join/");
  breadcrumb = page.getByRole("navigation", { name: /Breadcrumb|পাতার অবস্থান/ });
  await expect(breadcrumb.getByRole("link", { name: "দুধ" })).toHaveAttribute("href", "/campaigns/mirpur-milk/");
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText("আপনার অঙ্গীকার নিশ্চিত করুন");
  await page.getByRole("button", { name: "ভাষা বদলান" }).click();
  await expect(breadcrumb.getByRole("link", { name: "Home" })).toBeVisible();
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText("Confirm your pledge");

  await page.goto("/orders/SH-1042/");
  breadcrumb = page.getByRole("navigation", { name: /Breadcrumb|পাতার অবস্থান/ });
  await expect(breadcrumb.getByRole("link", { name: /Orders|অর্ডার/ })).toHaveAttribute("href", "/orders/");
  await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(/Order|অর্ডার/);
  await expect(breadcrumb.locator('[aria-current="page"]')).toContainText("SH-1042");
});

test("auth branding stacks the wordmark below the logo in both themes", async ({ page }) => {
  for (const route of ["/login/", "/signup/"]) {
    await page.goto(route);
    const logo = page.locator(".auth-logo");
    const wordmark = logo.locator(".logo-wordmark");
    const form = page.locator("main.mobile-wrap > .card");
    const verticalGap = await logo.locator(".logo-image:visible").evaluate((image, wordmarkElement) =>
      (wordmarkElement as HTMLElement).getBoundingClientRect().top - image.getBoundingClientRect().bottom,
      await wordmark.elementHandle(),
    );
    expect(verticalGap).toBeGreaterThanOrEqual(0);
    const brandToFormGap = await form.evaluate((element) =>
      element.getBoundingClientRect().top - document.querySelector(".auth-brand")!.getBoundingClientRect().bottom,
    );
    expect(brandToFormGap).toBeGreaterThanOrEqual(32);
    await page.evaluate(() => {
      document.documentElement.dataset.theme = "light";
      document.documentElement.classList.remove("dark");
    });
    await expect(wordmark).toHaveCSS("color", "rgb(19, 78, 74)");
    await page.evaluate(() => {
      document.documentElement.dataset.theme = "dark";
      document.documentElement.classList.add("dark");
    });
    await expect(wordmark).toHaveCSS("color", "rgb(161, 244, 193)");
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/signup/");
  if (await page.locator("html").getAttribute("lang") !== "en") {
    await page.locator(".locale-button").click();
  }
  const privacyNote = page.locator(".signup-privacy-note");
  const householdSize = page.locator(".signup-household-size");
  const sizeTrigger = householdSize.getByRole("button", { name: "Household size (optional)" });
  const finishButton = page.getByRole("button", { name: "Continue to verify mobile" });
  const noteGap = await householdSize.evaluate((element) =>
    element.getBoundingClientRect().top - document.querySelector(".signup-privacy-note")!.getBoundingClientRect().bottom,
  );
  const finishGap = await finishButton.evaluate((element) =>
    element.getBoundingClientRect().top - document.querySelector(".split-button-trigger")!.getBoundingClientRect().bottom,
  );
  expect(noteGap).toBeGreaterThanOrEqual(20);
  expect(finishGap).toBeGreaterThanOrEqual(24);
  await expect(privacyNote).toBeVisible();
  await expect(sizeTrigger).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("signup supports micro-entrepreneur accounts and floating labels", async ({ page }) => {
  await page.goto("/signup/");
  await expect(page.getByText(/রাইডার হিসেবে আবেদন|Apply as a delivery rider/i)).toHaveCount(0);
  if (await page.locator("html").getAttribute("lang") !== "bn") {
    await page.locator(".locale-button").click();
  }
  await expect(page.getByRole("button", { name: "সরবরাহের এলাকা" })).toContainText("সরবরাহের এলাকা");
  const rolePicker = page.locator(".signup-role-selection .quick-option-trigger").first();
  await expect(rolePicker).toHaveText("যে পরিচয়ে যোগ দেবেন");
  await expect(rolePicker).toHaveCSS("border-radius", "14px");
  await expect(page.locator(".signup-role-selection > .eyebrow")).toHaveCount(0);
  const progress = page.locator(".signup-progress");
  await expect(page.locator(".signup-progress-label").first()).toHaveText("নমুনা পরিবার অ্যাকাউন্ট · ধাপ ১ / ৩");
  const householdDrawing = page.locator(".account-line-drawing-household").first();
  await expect(householdDrawing).toBeVisible();
  await expect(householdDrawing).toHaveClass(/is-visible/);
  await expect(progress).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(progress.locator(".card")).toHaveCount(0);
  const progressBounds = await progress.boundingBox();
  const signupCardBounds = await page.locator("main.mobile-wrap > .card").boundingBox();
  const progressLabelBounds = await progress.locator(".signup-progress-label").boundingBox();
  const progressTrackBounds = await progress.locator(".step-indicator-mark").first().boundingBox();
  expect(progressBounds).not.toBeNull();
  expect(signupCardBounds).not.toBeNull();
  expect(progressLabelBounds).not.toBeNull();
  expect(progressTrackBounds).not.toBeNull();
  expect(Math.abs(progressLabelBounds!.x - progressTrackBounds!.x)).toBeLessThanOrEqual(1);
  expect(signupCardBounds!.y - (progressBounds!.y + progressBounds!.height)).toBeLessThanOrEqual(10);
  expect(progressTrackBounds!.y - (progressLabelBounds!.y + progressLabelBounds!.height)).toBeLessThanOrEqual(36);
  await expect(page.locator(".signup-household-size")).toHaveCount(0);
  if (await page.locator("html").getAttribute("lang") !== "en") {
    await page.locator(".locale-button").click();
  }
  const signupSteps = page.getByRole("list", { name: "Signup steps" });
  await expect(signupSteps.getByRole("listitem")).toHaveCount(3);
  await expect(signupSteps.locator('[aria-current="step"]')).toHaveCount(1);
  await expect(signupSteps.getByRole("button", { name: "Language · Completed" })).toHaveCount(0);
  const detailsStep = signupSteps.getByRole("button", { name: "Account details · Current" });
  await detailsStep.hover();
  await expect(page.locator(".step-indicator-tooltip .step-indicator-label").first()).toHaveCSS("opacity", "1");
  await expect(page.locator(".signup-household-size")).toHaveCount(0);
  await page.locator(".quick-option-trigger").click();
  await page.getByRole("menuitemradio", { name: "Micro entrepreneur" }).click();

  await expect(page.getByRole("heading", { name: "Set up your micro-entrepreneur delivery" })).toBeVisible();
  const entrepreneurDrawing = page.locator(".account-line-drawing-entrepreneur");
  await expect(entrepreneurDrawing).toBeVisible();
  await expect(entrepreneurDrawing).toHaveClass(/is-visible/);
  await expect(rolePicker).toHaveText("Micro entrepreneur");
  await expect(page.locator(".signup-household-size")).toHaveCount(0);

  const areaPicker = page.getByRole("button", { name: "Delivery area" });
  await expect(areaPicker).toContainText("Delivery area");
  await areaPicker.click();
  const areaSearch = page.getByRole("searchbox", { name: "Search delivery areas" });
  await areaSearch.fill("not an area");
  await expect(page.getByRole("status").filter({ hasText: "No delivery areas match your search." })).toBeVisible();
  await areaSearch.fill("Mohammad");
  await page.getByRole("option", { name: "Mohammadpur (demo)" }).click();

  const addressInput = page.getByLabel("House / road / landmark");
  await expect(page.locator(".signup-floating-hint")).toHaveCSS("font-size", "11px");
  await page.getByRole("button", { name: "Choose a location on map" }).click();
  const map = page.getByRole("button", {
    name: "Illustrative map for Mohammadpur. Select a point to set your delivery location.",
  });
  await map.click({ position: { x: 120, y: 80 } });
  await expect(page.locator(".profile-map-marker")).toBeVisible();
  await expect(addressInput).toHaveValue("Map-selected location near Mohammadpur (demo)");
  await addressInput.fill("Unit 4, Road 7");
  await expect(addressInput.locator("xpath=..").locator(".floating-input-label")).toHaveClass(/is-raised/);

  await page.getByLabel("Mobile number").fill("01712345678");
  const consent = page.getByRole("checkbox", { name: /creating and verifying my account/ });
  await page.getByRole("button", { name: "Continue to verify mobile" }).click();
  await expect(page.locator(".privacy-consent-error")).toBeVisible();
  await consent.check();
  await page.getByRole("button", { name: "Continue to verify mobile" }).click();
  await expect(signupSteps.getByRole("button", { name: "Verify mobile · Current" })).toHaveAttribute("aria-current", "step");
  const otpSection = page.getByRole("region", { name: "Mobile number verification" });
  await expect(otpSection).toBeVisible();
  expect(await otpSection.evaluate((section) => section.getBoundingClientRect().top > document.querySelector("main.mobile-wrap > .card")!.getBoundingClientRect().bottom)).toBe(true);
  await expect(otpSection).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(otpSection).toContainText("Demo only: no SMS is sent. Enter 123456.");
  await otpSection.locator(".otp-code-input input").first().fill("000000");
  await otpSection.getByRole("button", { name: "Verify mobile number" }).click();
  await expect(otpSection.getByRole("alert")).toBeVisible();
  await otpSection.locator(".otp-code-input input").first().fill("123456");
  await otpSection.getByRole("button", { name: "Verify mobile number" }).click();

  await expect(page.getByText(/sample micro-entrepreneur account is ready/)).toBeVisible();
  await expect(signupSteps.getByRole("button", { name: "Ready · Current" })).toHaveAttribute("aria-current", "step");
  await page.getByRole("link", { name: "Continue to home" }).click();
  await expect(page).toHaveURL(/\/home\/$/);
});

test("admin, delivery, and order report save actions keep their demo feedback", async ({ page }) => {
  const useEnglish = async () => {
    if (await page.locator("html").getAttribute("lang") !== "en") {
      await page.locator(".locale-button").click();
    }
  };

  await signInAdmin(page);
  await page.getByRole("navigation", { name: "Admin portal navigation" })
    .getByRole("link", { name: "Campaigns", exact: true }).click();
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.locator(".save-toggle")).toHaveAttribute("data-save-status", "saved");
  await expect(page.getByRole("status")).toHaveText("Draft saved in local demo state.");

  await page.getByRole("navigation", { name: "Admin portal navigation" })
    .getByRole("link", { name: "Catalog & areas", exact: true }).click();
  await page.getByRole("button", { name: "Save area settings (demo)" }).click();
  await expect(page.locator(".save-toggle")).toHaveAttribute("data-save-status", "saved");
  await expect(page.getByRole("status")).toHaveText("Saved in local demo state.");

  await page.goto("/delivery/sign-in/");
  await useEnglish();
  await page.getByLabel("Mobile number").fill("01711111111");
  await page.getByRole("button", { name: "Show demo OTP" }).click();
  await page.locator(".otp-code-input input").first().fill("123456");
  await page.getByRole("button", { name: "Continue to rider app" }).click();
  await expect(page).toHaveURL(/\/delivery\/$/);

  await page.getByRole("link", { name: "Profile", exact: true }).click();
  const riderVerification = page.locator("#rider-verification");
  await expect(riderVerification.locator(".wholesaler-document-item[data-document-status='done']")).toHaveCount(2);
  await expect(riderVerification.getByRole("progressbar")).toHaveCount(0);
  await expect(riderVerification.getByRole("button", { name: /Delivery access/ })).toHaveAttribute("aria-current", "step");
  await page.getByRole("link", { name: "Route" }).click();
  await page.getByRole("link", { name: "Open stop 3 · Soybean oil × 2" }).click();
  await page.getByRole("button", { name: "Report an issue" }).click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Save report" }).click();
  await expect(page.getByRole("status")).toHaveText("Issue report saved in this demo.");

  await page.goto("/orders/SH-1042/");
  await useEnglish();
  await page.getByRole("button", { name: "Report a problem (add photo)" }).click();
  const reportDialog = page.getByRole("dialog", { name: "Report a problem" });
  await reportDialog.getByRole("button", { name: "Save demo report" }).click();
  await expect(reportDialog).toHaveCount(0);
});

test("rider sign-in uses the shared country-prefixed phone layout", async ({ page }) => {
  await page.goto("/delivery/sign-in/");
  if (await page.locator("html").getAttribute("lang") !== "en") {
    await page.locator(".locale-button").click();
  }
  const phone = page.getByLabel("Mobile number");
  await expect(phone).toHaveClass(/rider-signin-phone-input/);
  await expect(phone).toHaveAttribute("placeholder", "01XXX-XXXXXX");
  await expect(page.locator(".rider-signin-country-code")).toHaveText("+880");
  await phone.fill("01711111111");
  await page.getByRole("button", { name: "Show demo OTP" }).click();
  await expect(page.getByRole("status")).toHaveText("Demo only: enter 123456. No SMS is sent.");
});

test("rider issue form supports other details and local photo selection", async ({ page }) => {
  await page.goto("/delivery/sign-in/");
  if (await page.locator("html").getAttribute("lang") !== "en") {
    await page.locator(".locale-button").click();
  }
  await page.getByLabel("Mobile number").fill("01711111111");
  await page.getByRole("button", { name: "Show demo OTP" }).click();
  await page.locator(".otp-code-input input").first().fill("123456");
  await page.getByRole("button", { name: "Continue to rider app" }).click();
  await expect(page).toHaveURL(/\/delivery\/$/);

  await page.getByRole("link", { name: "Route", exact: true }).click();
  await page.getByRole("link", { name: "Open stop 3 · Soybean oil × 2" }).click();
  await page.getByRole("button", { name: "Report an issue" }).click();
  const issueType = page.getByLabel("Issue type");
  await expect(issueType).toHaveClass(/rider-issue-select/);
  await expect(page.locator(".rider-issue-upload-dropzone")).toBeVisible();
  await expect(page.getByLabel("Photo (optional)")).toHaveAttribute("accept", "image/*");
  await issueType.selectOption("other");
  const issueDescription = page.getByLabel("Describe the issue");
  await expect(issueDescription).toBeVisible();
  await expect(page.locator("#rider-issue-description-count")).toHaveText("0/500");
  await page.getByRole("button", { name: "Save report" }).click();
  await expect(page.locator("#rider-issue-description-error")).toHaveText("Add a short description before saving this report.");
  await expect(issueDescription).toHaveAttribute("aria-invalid", "true");
  await issueDescription.fill("Seal is broken.");
  await page.locator("#rider-issue-photo").setInputFiles({
    name: "broken-seal.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("demo image"),
  });
  const selectedPhoto = page.getByRole("status").filter({ hasText: "broken-seal.jpg" });
  await expect(selectedPhoto).toBeVisible();
  await selectedPhoto.getByRole("button", { name: "Remove selected photo" }).click();
  await expect(selectedPhoto).toHaveCount(0);
  await page.getByRole("button", { name: "Save report" }).click();
  await expect(page.getByRole("status")).toHaveText("Issue report saved in this demo.");
});

test("delivery rider signup stays pending until verified and hides delivery tasks", async ({ page }) => {
  await page.goto("/delivery/sign-up/");
  const riderDrawing = page.locator(".account-line-drawing-rider");
  await expect(riderDrawing).toBeVisible();
  await expect(riderDrawing).toHaveClass(/is-visible/);
  if (await page.locator("html").getAttribute("lang") !== "en") {
    await page.locator(".locale-button").click();
  }
  const signupProgress = page.getByRole("list", { name: "Rider application steps" });
  await expect(page.getByText("Demo rider application · Step 1 of 2")).toBeVisible();
  await expect(signupProgress.getByRole("button", { name: "Basic details · Current" })).toHaveAttribute("aria-current", "step");
  await expect(page.locator(".rider-auth-card .floating-input-control")).toHaveCount(2);
  await page.getByLabel("Name").fill("Demo Rider");
  await page.getByLabel("Mobile number").fill("01711111111");
  await page.getByRole("button", { name: "Preferred service area" }).click();
  await page.getByRole("option", { name: "Mohammadpur (demo)" }).click();
  const consent = page.getByRole("checkbox", { name: /creating and verifying my account/ });
  await page.getByRole("button", { name: "Continue to mobile check" }).click();
  await expect(page.locator(".privacy-consent-error")).toBeVisible();
  await consent.check();
  await page.getByRole("button", { name: "Continue to mobile check" }).click();
  await expect(signupProgress.getByRole("button", { name: "Verify mobile · Current" })).toHaveAttribute("aria-current", "step");
  await page.locator(".otp-code-input input").first().fill("123456");
  await page.getByRole("button", { name: "Submit demo application" }).click();

  await expect(page.getByRole("heading", { name: "Application received" })).toBeVisible();
  await page.getByRole("link", { name: "View rider profile" }).click();
  await expect(page.locator(".rider-verification-pill")).toHaveText("Review pending");
  const verificationSection = page.locator("#rider-verification");
  await expect(verificationSection.getByRole("heading", { name: "Identity and reference checks" })).toBeVisible();
  await expect(verificationSection.locator(".wholesaler-document-item")).toHaveCount(2);
  await expect(verificationSection.locator(".wholesaler-document-item[data-document-status='not-submitted']")).toHaveCount(2);
  const documentProgress = verificationSection.getByRole("progressbar", { name: "Documents ready" });
  await expect(documentProgress).toHaveAttribute("aria-valuenow", "0");
  await expect(verificationSection.getByText("Demo upload animation only. File contents are never uploaded or saved. Use sample files only; do not select real identity documents.")).toBeVisible();
  await expect(verificationSection.getByRole("heading", { name: "What happens next" })).toHaveCount(0);
  const riderDocumentList = verificationSection.locator(".rider-verification-list");
  const riderStepTracker = verificationSection.locator(".rider-verification-guidance .step-indicator");
  const riderDocumentBounds = await riderDocumentList.boundingBox();
  const riderStepBounds = await riderStepTracker.boundingBox();
  expect(riderDocumentBounds).not.toBeNull();
  expect(riderStepBounds).not.toBeNull();
  if (!riderDocumentBounds || !riderStepBounds) throw new Error("The rider documents and steps should be measurable.");
  expect(riderStepBounds.y).toBeGreaterThan(riderDocumentBounds.y + riderDocumentBounds.height);
  await expect(verificationSection.getByRole("button", { name: "Identity check · In progress" })).toHaveAttribute("aria-current", "step");
  await expect(page.locator(".rider-profile-avatar-wrap .verified-avatar-badge")).toHaveCount(0);
  await expect(page.locator(".header-avatar .verified-avatar-badge")).toHaveCount(0);
  await page.getByRole("button", { name: "Mark demo verified" }).click();
  await expect(verificationSection.locator(".rider-verification-heading-status")).toContainText("Verified · demo");
  await expect(page.locator(".rider-profile-avatar-wrap .verified-avatar-badge")).toBeVisible();
  await expect(page.locator(".header-avatar .verified-avatar-badge")).toBeVisible();
  await expect(verificationSection.locator(".wholesaler-document-item[data-document-status='done']")).toHaveCount(2);
  await page.getByRole("button", { name: "Request data changes" }).click();
  await expect(page.locator(".rider-verification-pill")).toHaveText("Changes requested");
  await expect(page.locator(".rider-profile-avatar-wrap .verified-avatar-badge")).toHaveCount(0);
  await expect(page.locator(".header-avatar .verified-avatar-badge")).toHaveCount(0);
  await expect(verificationSection.locator(".wholesaler-document-item[data-document-status='not-submitted']")).toHaveCount(2);
  await page.getByRole("link", { name: "Today", exact: true }).click();
  const changesAlert = page.locator(".wholesaler-verification-alert");
  await expect(changesAlert).toContainText("Your rider details need an update");
  await changesAlert.getByRole("link", { name: "Review verification" }).click();
  await expect(page).toHaveURL(/\/delivery\/profile\/#rider-verification$/);

  const resubmitButton = page.getByRole("button", { name: "Resubmit details" });
  await expect(resubmitButton).toBeDisabled();
  await page.setViewportSize({ width: 293, height: 844 });
  const identityRow = verificationSection.locator('[data-document-key="identityCheck"]');
  await identityRow.locator(".wholesaler-document-upload-trigger").click();
  const identityPopover = page.getByRole("dialog", { name: "Upload Identity check" });
  await expect(identityPopover).toBeVisible();
  await identityPopover.getByRole("checkbox", { name: /reviewing the identity or business verification documents/ }).check();
  const identityPopoverBounds = await identityPopover.boundingBox();
  expect(identityPopoverBounds).not.toBeNull();
  if (!identityPopoverBounds) throw new Error("The rider identity upload popover should be measurable.");
  expect(identityPopoverBounds.x).toBeGreaterThanOrEqual(0);
  expect(identityPopoverBounds.y).toBeGreaterThanOrEqual(0);
  expect(identityPopoverBounds.x + identityPopoverBounds.width).toBeLessThanOrEqual(293);
  expect(identityPopoverBounds.y + identityPopoverBounds.height).toBeLessThanOrEqual(844);
  const identityInput = identityPopover.getByLabel("Upload Identity check");
  await identityInput.setInputFiles([
    { name: "identity-sample.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(1024) },
  ]);
  const identityFile = identityPopover.locator('.wholesaler-upload-file[data-upload-file="identity-sample.pdf"]');
  await expect(identityRow).toHaveAttribute("data-document-status", "in-progress");
  await expect(identityFile).toHaveAttribute("data-upload-status", "uploading");
  await identityPopover.getByRole("button", { name: "Remove identity-sample.pdf" }).click();
  await expect(identityRow).toHaveAttribute("data-document-status", "cancelled");
  await expect(identityRow.locator(".wholesaler-document-upload-trigger")).toHaveCount(1);
  await identityInput.setInputFiles([
    { name: "identity-sample.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(1024) },
  ]);
  await expect(
    identityPopover.locator('.wholesaler-upload-file[data-upload-file="identity-sample.pdf"]'),
  ).toHaveAttribute("data-upload-status", "done", { timeout: 5000 });
  await expect(identityRow).toHaveAttribute("data-document-status", "done");
  await expect(identityPopover).toHaveCount(0);
  await expect(documentProgress).toHaveAttribute("aria-valuenow", "1");
  await expect(resubmitButton).toBeDisabled();

  const referenceRow = verificationSection.locator('[data-document-key="referenceCheck"]');
  await referenceRow.locator(".wholesaler-document-upload-trigger").click();
  const referencePopover = page.getByRole("dialog", { name: "Upload Reference check" });
  await referencePopover.getByRole("checkbox", { name: /reviewing the identity or business verification documents/ }).check();
  await referencePopover.getByLabel("Upload Reference check").setInputFiles([
    { name: "reference-sample.png", mimeType: "image/png", buffer: Buffer.alloc(2048) },
  ]);
  await expect(
    referencePopover.locator('.wholesaler-upload-file[data-upload-file="reference-sample.png"]'),
  ).toHaveAttribute("data-upload-status", "done", { timeout: 5000 });
  await expect(referenceRow).toHaveAttribute("data-document-status", "done");
  await expect(referencePopover).toHaveCount(0);
  await expect(documentProgress).toHaveCount(0);
  await expect(resubmitButton).toBeEnabled();
  await page.getByRole("button", { name: "Edit rider profile" }).click();
  const riderProfileDialog = page.getByRole("dialog", { name: "Edit rider profile" });
  await expect(riderProfileDialog).toBeVisible();
  const riderProfileDialogBounds = await riderProfileDialog.boundingBox();
  expect(riderProfileDialogBounds).not.toBeNull();
  if (!riderProfileDialogBounds) throw new Error("The rider profile dialog should be measurable.");
  expect(riderProfileDialogBounds.x).toBeGreaterThanOrEqual(0);
  expect(riderProfileDialogBounds.x + riderProfileDialogBounds.width).toBeLessThanOrEqual(293);
  await riderProfileDialog.getByLabel("Name").fill("Updated Demo Rider");
  const areaDropdown = riderProfileDialog.getByRole("button", { name: "Preferred service area" });
  await areaDropdown.click();
  await riderProfileDialog.getByRole("searchbox", { name: "Search delivery areas" }).fill("Mohammadpur");
  await riderProfileDialog.getByRole("option", { name: "Mohammadpur (demo)" }).click();
  const avatarInput = riderProfileDialog.getByLabel("Profile photo");
  await avatarInput.setInputFiles({
    name: "not-an-image.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.alloc(512),
  });
  await expect(riderProfileDialog.getByRole("alert")).toHaveText("Choose a PNG, JPG, or WebP image up to 2 MB.");
  await avatarInput.setInputFiles({
    name: "rider-avatar.png",
    mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL1aQAAAABJRU5ErkJggg==", "base64"),
  });
  await expect(riderProfileDialog.locator(".profile-edit-avatar img")).toHaveAttribute("src", /^data:image\/png;base64,/);
  await riderProfileDialog.getByRole("checkbox", { name: /maintaining my account and contact details/ }).check();
  await riderProfileDialog.getByRole("button", { name: "Save profile" }).click();
  await expect(riderProfileDialog).toHaveCount(0);
  await expect(page.locator(".rider-profile-summary .card-title")).toHaveText("Updated Demo Rider");
  await expect(page.locator(".rider-profile-summary .verified-avatar-image")).toBeVisible();
  await expect(page.locator(".header-avatar .verified-avatar-image")).toBeVisible();
  await expect(page.locator(".rider-profile-summary .profile-summary-meta")).toContainText("Mohammadpur (demo)");
  await expect(verificationSection.locator(".wholesaler-document-item[data-document-status='done']")).toHaveCount(2);
  await expect(resubmitButton).toBeEnabled();
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole("button", { name: "Resubmit details" }).click();
  await expect(page.locator(".rider-verification-pill")).toHaveText("Review pending");
  await page.getByRole("link", { name: "Today" }).click();
  await expect(page.getByRole("heading", { name: "Verification is pending" })).toBeVisible();
  await expect(page.getByText("House 12, Road 3 (demo address)")).toHaveCount(0);
  const verificationAlert = page.locator(".wholesaler-verification-alert");
  await expect(verificationAlert).toContainText("Server-side access controls have not been verified.");
  await verificationAlert.getByRole("link", { name: "Review verification" }).click();
  await expect(page).toHaveURL(/\/delivery\/profile\/#rider-verification$/);
  const riderDataCard = page.locator(".rider-account-card");
  await expect(riderDataCard.locator(".logo-lockup")).toHaveCount(0);
  const downloadProfileButton = riderDataCard.getByRole("button", { name: "Download profile data" });
  await expect(downloadProfileButton.locator("svg")).toBeVisible();
  await expect(downloadProfileButton).toHaveCSS("white-space", "nowrap");
  await expect(riderDataCard.getByRole("link", { name: "Read Privacy Policy →" })).toHaveAttribute("href", "/privacy/");
  await riderDataCard.getByRole("button", { name: "Delete profile" }).click();
  const deleteProfileDialog = page.getByRole("dialog", { name: "Delete rider demo profile?" });
  await expect(deleteProfileDialog.getByText(/does not clear local demo profile data/)).toBeVisible();
  await deleteProfileDialog.getByRole("button", { name: "Confirm demo" }).click();
  await expect(deleteProfileDialog).toHaveCount(0);
});

test("delivery rider checks pickup, requests reschedule, and confirms prepaid handover", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/home/");
  if (await page.locator("html").getAttribute("lang") !== "en") {
    await page.locator(".locale-button").click();
  }
  await page.getByRole("button", { name: "Open quick actions" }).click();
  await page.getByRole("link", { name: "Delivery", exact: true }).click();
  await expect(page).toHaveURL(/\/delivery\/$/);

  const confirmPickup = page.getByRole("button", { name: "Confirm pickup" });
  await expect(confirmPickup).toBeDisabled();
  await page.getByLabel("Check every pack seal is intact").check();
  await page.getByLabel("Confirm the expiry date on every pack").check();
  await expect(confirmPickup).toBeEnabled();
  await confirmPickup.click();
  await expect(page.locator(".pill[role='status']")).toContainText("Pickup confirmed");
  await expect(page.locator(".rider-pickup-checklist")).toHaveCount(0);

  await page.getByRole("link", { name: "Route" }).click();
  await page.getByRole("link", { name: "Open stop 3 · Soybean oil × 2" }).click();
  await expect(page.locator(".rider-payment-facts")).toContainText("Prepaid");
  await expect(page.locator(".rider-payment-facts")).toContainText("0");
  await page.getByRole("button", { name: "No one home · record attempt" }).click();
  await page.getByRole("button", { name: "Request a new delivery time" }).click();
  await expect(page.getByText("This request is only recorded in the local demo. The household would need to confirm a new time.", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Today" }).click();
  await expect(page.locator(".rider-pickup-checklist")).toHaveCount(0);
  await expect(page.locator(".pill[role='status']")).toContainText("Pickup confirmed");
  await expect(page.getByRole("button", { name: "Pickup confirmed" })).toBeDisabled();
  await page.getByRole("link", { name: "Route" }).click();
  await page.getByRole("link", { name: "Open stop 3 · Soybean oil × 2" }).click();
  await expect(page.getByText("Attempt 1 of 3")).toBeVisible();
  await expect(page.getByRole("button", { name: "Reschedule requested" })).toBeDisabled();

  await page.locator(".delivery-code-input input").first().fill("4729");
  await page.getByRole("button", { name: "Confirm delivery" }).click();
  await expect(page.getByRole("status")).toHaveText("Demo code accepted; delivery was marked complete on this screen. Address access controls are not verified.");
  await expect(page.getByText("House 12, Road 3 (demo address)")).toHaveCount(0);
  await expect(page.getByText("01XXX-XXXXXX")).toHaveCount(0);
});

test("rider can select a product category and report a bounded shortage", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/home/");
  if (await page.locator("html").getAttribute("lang") !== "en") {
    await page.locator(".locale-button").click();
  }
  await page.getByRole("button", { name: "Open quick actions" }).click();
  await page.getByRole("link", { name: "Delivery", exact: true }).click();

  await page.getByRole("button", { name: "Report shortage" }).click();
  await expect(page.getByRole("heading", { name: "Report a pickup shortage" })).toBeVisible();
  const productPicker = page.getByRole("button", { name: "Product category" });
  await productPicker.click();
  const shortageOptions = page.getByRole("menuitemradio");
  await expect(shortageOptions).toHaveCount(2);
  await expect(shortageOptions.filter({ hasText: "House" })).toHaveCount(0);
  await shortageOptions.filter({ hasText: "Soybean oil" }).click();
  await expect(page.getByLabel("Selected quantity")).toHaveText("1");
  const increaseQuantity = page.getByRole("button", { name: "Increase quantity" });
  for (let quantity = 1; quantity < 6; quantity += 1) {
    await increaseQuantity.click();
  }
  await expect(page.getByLabel("Selected quantity")).toHaveText("6");
  await expect(increaseQuantity).toBeDisabled();

  await productPicker.click();
  await shortageOptions.filter({ hasText: "Milk" }).click();
  await expect(page.locator(".rider-pickup-additional-item")).toContainText("10 bottles");
  for (let quantity = 1; quantity < 10; quantity += 1) {
    await increaseQuantity.click();
  }
  await expect(page.getByLabel("Selected quantity")).toHaveText("10");
  await expect(increaseQuantity).toBeDisabled();
  await page.getByRole("button", { name: "Save shortage report" }).click();
  await expect(page.locator(".advisory[role='status']")).toContainText("10 bottles of Milk");

  await page.getByRole("button", { name: "Report shortage" }).click();
  await expect(productPicker).toContainText("Milk");
  await expect(page.getByLabel("Selected quantity")).toHaveText("10");
  await page.locator(".locale-button").click();
  await expect(page.locator(".advisory[role='status']")).toContainText("১০ বোতল");
  await expect(page.locator(".advisory[role='status']")).toContainText("দুধ");
  await expect(page.locator(".rider-pickup-additional-item")).toContainText("অতিরিক্ত সংগ্রহের পণ্য");
  await expect(page.getByLabel("নির্বাচিত পরিমাণ")).toHaveText("১০");
});

test("rider can select any route stop and keep delivery progress independent", async ({ page }) => {
  await page.goto("/home/");
  if (await page.locator("html").getAttribute("lang") !== "en") {
    await page.locator(".locale-button").click();
  }
  await page.getByRole("button", { name: "Open quick actions" }).click();
  await page.getByRole("link", { name: "Delivery", exact: true }).click();
  await page.getByRole("link", { name: "Route", exact: true }).click();

  const firstStop = page.locator('.rider-route-timeline .timeline-item[data-stop="1"]');
  const firstStopSelector = firstStop.getByRole("button", { name: "Select stop 1" });
  await firstStopSelector.click();
  await expect(firstStopSelector).toHaveAttribute("aria-expanded", "true");
  await firstStop.locator(".rider-stop-link").click();
  await expect(page).toHaveURL(/\/delivery\/stops\/1\/$/);
  await expect(page.getByRole("heading", { name: "Stop 1 of 8" })).toBeVisible();
  await expect(page.getByText(
    "Illustrative stop details only. Use demo code 4729 to preview a handover; no real delivery is recorded.",
  )).toBeVisible();

  await page.locator(".delivery-code-input input").first().fill("4729");
  await page.getByRole("button", { name: "Confirm delivery" }).click();
  await expect(page.getByRole("status")).toHaveText("Demo code accepted; delivery was marked complete on this screen. Address access controls are not verified.");
  await page.getByRole("link", { name: "Route", exact: true }).click();

  const completedFirstStop = page.locator('.rider-route-timeline .timeline-item[data-stop="1"]');
  await expect(completedFirstStop).toHaveClass(/is-complete/);
  await expect(completedFirstStop).toContainText("Address is not shown on this demo screen after confirmation; this is not an access-control guarantee.");
  await expect(page.locator('.rider-route-timeline .timeline-item[data-stop="3"]')).not.toHaveClass(/is-complete/);

  await page.getByRole("link", { name: "Earnings", exact: true }).click();
  await expect(page.locator(".rider-summary-row").first()).toContainText("1 / 8");
  await page.getByRole("link", { name: "Route", exact: true }).click();

  const lastStop = page.locator('.rider-route-timeline .timeline-item[data-stop="8"]');
  await lastStop.getByRole("button", { name: "Select stop 8" }).click();
  await lastStop.locator(".rider-stop-link").click();
  await expect(page).toHaveURL(/\/delivery\/stops\/8\/$/);
  await expect(page.getByRole("heading", { name: "Stop 8 of 8" })).toBeVisible();
});

test("delivery rider dock marks the active tab and compacts while scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/home/");
  if (await page.locator("html").getAttribute("lang") !== "en") {
    await page.locator(".locale-button").click();
  }
  await page.getByRole("button", { name: "Open quick actions" }).click();
  await page.getByRole("link", { name: "Delivery", exact: true }).click();

  const dock = page.getByRole("navigation", { name: "Delivery rider navigation" });
  const todayTab = dock.getByRole("link", { name: "Today", exact: true });
  await expect(todayTab).toHaveAttribute("aria-current", "page");
  await expect(todayTab.locator(".bottom-nav-dot")).toBeVisible();
  const expandedBounds = await dock.boundingBox();
  expect(expandedBounds).not.toBeNull();

  await page.evaluate(() => window.scrollTo(0, 600));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(24);
  await expect(dock).toHaveClass(/is-compact/);
  await expect(todayTab).toBeVisible();
  await expect(todayTab.locator(".bottom-nav-label")).toHaveCSS("position", "absolute");
  await expect.poll(async () => (await dock.boundingBox())?.width ?? 0).toBeLessThan(expandedBounds!.width);
  await expect.poll(async () => (await dock.boundingBox())?.height ?? 0).toBeLessThan(expandedBounds!.height);

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(dock).not.toHaveClass(/is-compact/);
  await dock.getByRole("link", { name: "Earnings", exact: true }).click();
  await expect(page).toHaveURL(/\/delivery\/earnings\/$/);
  await expect(dock.getByRole("link", { name: "Earnings", exact: true })).toHaveAttribute("aria-current", "page");
});

test("delivery rider sections stay readable on desktop and mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const cssNumber = async (selector: string, property: string) => {
    const value = await page.locator(selector).first().evaluate(
      (element, cssProperty) => getComputedStyle(element).getPropertyValue(cssProperty),
      property,
    );
    return Number.parseFloat(value);
  };

  await page.goto("/delivery/sign-in/");
  if (await page.locator("html").getAttribute("lang") !== "en") {
    await page.locator(".locale-button").click();
  }
  expect(await cssNumber(".rider-auth-frame", "gap")).toBeGreaterThanOrEqual(20);
  expect(await cssNumber(".rider-auth-card", "gap")).toBeGreaterThanOrEqual(18);
  await page.getByLabel("Mobile number").fill("01711111111");
  await page.getByRole("button", { name: "Show demo OTP" }).click();
  await page.locator(".otp-code-input input").first().fill("123456");
  await page.getByRole("button", { name: "Continue to rider app" }).click();
  await expect(page).toHaveURL(/\/delivery\/$/);

  const screen = page.locator(".delivery-screen");
  await expect.poll(async () => (await screen.boundingBox())?.width ?? 0).toBeGreaterThan(900);
  expect(await cssNumber(".delivery-screen", "row-gap")).toBeGreaterThanOrEqual(24);
  expect(await cssNumber(".delivery-screen > .delivery-card", "padding-top")).toBeGreaterThanOrEqual(20);
  const pickupCard = await page.locator(".delivery-screen > .delivery-card").first().boundingBox();
  const routeSummaryCard = await page.locator(".delivery-screen > .delivery-card").nth(1).boundingBox();
  expect(pickupCard?.width ?? 0).toBeGreaterThan(400);
  expect(routeSummaryCard?.width ?? 0).toBeGreaterThan(400);

  await page.getByRole("link", { name: "Route", exact: true }).click();
  await expect(page).toHaveURL(/\/delivery\/route\/$/);
  await expect(page.locator(".rider-route-card")).toBeVisible();
  expect(await cssNumber(".delivery-screen", "row-gap")).toBeGreaterThanOrEqual(24);
  expect(await cssNumber(".rider-route-timeline", "row-gap")).toBeGreaterThanOrEqual(18);
  const routeCard = await page.locator(".rider-route-card").boundingBox();
  expect(routeCard?.width ?? 0).toBeGreaterThan(900);
  const currentStop = page.locator(".rider-route-timeline .timeline-item.is-current");
  await expect(currentStop).toHaveAttribute("aria-current", "step");
  const stopCopy = await currentStop.locator(".rider-route-stop-copy").boundingBox();
  const stopLink = await currentStop.locator(".rider-stop-link").boundingBox();
  expect(stopLink?.y ?? 0).toBeGreaterThanOrEqual((stopCopy?.y ?? 0) + (stopCopy?.height ?? 0));

  await page.getByRole("link", { name: "Open stop 3 · Soybean oil × 2" }).click();
  await expect(page).toHaveURL(/\/delivery\/stops\/3\/$/);
  await expect(page.locator(".rider-action-row-secondary")).toBeVisible();
  expect(await cssNumber(".rider-stop-handover-card", "gap")).toBeGreaterThanOrEqual(18);
  const handoverCard = await page.locator(".rider-stop-handover-card").boundingBox();
  const stopActions = await page.locator(".rider-action-row-secondary").boundingBox();
  expect(handoverCard?.width ?? 0).toBeGreaterThan(900);
  expect(stopActions?.width ?? 0).toBeGreaterThan(900);
  await expect(page.locator(".rider-stop-charge-card")).toHaveCount(0);

  await page.getByRole("link", { name: "Earnings", exact: true }).click();
  await expect(page).toHaveURL(/\/delivery\/earnings\/$/);
  expect(await cssNumber(".delivery-screen", "row-gap")).toBeGreaterThanOrEqual(24);
  const earningsCards = page.locator(".delivery-screen > .delivery-card");
  expect(await earningsCards.count()).toBe(2);
  expect((await earningsCards.nth(0).boundingBox())?.width ?? 0).toBeGreaterThan(400);
  expect((await earningsCards.nth(1).boundingBox())?.width ?? 0).toBeGreaterThan(400);

  await page.getByRole("link", { name: "Profile", exact: true }).click();
  await expect(page).toHaveURL(/\/delivery\/profile\/$/);
  expect(await cssNumber(".delivery-screen", "row-gap")).toBeGreaterThanOrEqual(24);
  expect(await cssNumber(".rider-verification-card", "gap")).toBeGreaterThanOrEqual(18);
  expect(await cssNumber(".rider-notification-card", "gap")).toBeGreaterThanOrEqual(16);
  const notifications = await page.locator(".rider-notification-card").boundingBox();
  const account = await page.locator(".rider-account-card").boundingBox();
  expect(notifications?.width ?? 0).toBeGreaterThan(400);
  expect(account?.width ?? 0).toBeGreaterThan(400);
  expect(account?.x ?? 0).toBeGreaterThan(notifications?.x ?? 0);

  await page.getByRole("link", { name: "Route", exact: true }).click();
  await expect(page).toHaveURL(/\/delivery\/route\/$/);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await cssNumber(".delivery-screen", "row-gap")).toBeGreaterThanOrEqual(20);
  expect(await cssNumber(".rider-route-card", "padding-top")).toBeGreaterThanOrEqual(20);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const mobileStopCopy = await currentStop.locator(".rider-route-stop-copy").boundingBox();
  const mobileStopLink = await currentStop.locator(".rider-stop-link").boundingBox();
  expect(mobileStopLink?.y ?? 0).toBeGreaterThanOrEqual((mobileStopCopy?.y ?? 0) + (mobileStopCopy?.height ?? 0));

  await page.goto("/delivery/sign-up/");
  expect(await cssNumber(".rider-auth-frame", "gap")).toBeGreaterThanOrEqual(20);
  expect(await cssNumber(".rider-auth-card", "gap")).toBeGreaterThanOrEqual(18);
});

test("landing hero copy and actions are centered at mobile and desktop sizes", async ({ page }) => {
  await page.goto("/");
  const setLocale = async (locale: "bn" | "en") => {
    const switchLabel = locale === "en" ? "বাংলা" : "EN";
    if (await page.locator(".locale-button").textContent() !== switchLabel) {
      await page.locator(".locale-button").click();
    }
  };
  await setLocale("bn");
  await expect(page.getByText(
    "প্রতিবেশীরা একসঙ্গে অর্ডার করেন। যাচাইকৃত পাইকাররা সিল করা দরপত্রে প্রতিযোগিতা করেন। কমিউনিটির সম্মিলিত সাশ্রয় পৌঁছে যায় আপনার দরজায়।",
    { exact: true },
  )).toBeVisible();
  await setLocale("en");
  await expect(page.getByText(
    "Neighbours pool their orders. Verified wholesalers compete in sealed quotes. Community-powered savings, delivered right to your doorstep.",
    { exact: true },
  )).toBeVisible();

  const heroAlignment = async () => page.locator(".hero-text-only").evaluate((hero) => ({
    textAlign: getComputedStyle(hero.querySelector("div")!).textAlign,
    actionsJustify: getComputedStyle(hero.querySelector(".row")!).justifyContent,
  }));

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await heroAlignment()).toEqual({
    textAlign: "center",
    actionsJustify: "center",
  });

  await page.setViewportSize({ width: 1280, height: 900 });
  expect(await heroAlignment()).toEqual({
    textAlign: "center",
    actionsJustify: "center",
  });
});

test("landing purchase CTA routes to login or home based on sign-in state", async ({ page }) => {
  await page.goto("/");
  if (await page.locator(".locale-button").textContent() !== "বাংলা") {
    await page.locator(".locale-button").click();
  }
  const purchaseCta = page.locator(".hero-text-only .row > a.button").first();
  await expect(purchaseCta).toHaveAttribute("href", "/login/");
  await purchaseCta.click();
  await expect(page).toHaveURL(/\/login\/$/);

  await page.goto("/");
  await page.getByRole("button", { name: "Open quick actions" }).click();
  await page.getByRole("link", { name: /Household|পরিবার/, exact: true }).click();
  await expect(page).toHaveURL(/\/home\/$/);
  await expect.poll(() => page.evaluate(() => window.localStorage.getItem("shulobh-signed-in"))).toBe("true");

  await page.goto("/");
  const signedInCta = page.locator(".hero-text-only .row > a.button").first();
  await expect(signedInCta).toHaveAttribute("href", "/home/");
  await signedInCta.click();
  await expect(page).toHaveURL(/\/home\/$/);
});

test("landing impact statistics precede the pledge-to-doorstep section", async ({ page }) => {
  await page.goto("/");
  const statsSection = page.locator("#impact-stats-title").locator("..").locator("..");
  const howItWorks = page.locator("#how-it-works");
  await expect(statsSection.locator(".impact-stat-card")).toHaveCount(4);
  await expect(statsSection.locator(".impact-stats-note")).toBeVisible();
  const positions = await Promise.all([
    statsSection.evaluate((section) => section.getBoundingClientRect().bottom),
    howItWorks.evaluate((section) => section.getBoundingClientRect().top),
  ]);
  expect(positions[0]).toBeLessThanOrEqual(positions[1]);
});

test("impact counters animate when visible without a replay control", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 240 });
  await page.goto("/");
  const section = page.locator(".impact-stats-section");
  const counters = section.locator("[data-counter-value]");
  await expect(counters).toHaveCount(4);
  await expect(section.locator(".impact-replay")).toHaveCount(0);
  expect(await section.evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThan(240);
  for (const counter of await counters.all()) {
    await expect(counter).toHaveAttribute("data-counter-value", "0");
  }

  await section.scrollIntoViewIfNeeded();
  const animationStarted = Date.now();
  await expect(counters.nth(1)).toHaveAttribute("data-counter-value", "48200", { timeout: 5000 });
  expect(Date.now() - animationStarted).toBeGreaterThanOrEqual(1800);
  await expect(counters.nth(1)).toContainText("হাজার");
  await expect(counters.nth(2)).toContainText("হাজার");

  await page.getByRole("button", { name: "ভাষা বদলান" }).click();
  await expect(counters.nth(1)).toContainText("K");
  await page.getByRole("button", { name: "Switch language" }).click();
  await expect(counters.nth(1)).toContainText("হাজার");
});

test("landing feedback stars and testimonial carousel are interactive", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "ভাষা বদলান" }).click();

  const feedback = page.locator(".landing-feedback");
  const stars = feedback.locator(".feedback-star");
  await expect(feedback.locator(".feedback-divider")).toBeVisible();
  await expect(stars).toHaveCount(5);
  await stars.nth(3).hover();
  await expect(feedback.locator(".feedback-rating-label")).toHaveText("Very Good");
  await expect(feedback.locator(".feedback-rating-count")).toHaveText("4 out of 5 stars");
  await stars.nth(3).click();
  await expect(stars.nth(3)).toHaveAttribute("aria-pressed", "true");
  await stars.nth(4).hover();
  await expect(feedback.locator(".feedback-rating-label")).toHaveText("Excellent");
  await page.mouse.move(0, 0);
  await expect(feedback.locator(".feedback-rating-label")).toHaveText("Very Good");
  const comment = feedback.getByLabel("Tell us more (optional)");
  await comment.fill("The ordering process was clear and easy.");
  await expect(comment).toHaveValue("The ordering process was clear and easy.");

  const carousel = page.locator(".testimonial-section");
  const dots = carousel.locator(".testimonial-dot");
  await carousel.evaluate((section) => section.scrollIntoView({ block: "start", behavior: "auto" }));
  await expect(carousel.locator(".testimonial-card")).toHaveCSS("opacity", "1");
  await expect(dots).toHaveCount(3);
  await expect(carousel.locator("blockquote")).toContainText("Pooling our orders");
  await expect(dots.nth(1)).toHaveAttribute("aria-pressed", "true", { timeout: 4500 });
  await expect(carousel.locator("blockquote")).toContainText("shared price breakdown");
  await dots.nth(2).click();
  await expect(carousel.locator("blockquote")).toContainText("simple to join a group purchase");
  await expect(carousel.locator(".testimonial-avatar")).toHaveText("FA");
  await expect(carousel.locator(".testimonial-stars")).toHaveAttribute("aria-label", "5 out of 5 stars");

  await page.locator(".hero").evaluate((hero) => hero.scrollIntoView({ block: "start", behavior: "auto" }));
  await expect(carousel.locator(".testimonial-card")).toHaveCSS("opacity", "0");
  await carousel.evaluate((section) => section.scrollIntoView({ block: "start", behavior: "auto" }));
  await expect(carousel.locator(".testimonial-card")).toHaveCSS("opacity", "1");
});

test("landing and signup omit unsupported impact reporting surfaces", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(/SDG|Target 2\.1|impact methodology/i)).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Impact/i })).toHaveCount(0);

  await page.goto("/signup/");
  await expect(page.getByText(/vulnerability indicator|aggregate-only reporting/i)).toHaveCount(0);
});

test("page headings keep readable contrast in light and dark themes", async ({ page }) => {
  await page.goto("/home/");
  const heading = page.locator(".screen-header");
  const getColors = () => heading.evaluate((element) => ({
    background: getComputedStyle(element).backgroundColor,
    text: getComputedStyle(element).color,
    title: getComputedStyle(element.querySelector("h1")!).color,
    icon: getComputedStyle(element.querySelector("svg")!).color,
  }));

  expect(await getColors()).toEqual({
    background: "rgb(19, 78, 74)",
    text: "rgb(255, 255, 255)",
    title: "rgb(255, 255, 255)",
    icon: "rgb(255, 255, 255)",
  });

  await page.evaluate(() => {
    document.documentElement.classList.add("dark");
    document.documentElement.dataset.theme = "dark";
  });
  expect(await getColors()).toEqual({
    background: "rgb(217, 208, 172)",
    text: "rgb(16, 48, 45)",
    title: "rgb(16, 48, 45)",
    icon: "rgb(16, 48, 45)",
  });
});

test("orders demo note is a subtle footnote inside the order card", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/orders/");
  const orderCard = page.locator(".order-summary-card");
  await expect(orderCard).toHaveCSS("display", "grid");
  await expect(orderCard).toHaveCSS("row-gap", "10px");
  const viewOrderLink = orderCard.locator(".text-link");
  const underlineTransform = () => viewOrderLink.evaluate((link) => getComputedStyle(link, "::after").transform);
  await expect.poll(underlineTransform).toMatch(/^matrix\(0,/);
  await viewOrderLink.hover();
  await expect.poll(underlineTransform).toMatch(/^matrix\(1,/);
  const layout = await page.locator(".order-demo-note").evaluate((note) => {
    const noteRect = note.getBoundingClientRect();
    const card = document.querySelector(".order-summary-card")!;
    const cardRect = card.getBoundingClientRect();
    const headingRect = document.querySelector(".screen-header")!.getBoundingClientRect();
    const linkRect = card.querySelector(".text-link")!.getBoundingClientRect();
    return {
      insideCard: card.contains(note),
      headingCardGap: cardRect.top - headingRect.bottom,
      noteBottom: noteRect.bottom,
      noteTop: noteRect.top,
      linkBottom: linkRect.bottom,
      fontSize: getComputedStyle(note).fontSize,
      fontWeight: getComputedStyle(note).fontWeight,
      color: getComputedStyle(note).color,
      cardBottom: cardRect.bottom,
    };
  });
  expect(layout.insideCard).toBe(true);
  expect(layout.headingCardGap).toBeLessThanOrEqual(20);
  expect(layout.noteTop).toBeGreaterThan(layout.linkBottom);
  expect(layout.noteBottom).toBeLessThan(layout.cardBottom);
  expect(layout.fontSize).toBe("12px");
  expect(layout.fontWeight).toBe("400");

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileGap = await page.locator(".order-summary-card").evaluate((card) =>
    card.getBoundingClientRect().top - document.querySelector(".screen-header")!.getBoundingClientRect().bottom,
  );
  expect(mobileGap).toBeLessThanOrEqual(16);
});

test("profile cards have equal heights on desktop and mobile", async ({ page }) => {
  const getCardHeights = () => page.locator(".profile-card-grid > .card").evaluateAll((cards) =>
    cards.map((card) => Math.round(card.getBoundingClientRect().height)),
  );
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/profile/");
  await page.locator(".locale-button").click();
  expect(await page.locator(".profile-card-grid > .card").count()).toBe(6);
  await expect(page.locator(".profile-card-grid .avatar")).toHaveText("N");
  const savingsCard = page.locator(".profile-savings-card");
  await expect(savingsCard.getByText("This month")).toBeVisible();
  await expect(savingsCard.getByText("Average per order")).toBeVisible();
  await expect(savingsCard.locator(".profile-savings-metric")).toHaveCount(2);
  const areaCard = page.locator(".profile-area-card");
  const addressSpacing = await areaCard.evaluate((card) => {
    const area = card.querySelector(".profile-area-value")!.getBoundingClientRect();
    const note = card.querySelector(".profile-area-note")!.getBoundingClientRect();
    const button = card.querySelector("button")!.getBoundingClientRect();
    return {
      noteGap: note.top - area.bottom,
      actionGap: button.top - note.bottom,
      noteBackground: getComputedStyle(card.querySelector(".profile-area-note")!).backgroundColor,
    };
  });
  expect(addressSpacing.noteGap).toBeGreaterThanOrEqual(12);
  expect(addressSpacing.actionGap).toBeGreaterThanOrEqual(12);
  expect(addressSpacing.noteBackground).not.toBe("rgba(0, 0, 0, 0)");
  const dataCard = page.locator(".profile-data-card");
  await expect(dataCard.getByText(/We use your contact, address, and order details/)).toBeVisible();
  const termsPrivacyLink = dataCard.getByRole("link", { name: "Read Terms & Privacy →" });
  await expect(termsPrivacyLink).toHaveAttribute("href", "/terms-privacy/");
  const termsLinkBounds = await termsPrivacyLink.boundingBox();
  const profileDataCopyBounds = await dataCard.locator(".profile-data-copy").boundingBox();
  expect(termsLinkBounds).not.toBeNull();
  expect(profileDataCopyBounds).not.toBeNull();
  expect(termsLinkBounds!.width).toBeLessThan(profileDataCopyBounds!.width * 0.75);
  const downloadDataButton = dataCard.getByRole("button", { name: "Download my data" });
  const deleteAccountButton = dataCard.getByRole("button", { name: "Delete my account" });
  await expect(downloadDataButton).toBeVisible();
  await expect(deleteAccountButton).toBeVisible();
  await expect(downloadDataButton.locator('svg[aria-hidden="true"]')).toHaveCount(1);
  await expect(deleteAccountButton.locator('svg[aria-hidden="true"]')).toHaveCount(1);
  const getDataActionRects = () => dataCard.locator(".profile-data-actions > .button").evaluateAll((buttons) =>
    buttons.map((button) => {
      const rect = button.getBoundingClientRect();
      return { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width) };
    }),
  );
  const desktopActionRects = await getDataActionRects();
  expect(desktopActionRects).toHaveLength(2);
  expect(desktopActionRects[0].y).toBe(desktopActionRects[1].y);
  expect(desktopActionRects[0].width).toBe(desktopActionRects[1].width);
  expect(new Set(await getCardHeights()).size).toBe(1);
  const householdSmsAlerts = page.getByRole("switch", { name: "SMS alerts" });
  const householdInAppAlerts = page.getByRole("switch", { name: "In-app alerts" });
  await expect(householdSmsAlerts).toBeChecked();
  await expect(householdInAppAlerts).toBeChecked();
  await householdSmsAlerts.click();
  await expect(householdSmsAlerts).not.toBeChecked();
  await expect(page.locator(".profile-notification-card .notification-switch-label").first()).toHaveText("SMS alerts paused");

  await page.setViewportSize({ width: 390, height: 844 });
  expect(new Set(await getCardHeights()).size).toBe(1);
  const mobileActionRects = await getDataActionRects();
  expect(mobileActionRects[0].width).toBe(mobileActionRects[1].width);
  expect(mobileActionRects[1].y).toBeGreaterThan(mobileActionRects[0].y);
  await deleteAccountButton.click();
  const deleteDialog = page.getByRole("dialog", { name: "Delete demo account?" });
  await expect(deleteDialog).toBeVisible();
  await expect(deleteDialog.locator(".account-delete-dialog-icon svg")).toHaveCount(1);
  await expect(deleteDialog.getByRole("button", { name: "Confirm demo" })).toHaveClass(/danger-button/);
  await deleteDialog.getByRole("button", { name: "Cancel" }).click();
  await expect(deleteDialog).toHaveCount(0);
});

test("profile and delivery-address editors update their separate fields", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/profile/");
  await page.locator(".locale-button").click();
  const summary = page.locator(".profile-summary-card");
  const areaCard = page.locator(".profile-area-card");
  await expect(summary.getByText("01XXX-XXXXXX")).toBeVisible();
  await expect(summary.getByText("Joined")).toBeVisible();
  await expect(summary.getByText("12 Mar 2026")).toBeVisible();
  await expect(areaCard.locator(".profile-area-value")).toHaveText("House 12, Road 3, Mirpur 10 (demo address)");

  await page.getByRole("button", { name: "Edit profile" }).click();
  const dialog = page.getByRole("dialog", { name: "Edit your profile" });
  await expect(dialog).toBeVisible();
  const dialogBounds = await dialog.boundingBox();
  expect(dialogBounds).not.toBeNull();
  expect(dialogBounds!.width).toBeLessThanOrEqual(390);
  expect(dialogBounds!.x).toBeGreaterThanOrEqual(0);
  expect(dialogBounds!.y).toBeGreaterThanOrEqual(0);
  expect(dialogBounds!.y + dialogBounds!.height).toBeLessThanOrEqual(844);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  await expect(dialog.getByRole("textbox", { name: "Delivery address" })).toHaveCount(0);
  await expect(dialog.getByLabel("Delivery area")).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: /Illustrative map for/ })).toHaveCount(0);
  await dialog.getByLabel("Full name").fill("Ayesha Rahman");
  await dialog.getByLabel("Mobile number").fill("invalid");
  const householdSize = dialog.getByRole("button", { name: "Household size (optional): 3–4" });
  await householdSize.click();
  const householdSizeOptions = dialog.getByRole("group", { name: "Household size (optional)" });
  await householdSizeOptions.getByRole("button", { name: "5+" }).click();
  await expect(dialog.getByRole("button", { name: "Household size (optional): 5+" })).toBeVisible();
  const avatarInput = dialog.locator('input[type="file"]');
  await avatarInput.setInputFiles({
    name: "avatar.png",
    mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=", "base64"),
  });
  await expect(dialog.locator(".profile-edit-avatar img")).toHaveAttribute("src", /^data:image\/png;base64,/);

  const saveProfile = dialog.getByRole("button", { name: "Save profile" });
  await expect(page.locator(".button-ripple-clip")).toHaveCount(0, { timeout: 1200 });
  await saveProfile.click();
  await expect(page.locator(".button-ripple-clip")).toHaveCount(1);
  await expect(dialog.getByRole("alert")).toHaveText("Enter a valid Bangladesh mobile number (11 digits or +880).");
  await expect(dialog.getByRole("button", { name: "Save profile" })).toHaveAttribute("data-save-status", "idle");
  await expect(page.locator(".button-ripple-clip")).toHaveCount(0, { timeout: 1200 });
  await dialog.getByLabel("Mobile number").fill("01712345678");
  await dialog.getByLabel("Mobile number").press("Enter");
  await expect(saveProfile).toHaveAttribute("data-save-status", "loading");
  await expect(dialog).toHaveCount(0);
  await expect(summary.getByRole("heading", { name: "Ayesha Rahman" })).toBeVisible();
  await expect(summary).toContainText("01712345678");
  await expect(summary).toContainText("Mirpur 10 · Household of 5+");
  await expect(summary.locator(".profile-avatar-image")).toHaveAttribute("src", /^data:image\/png;base64,/);
  await expect(areaCard.locator(".profile-area-value")).toHaveText("House 12, Road 3, Mirpur 10 (demo address)");
  await expect(areaCard.locator(".profile-area-location")).toHaveText("Mirpur 10");

  await areaCard.getByRole("button", { name: "Change delivery address" }).click();
  const addressDialog = page.getByRole("dialog", { name: "Edit delivery address" });
  await expect(addressDialog).toBeVisible();
  await expect(addressDialog.getByRole("textbox", { name: "Delivery address" })).toHaveValue("House 12, Road 3, Mirpur 10 (demo address)");
  const deliveryArea = addressDialog.getByRole("button", { name: "Delivery area" });
  await expect(deliveryArea).toContainText("Mirpur 10 (demo)");
  await deliveryArea.click();
  await expect(addressDialog.getByRole("option")).toHaveText(["Mirpur 10 (demo)", "Mohammadpur (demo)"]);
  await addressDialog.getByRole("searchbox", { name: "Search delivery areas" }).fill("Mohammadpur");
  await addressDialog.getByRole("option", { name: "Mohammadpur (demo)" }).click();
  const deliveryAddress = addressDialog.getByRole("textbox", { name: "Delivery address" });
  await expect(deliveryAddress).toHaveValue("");
  await deliveryAddress.fill("Flat 4B, House 22, Road 6, Mohammadpur");
  const saveAddress = addressDialog.getByRole("button", { name: "Save delivery address" });
  await saveAddress.click();
  await expect(saveAddress).toHaveAttribute("data-save-status", "loading");
  await expect(addressDialog).toHaveCount(0);
  await expect(areaCard.locator(".profile-area-value")).toHaveText("Flat 4B, House 22, Road 6, Mohammadpur");
  await expect(areaCard.locator(".profile-area-location")).toHaveText("Mohammadpur");

  await areaCard.getByRole("button", { name: "Change delivery address" }).click();
  const mapDialog = page.getByRole("dialog", { name: "Edit delivery address" });
  await expect(mapDialog).toBeVisible();
  const map = page.getByRole("button", {
    name: "Illustrative map for Mohammadpur. Select a point to set your delivery location.",
  });
  await mapDialog.getByRole("button", { name: "Choose a location on map" }).click();
  await map.click({ position: { x: 120, y: 80 } });
  await expect(mapDialog.getByRole("textbox", { name: "Delivery address" })).toHaveValue("Map-selected location near Mohammadpur (demo)");
  await expect(page.locator(".profile-map-marker")).toBeVisible();
  await mapDialog.getByRole("button", { name: "Save delivery address" }).click();
  await expect(areaCard.locator(".profile-area-value")).toHaveText("Map-selected location near Mohammadpur (demo)");
  await page.getByRole("navigation", { name: "Household navigation" }).getByRole("link", { name: "Home" }).click();
  await expect(page.getByText("Illustrative demo pools near Mohammadpur.")).toBeVisible();
});

test("profile data policy links to Terms and Privacy", async ({ page }) => {
  await page.goto("/profile/");
  await page.getByRole("link", { name: "Read Terms & Privacy →" }).click();
  await expect(page).toHaveURL(/\/terms-privacy\/$/);
  await expect(page.getByRole("heading", { name: "Terms of use" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Privacy and data" })).toBeVisible();
  await expect(page.getByText("We do not share your personal data outside the Shulobh app.")).toBeVisible();
});

test("buyer savings and pending-action summaries are visible on desktop and mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/home/");
  const savings = page.locator(".buyer-savings-summary");
  const pending = page.locator(".pending-actions");
  await expect(savings).toBeVisible();
  await expect(savings.getByRole("heading", { name: /Savings summary|সাশ্রয়ের সারাংশ/ })).toBeVisible();
  await expect(pending).toBeVisible();
  await expect(pending.getByRole("heading", { name: /Needs your attention|আপনার করণীয়/ })).toBeVisible();
  await expect(savings).toContainText(/9 completed demo orders since joining|যোগদানের পর ৯টি নমুনা অর্ডার সম্পন্ন/);
  await expect(savings).toContainText(/Average per order|প্রতি অর্ডারে গড়/);
  await expect(savings).toContainText(/3,180|৩,১৮০/);
  await expect(savings).toContainText(/640|৬৪০/);
  const savingsBounds = await savings.boundingBox();
  const pendingBounds = await pending.boundingBox();
  expect(savingsBounds).not.toBeNull();
  expect(pendingBounds).not.toBeNull();
  expect(Math.abs(savingsBounds!.height - pendingBounds!.height)).toBeLessThanOrEqual(1);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(savings).toBeVisible();
  await expect(pending).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("savings panels sit side by side on desktop and stack on mobile with a subtle demo note", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/savings/");
  const dashboard = page.locator(".savings-dashboard");
  const getPanelPositions = () => dashboard.locator(":scope > .card").evaluateAll((cards) =>
    cards.map((card) => {
      const rect = card.getBoundingClientRect();
      return { x: Math.round(rect.x), y: Math.round(rect.y) };
    }),
  );
  const desktopPositions = await getPanelPositions();
  expect(desktopPositions).toHaveLength(2);
  expect(desktopPositions[0].y).toBe(desktopPositions[1].y);
  expect(desktopPositions[0].x).toBeLessThan(desktopPositions[1].x);

  const demoNote = page.locator(".savings-demo-note");
  await expect(demoNote).toBeVisible();
  expect(await demoNote.evaluate((note) => getComputedStyle(note).fontWeight)).toBe("400");

  await page.setViewportSize({ width: 390, height: 844 });
  const mobilePositions = await getPanelPositions();
  expect(mobilePositions[1].y).toBeGreaterThan(mobilePositions[0].y);
});
