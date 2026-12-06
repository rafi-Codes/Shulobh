import { expect, test } from "@playwright/test";

test("household pledge can be delivered with the demo code", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /সাইন ইন/ }).click();
  await page.getByRole("button", { name: "Send OTP code" }).click();
  const otp = page.getByRole("group", { name: "6-digit code" });
  await otp.getByLabel("Digit 1 of 6").fill("123456");
  for (let digit = 1; digit <= 6; digit++) {
    await expect(otp.getByLabel(`Digit ${digit} of 6`)).toHaveValue(String(digit));
  }
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/home\/$/);
  const avatar = page.getByRole("link", { name: "Nilufar profile" });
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

  await page.getByRole("link", { name: "Join", exact: true }).first().click();
  await page.getByRole("link", { name: "Join this purchase" }).click();
  await page.getByRole("button", { name: "Confirm pledge" }).click();
  await expect(page.getByText("You're part of the group purchase")).toBeVisible();
  await page.getByRole("link", { name: "View orders" }).click();
  await page.getByRole("link", { name: /Order SH-1042/ }).click();
  await expect(page.getByLabel("Delivery code 4729")).toBeVisible();

  await page.getByRole("button", { name: "Open demo actions" }).click();
  await page.getByRole("link", { name: "Delivery", exact: true }).click();
  await page.getByRole("link", { name: "Open ordered stops" }).click();
  await page.getByRole("link", { name: /Open stop 3/ }).click();
  await page.getByLabel("Four digit delivery code").fill("4729");
  await page.getByRole("button", { name: "Confirm delivery" }).click();
  await expect(page.getByText("Code accepted. Delivery confirmed and address hidden.")).toBeVisible();

  await page.getByRole("button", { name: "Open demo actions" }).click();
  await page.getByRole("link", { name: "Household", exact: true }).click();
  await page.getByRole("navigation", { name: "Household navigation" }).getByRole("link", { name: "Orders", exact: true }).click();
  await expect(page.getByText("Delivered", { exact: true }).first()).toBeVisible();
  await page.goto("/profile/");
  await page.getByRole("link", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "Nilufar profile" })).toHaveCount(0);
});

test("order detail separates the delivery code, courier card, and report action", async ({ page }) => {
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

  const dock = page.getByRole("navigation", { name: "Household navigation" });
  const homeTab = dock.getByRole("link", { name: "Home", exact: true });
  const ordersTab = dock.getByRole("link", { name: "Orders", exact: true });
  await expect(homeTab).toHaveAttribute("aria-current", "page");
  await expect(homeTab.locator(".bottom-nav-dot")).toBeVisible();
  await ordersTab.click();
  await expect(page).toHaveURL(/\/orders\/$/);
  await expect(ordersTab).toHaveAttribute("aria-current", "page");
  await expect(homeTab).not.toHaveAttribute("aria-current", "page");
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
});

test("demo actions expand from a bottom-right floating action button", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const ariaWarnings: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "warning" && message.text().includes("Blocked aria-hidden")) {
      ariaWarnings.push(message.text());
    }
  });
  await page.goto("/home/");

  const fab = page.locator(".demo-fab-toggle");
  await expect(fab).toHaveAttribute("aria-label", "Open demo actions");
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
  await expect(actions).toHaveCount(9);
  await expect(page.getByRole("link", { name: "Household" })).toHaveAttribute("title", "Household");
  await page.keyboard.press("Escape");
  await expect(fab).toHaveAttribute("aria-expanded", "false");
  await expect(fab).toBeFocused();

  await fab.click();
  await page.getByRole("link", { name: "Admin", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/$/);
  expect(ariaWarnings).toEqual([]);
});

