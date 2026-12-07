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
  await page.getByRole("button", { name: /Join this purchase|এই কেনাকাটায় যোগ দিন/ }).click();
  await expect(page).toHaveURL(/\/campaigns\/mirpur-oil\/join\/$/);
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  await page.getByRole("button", { name: /Confirm pledge|অঙ্গীকার নিশ্চিত করুন/ }).click();
  await expect(page.getByRole("heading", { name: /Your pledge is recorded|অঙ্গীকার নথিভুক্ত হয়েছে/ })).toBeVisible();
  await page.goto("/orders/");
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
  await page.getByRole("navigation", { name: /Household navigation|পরিবারের নেভিগেশন/ }).getByRole("link", { name: /Orders|অর্ডার/, exact: true }).click();
  await expect(page.getByText("Delivered", { exact: true }).first()).toBeVisible();
  await page.goto("/profile/");
  await page.getByRole("link", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: /Nilufar.*(profile|প্রোফাইল)/ })).toHaveCount(0);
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
  const currentIcon = currentTheme === "light" ? ".theme-toggle-sun" : ".theme-toggle-moon";
  const nextIcon = nextTheme === "light" ? ".theme-toggle-sun" : ".theme-toggle-moon";

  await expect(themeToggle).toHaveAttribute("role", "switch");
  await expect(themeToggle).toHaveAttribute("aria-checked", String(currentTheme === "dark"));
  await expect(themeToggle.locator(currentIcon)).toHaveCSS("opacity", "1");
  await themeToggle.click();
  await expect(themeToggle).toHaveAttribute("data-theme", nextTheme);
  await expect(themeToggle).toHaveAttribute("aria-checked", String(nextTheme === "dark"));
  await expect(themeToggle.locator(nextIcon)).toHaveCSS("opacity", "1");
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
  await page.getByRole("link", { name: /Shulobh/ }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(suggestions).toHaveCount(0);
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

test("household and entrepreneur purchase pools switch cleanly", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/home/");
  const cards = page.locator(".group-purchase-card");
  const householdPool = page.locator(".pool-switcher-option").filter({ has: page.getByText(/Household Essentials|পরিবারের নিত্যপণ্য/) });
  const entrepreneurPool = page.locator(".pool-switcher-option").filter({ has: page.getByText(/Entrepreneur Bulk Pools|উদ্যোক্তাদের বাল্ক পুল/) });
  await expect(cards).toHaveCount(10);
  await entrepreneurPool.click();
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveClass(/group-purchase-card-b2b/);
  await expect(cards.first().getByRole("heading", { name: /Rice carton|চালের কার্টন/ })).toBeVisible();
  await householdPool.click();
  await expect(cards).toHaveCount(10);

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(mobileOverflow).toBe(false);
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
  await expect(cost.getByRole("heading", { name: /Cost preview|সম্ভাব্য খরচ/ })).toBeVisible();
  await expect(timeline.getByRole("heading", { name: /From pledge to delivery|অঙ্গীকার থেকে সরবরাহ/ })).toBeVisible();
  await expect(timeline.getByRole("listitem")).toHaveCount(6);
  await expect(product.locator(".price-compare-savings-row .payment-type-badge")).toHaveText("পণ্য পেয়ে মূল্য দিন");
  const paymentChipLayout = await product.locator(".price-compare-savings-row").evaluate((row) => {
    const saving = row.querySelector(".saving")!.getBoundingClientRect();
    const badge = row.querySelector(".payment-type-badge")!.getBoundingClientRect();
    const bounds = row.getBoundingClientRect();
    return { savingRight: saving.right, badgeLeft: badge.left, badgeRight: badge.right, rowRight: bounds.right };
  });
  expect(paymentChipLayout.badgeLeft).toBeGreaterThanOrEqual(paymentChipLayout.savingRight);
  expect(paymentChipLayout.badgeRight).toBeLessThanOrEqual(paymentChipLayout.rowRight);
  for (const number of [1, 2, 3, 4, 5, 6]) {
    await expect(timeline.locator(".status-timeline-marker").nth(number - 1)).toHaveText(
      new Intl.NumberFormat("bn-BD").format(number),
    );
  }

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
  await expect(dryCard.locator(".product-condition-badge")).toHaveText("অপচনশীল");
  await expect(perishableCard.locator(".product-condition-badge")).toHaveText("পচনশীল");
  await expect(dryCard.getByText("পণ্য পেয়ে মূল্য দিন")).toHaveCount(0);
  await expect(perishableCard.getByText("পচনশীল পণ্যে অগ্রিম মূল্য দিন")).toHaveCount(0);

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

test("buyer savings and pending-action summaries are visible on desktop and mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/home/");
  const savings = page.locator(".buyer-savings-summary");
  const pending = page.locator(".pending-actions");
  await expect(savings).toBeVisible();
  await expect(savings.getByRole("heading", { name: /Savings summary|সাশ্রয়ের সারাংশ/ })).toBeVisible();
  await expect(pending).toBeVisible();
  await expect(pending.getByRole("heading", { name: /Needs your attention|আপনার করণীয়/ })).toBeVisible();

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