test("header theme toggle animates between moon and sun icons", async ({ page }) => {
  await page.goto("/home/");

  const themeToggle = page.locator(".theme-toggle");
  const currentTheme = await themeToggle.getAttribute("data-theme");
  expect(currentTheme).toMatch(/^(light|dark)$/);
  const nextTheme = currentTheme === "light" ? "dark" : "light";
  const currentIcon = currentTheme === "light" ? ".theme-toggle-moon" : ".theme-toggle-sun";
  const nextIcon = nextTheme === "light" ? ".theme-toggle-moon" : ".theme-toggle-sun";

  await expect(themeToggle.locator(currentIcon)).toHaveCSS("opacity", "1");
  await themeToggle.click();
  await expect(themeToggle).toHaveAttribute("data-theme", nextTheme);
  await expect(themeToggle.locator(nextIcon)).toHaveCSS("opacity", "1");
});

test("admin automation controls have spacing and wrap on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/admin/");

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
  await page.goto("/home/");
  await page.getByRole("button", { name: "Open demo actions" }).click();
  await page.getByRole("button", { name: "Guided tour" }).click();

  const dialog = page.getByRole("dialog", { name: "Pledge" });
  await expect(dialog).toBeVisible();
  const bounds = await dialog.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.y).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(220);
  await dialog.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("heading", { name: "Campaign fills" })).toBeVisible();
});

test("switching to portal sign-in clears the household OTP notice and inputs", async ({ page }) => {
  await page.goto("/login/");
  await page.getByRole("button", { name: "Send OTP code" }).click();
  const otp = page.getByRole("group", { name: "6-digit code" });
  await expect(otp).toBeVisible();
  await otp.getByLabel("Digit 1 of 6").fill("123456");
  await page.getByRole("button", { name: "Resend code" }).click();
  await expect(otp.getByLabel("Digit 1 of 6")).toHaveValue("");
  await expect(page.getByRole("status")).toContainText("resent");
  await page.getByRole("button", { name: "Wholesaler or admin? Sign in with password" }).click();

  await expect(page.getByText(/your code is 123456/i)).toHaveCount(0);
  await expect(page.getByText(/shown on screen instead of SMS/i)).toHaveCount(0);
  await expect(page.getByLabel("Demo portal")).toBeVisible();
  await expect(page.getByRole("group", { name: "6-digit code" })).toHaveCount(0);

  await page.getByRole("button", { name: "Use household demo sign-in" }).click();
  await expect(page.getByRole("group", { name: "6-digit code" })).toHaveCount(0);
});

test("wholesaler forgot-password flow validates email and confirms the demo request", async ({ page }) => {
  await page.goto("/login/");
  await page.getByRole("button", { name: "Wholesaler or admin? Sign in with password" }).click();
  const portal = page.getByLabel("Demo portal");
  await portal.selectOption("admin");
  await expect(page.getByRole("link", { name: "Forgot password?" })).toHaveCount(0);
  await portal.selectOption("wholesaler");
  const forgotLink = page.getByRole("link", { name: "Forgot password?" });
  const continueButton = page.getByRole("link", { name: "Continue to wholesaler" });
  const linkButtonGap = await continueButton.evaluate((button, linkElement) =>
    button.getBoundingClientRect().top - (linkElement as HTMLElement).getBoundingClientRect().bottom,
    await forgotLink.elementHandle(),
  );
  expect(linkButtonGap).toBeGreaterThanOrEqual(16);
  await forgotLink.click();
  await expect(page).toHaveURL(/\/wholesaler\/forgot-password\/$/);

  const email = page.getByLabel("Email address");
  await email.fill("not-an-email");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.locator("#forgot-email-error")).toContainText("valid email address");

  await email.fill("supplier@example.com");
  const submit = page.locator(".forgot-password-card form button[type=submit]");
  await submit.click();
  await expect(submit).toBeDisabled();
  await expect(submit).toContainText("Sending");
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible({ timeout: 5000 });
  await expect(page.getByText("This is a demo. No email will be sent.")).toBeVisible();
  await page.getByRole("link", { name: "Back to login" }).click();
  await expect(page).toHaveURL(/\/login\/$/);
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
  const search = page.getByRole("searchbox", { name: "Search Desired Campaign" });
  await expect(search).toHaveAttribute("placeholder", "Search Desired Campaign");
  await expect(page.getByRole("link", { name: "Nilufar profile" })).toHaveCount(0);
  const desktopSearchOffset = await search.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return Math.abs(bounds.left + bounds.width / 2 - window.innerWidth / 2);
  });
  expect(desktopSearchOffset).toBeLessThanOrEqual(2);
  await search.fill("chili");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/home\/$/);
  const cards = page.locator(".campaign-card");
  await expect(cards).toHaveCount(1);

  for (const card of await cards.all()) {
    await expect(card.locator(".campaign-saving")).toContainText(/Save .+ per unit/);
    await expect(card.locator(".campaign-units")).toContainText(/[0-9০-৯]+ units pledged/);
    await expect(card.locator(".campaign-units")).not.toContainText("households");
  }
  await search.fill("no matching campaign");
  await expect(page.locator(".campaign-empty")).toBeVisible();
  await search.fill("");
  await expect(cards).toHaveCount(3);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(search).toBeVisible();
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(mobileOverflow).toBe(false);

  const firstCardSpacing = await cards.first().evaluate((card) => {
    const rect = (selector: string) => card.querySelector(selector)!.getBoundingClientRect();
    return {
      savingsToTitle: rect(".card-title").top - rect(".campaign-saving").bottom,
      titleToPack: rect(".campaign-pack").top - rect(".card-title").bottom,
      packToPrice: rect(".campaign-price-row").top - rect(".campaign-pack").bottom,
    };
  });
  expect(firstCardSpacing.savingsToTitle).toBeGreaterThanOrEqual(8);
  expect(firstCardSpacing.titleToPack).toBeGreaterThanOrEqual(6);
  expect(firstCardSpacing.packToPrice).toBeGreaterThanOrEqual(14);
});

test("nearby campaign cards rotate and respond to carousel navigation", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/home/");
  const carousel = page.getByRole("region", { name: "Nearby group purchases" });
  const indicators = carousel.locator(".campaign-slide-indicator");
  await expect(carousel).toHaveAttribute("data-active-campaign", "mirpur-oil");
  await expect(indicators).toHaveCount(3);
  const headingBounds = await page.locator(".campaign-section-heading").boundingBox();
  const carouselBounds = await carousel.boundingBox();
  expect(headingBounds).not.toBeNull();
  expect(carouselBounds).not.toBeNull();
  expect(Math.abs(headingBounds!.x - carouselBounds!.x)).toBeLessThan(1);
  expect(Math.abs(headingBounds!.width - carouselBounds!.width)).toBeLessThan(1);
  const visibleCampaigns = async () => carousel.locator(".campaign-card").evaluateAll((cards) => {
    const frameElement = cards[0]?.closest(".campaign-carousel")?.querySelector(".campaign-carousel-window");
    if (!frameElement) return [];
    const frame = frameElement.getBoundingClientRect();
    return cards
      .filter((card) => {
        const bounds = card.getBoundingClientRect();
        return bounds.left < frame.right && bounds.right > frame.left;
      })
      .map((card) => card.getAttribute("data-campaign-id"));
  });
  await expect.poll(visibleCampaigns).toEqual(["mirpur-oil"]);
  await expect(indicators.nth(1)).toHaveAttribute("aria-pressed", "true", { timeout: 5500 });
  await expect(carousel).toHaveAttribute("data-active-campaign", "mirpur-chili");
  await expect.poll(visibleCampaigns).toEqual(["mirpur-chili"]);
  await indicators.nth(2).click();
  await expect(carousel).toHaveAttribute("data-active-campaign", "mirpur-turmeric");
  await carousel.getByRole("button", { name: "Previous campaign" }).click();
  await expect(carousel).toHaveAttribute("data-active-campaign", "mirpur-chili");
  await carousel.getByRole("button", { name: "Next campaign" }).click();
  await expect(carousel).toHaveAttribute("data-active-campaign", "mirpur-turmeric");

  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(async () => {
    const frame = await carousel.locator(".campaign-carousel-window").boundingBox();
    const card = await carousel.locator('.campaign-slide[aria-hidden="false"] .campaign-card').boundingBox();
    return Boolean(frame && card && card.x >= frame.x && card.x + card.width <= frame.x + frame.width);
  }).toBe(true);
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(mobileOverflow).toBe(false);
});

test("see all navigation opens a page with every campaign card", async ({ page }) => {
  await page.goto("/home/");
  const seeAll = page.locator(".campaign-see-all");
  await expect(seeAll).toHaveAttribute("href", "/campaigns/");
  await seeAll.click();
  await expect(page).toHaveURL(/\/campaigns\/$/);
  await expect(page.getByRole("heading", { name: /All campaigns|সব ক্যাম্পেইন/ })).toBeVisible();
  await expect(page.locator(".campaign-card")).toHaveCount(4);
  await expect(page.locator('.campaign-card[data-campaign-id="mohammadpur-oil"]')).toBeVisible();
  await page.getByRole("link", { name: /Back to nearby groups|কাছের গ্রুপে ফিরুন/ }).click();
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
  expect(Math.abs(productBounds!.width - costBounds!.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(productBounds!.height - costBounds!.height)).toBeLessThanOrEqual(1);
  expect(timelineBounds!.y).toBeGreaterThan(productBounds!.y + productBounds!.height);
  expect(Math.abs(timelineBounds!.width - detailBounds!.width)).toBeLessThanOrEqual(1);
  await expect(cost.getByRole("heading", { name: "Full cost, no surprises" })).toBeVisible();
  await expect(timeline.getByRole("heading", { name: "What happens next" })).toBeVisible();
  await expect(timeline.getByRole("listitem")).toHaveCount(6);
  for (const number of [1, 2, 3, 4, 5, 6]) {
    await expect(timeline.locator(".campaign-detail-step-number").nth(number - 1)).toHaveText(String(number));
  }

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileColumns = await detail.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length);
  expect(mobileColumns).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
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
  const privacyNote = page.locator(".signup-privacy-note");
  const householdSize = page.locator(".signup-household-size");
  const sizeRow = householdSize.locator(".row");
  const finishButton = page.getByRole("button", { name: "Finish setup" });
  const noteGap = await householdSize.evaluate((element) =>
    element.getBoundingClientRect().top - document.querySelector(".signup-privacy-note")!.getBoundingClientRect().bottom,
  );
  const finishGap = await finishButton.evaluate((element) =>
    element.getBoundingClientRect().top - document.querySelector(".signup-household-size .row")!.getBoundingClientRect().bottom,
  );
  expect(noteGap).toBeGreaterThanOrEqual(20);
  expect(finishGap).toBeGreaterThanOrEqual(24);
  await expect(privacyNote).toBeVisible();
  await expect(sizeRow).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("landing hero copy and actions are centered at mobile and desktop sizes", async ({ page }) => {
  await page.goto("/");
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

test("impact counters animate when visible and replay from zero", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 240 });
  await page.goto("/");
  const section = page.locator(".impact-stats-section");
  const counters = section.locator("[data-counter-value]");
  await expect(counters).toHaveCount(4);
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

  await section.locator(".impact-replay").click();
  await expect(counters.first()).toHaveAttribute("data-counter-value", "0");
  await expect(counters.first()).toHaveAttribute("data-counter-value", "11", { timeout: 5000 });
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
  await expect(dots).toHaveCount(3);
  await expect(carousel.locator("blockquote")).toContainText("Pooling our orders");
  await expect(dots.nth(1)).toHaveAttribute("aria-pressed", "true", { timeout: 4500 });
  await expect(carousel.locator("blockquote")).toContainText("shared price breakdown");
  await dots.nth(2).click();
  await expect(carousel.locator("blockquote")).toContainText("simple to join a group purchase");
  await expect(carousel.locator(".testimonial-avatar")).toHaveText("FA");
  await expect(carousel.locator(".testimonial-stars")).toHaveAttribute("aria-label", "5 out of 5 stars");
});

test("SDG and impact reporting surfaces are removed", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(/SDG|Target 2\.1|impact methodology/i)).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Impact/i })).toHaveCount(0);

  const publicImpact = await page.goto("/impact/");
  expect(publicImpact?.status()).toBe(404);
  const adminImpact = await page.goto("/admin/impact/");
  expect(adminImpact?.status()).toBe(404);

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
  expect(await page.locator(".profile-card-grid > .card").count()).toBe(6);
  await expect(page.locator(".profile-card-grid .avatar")).toHaveText("N");
  const savingsCard = page.locator(".profile-savings-card");
  await expect(savingsCard.getByText("This month")).toBeVisible();
  await expect(savingsCard.getByText("Average per order")).toBeVisible();
  await expect(savingsCard.locator(".profile-savings-metric")).toHaveCount(2);
  const addressCard = page.locator(".profile-address-card");
  const addressSpacing = await addressCard.evaluate((card) => {
    const address = card.querySelector(".profile-address-value")!.getBoundingClientRect();
    const note = card.querySelector(".profile-address-note")!.getBoundingClientRect();
    const button = card.querySelector("button")!.getBoundingClientRect();
    return {
      noteGap: note.top - address.bottom,
      actionGap: button.top - note.bottom,
      noteBackground: getComputedStyle(card.querySelector(".profile-address-note")!).backgroundColor,
    };
  });
  expect(addressSpacing.noteGap).toBeGreaterThanOrEqual(12);
  expect(addressSpacing.actionGap).toBeGreaterThanOrEqual(12);
  expect(addressSpacing.noteBackground).not.toBe("rgba(0, 0, 0, 0)");
  const dataCard = page.locator(".profile-data-card");
  await expect(dataCard.getByText(/We use your contact, address, and order details/)).toBeVisible();
  await expect(dataCard.getByRole("link", { name: "Read Terms & Privacy →" })).toHaveAttribute("href", "/terms-privacy/");
  await expect(dataCard.getByRole("button", { name: "Download my data" })).toBeVisible();
  await expect(dataCard.getByRole("button", { name: "Delete my account" })).toBeVisible();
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

  await page.setViewportSize({ width: 390, height: 844 });
  expect(new Set(await getCardHeights()).size).toBe(1);
  const mobileActionRects = await getDataActionRects();
  expect(mobileActionRects[0].width).toBe(mobileActionRects[1].width);
  expect(mobileActionRects[1].y).toBeGreaterThan(mobileActionRects[0].y);
});

test("profile data policy links to Terms and Privacy", async ({ page }) => {
  await page.goto("/profile/");
  await page.getByRole("link", { name: "Read Terms & Privacy →" }).click();
  await expect(page).toHaveURL(/\/terms-privacy\/$/);
  await expect(page.getByRole("heading", { name: "Terms of use" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Privacy and data" })).toBeVisible();
  await expect(page.getByText("We do not share your personal data outside the Shulobh app.")).toBeVisible();
});

test("home summary cards have equal heights on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/home/");
  const cards = page.locator(".home-summary-card");
  await expect(cards).toHaveCount(2);
  const heights = await cards.evaluateAll((items) =>
    items.map((item) => Math.round(item.getBoundingClientRect().height)),
  );
  expect(new Set(heights).size).toBe(1);

  const getLinkInsets = (selector: string) => page.locator(selector).evaluate((card) => {
    const cardRect = card.getBoundingClientRect();
    const linkRect = card.querySelector(".text-link")!.getBoundingClientRect();
    return {
      right: cardRect.right - linkRect.right,
      bottom: cardRect.bottom - linkRect.bottom,
    };
  });
  const expectBottomRight = (insets: { right: number; bottom: number }, minInset: number, maxInset: number) => {
    expect(insets.right).toBeGreaterThanOrEqual(minInset);
    expect(insets.right).toBeLessThanOrEqual(maxInset);
    expect(insets.bottom).toBeGreaterThanOrEqual(minInset);
    expect(insets.bottom).toBeLessThanOrEqual(maxInset);
  };
  expectBottomRight(await getLinkInsets(".home-delivery-card"), 18, 24);
  expectBottomRight(await getLinkInsets(".home-savings-card"), 18, 24);

  await page.setViewportSize({ width: 390, height: 844 });
  expectBottomRight(await getLinkInsets(".home-delivery-card"), 14, 20);
  expectBottomRight(await getLinkInsets(".home-savings-card"), 14, 20);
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
