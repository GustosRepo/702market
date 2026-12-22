import type { Page } from "@playwright/test";
import { siteConfig } from "@/lib/site-config";
import { test, expect } from "./support/test";

async function openNavigation(page: Page) {
  const toggle = page.getByRole("button", { name: "Open menu", exact: true });
  if (await toggle.isVisible()) await toggle.click();
}

test("footer links stay clear of the motion control and its setting survives navigation", async ({ page }) => {
  await page.goto("/");
  const footer = page.locator("footer");
  await footer.scrollIntoViewIfNeeded();
  await expect(footer).not.toContainText("Come find us.");
  await expect(footer).toContainText("© 2026 MarketElla LV LLC. All rights reserved.");
  await expect(footer.locator('a[href="/apply"]')).toHaveCount(0);
  const pause = footer.getByRole("button", { name: "Pause animations", exact: true });
  await expect(pause).not.toHaveCSS("position", "fixed");
  const clear = await footer.evaluate((element) => {
    const button = element.querySelector("button")!.getBoundingClientRect();
    return [...element.querySelectorAll("a")].every((link) => {
      const bounds = link.getBoundingClientRect();
      return bounds.right <= button.left || bounds.left >= button.right || bounds.bottom <= button.top || bounds.top >= button.bottom;
    });
  });
  expect(clear).toBe(true);
  await pause.click();
  await expect(footer.getByRole("button", { name: "Resume animations", exact: true })).toHaveAttribute("aria-pressed", "true");
  await footer.getByRole("link", { name: "Privacy", exact: true }).click();
  await expect(page).toHaveURL("/privacy");
  const resume = footer.getByRole("button", { name: "Resume animations", exact: true });
  await expect(resume).toHaveAttribute("aria-pressed", "true");
  await resume.click();
  await expect(footer.getByRole("button", { name: "Pause animations", exact: true })).toHaveAttribute("aria-pressed", "false");
});

test("home navigation reaches the public pages", async ({ page }) => {
  const pages = [
    { link: "Apply 2 Sell", path: "/apply", heading: /want 2 grow/i },
    { link: "What's MarketElla?", path: "/about", heading: /what the f\*\*\* is marketella/i },
    { link: "Shop", path: "/merch", heading: /the marketella shop/i },
    { link: "Calendar", path: "/events", heading: /where to find us/i },
    { link: "FAQ", path: "/faq", heading: /comments\? questions\? concerns\?/i },
  ];
  if (siteConfig.showPodcast) pages.push({ link: "Podcast", path: "/podcast", heading: /702 chisme podcast/i });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("WELCOME 2 MARKETELLA");

  for (const destination of pages) {
    await openNavigation(page);
    await page.getByRole("navigation").getByRole("link", { name: destination.link, exact: true }).click();
    await expect(page).toHaveURL(destination.path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(destination.heading);
  }
  await page.getByRole("link", { name: "MarketElla home", exact: true }).click();
  await expect(page).toHaveURL("/");
});

test("Link Tree navigation goes directly to the official Linktree and the old page redirects", async ({ page, request }) => {
  const linktree = "https://linktr.ee/MarketElla";
  await page.goto("/");
  await expect(page.locator("footer").getByRole("link", { name: "Socials", exact: true })).toHaveAttribute("href", linktree);
  await openNavigation(page);
  await expect(page.getByRole("navigation").getByRole("link", { name: "Link Tree", exact: true })).toHaveAttribute("href", linktree);
  await page.route("https://linktr.ee/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "Official Linktree" }));
  await page.getByRole("navigation").getByRole("link", { name: "Link Tree", exact: true }).click();
  await expect(page).toHaveURL(linktree);
  const response = await request.get("/socials", { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  expect(response.headers().location).toBe(linktree);
});

test("mobile navigation supports Escape, current-page state, and closing after a link", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Mobile navigation uses the disclosure menu.");
  await page.goto("/");
  const navigation = page.locator("header nav");
  await expect(navigation).toBeHidden();
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  await expect(navigation).toBeVisible();
  await expect(page.getByRole("button", { name: "Close menu", exact: true })).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(navigation).toBeHidden();
  await expect(page.getByRole("button", { name: "Open menu", exact: true })).toBeFocused();
  await openNavigation(page);
  await navigation.getByRole("link", { name: "Apply 2 Sell", exact: true }).click();
  await expect(page).toHaveURL("/apply");
  await expect(page.locator("header nav")).toBeHidden();
  await openNavigation(page);
  await expect(page.locator('header nav a[aria-current="page"]')).toHaveAccessibleName("Apply 2 Sell");
});

test("FAQ answers can be expanded and collapsed", async ({ page }) => {
  await page.goto("/faq");
  for (const { question, answer } of [
    { question: "Do I need a business license to sell with you?", answer: /we take care of the city’s temporary vendor fee/ },
    { question: "Do you accept brand new businesses?", answer: "UM, ABSOLUTELY." },
  ]) {
    const entry = page.locator("details").filter({ hasText: question });
    const paragraph = entry.getByText(answer);
    await expect(paragraph).toBeHidden();
    await entry.locator("summary").click();
    await expect(paragraph).toBeVisible();
    await entry.locator("summary").click();
    await expect(paragraph).toBeHidden();
  }
});

test("shop shows published content with outbound links", async ({ page }) => {
  await page.goto("/merch");
  const product = page.getByRole("article").filter({ hasText: "MarketElla Test Tee" });
  await expect(product).toContainText("$25");
  await expect(product.getByRole("link", { name: /Shop now/ })).toHaveAttribute("href", "https://example.test/shop/tee");
});

test("podcast shows published episodes when public", async ({ page }) => {
  test.skip(!siteConfig.showPodcast, "The podcast is hidden from the public site.");
  await page.goto("/podcast");
  const episode = page.getByRole("article").filter({ hasText: "Inside the Night Market" });
  await expect(episode.getByRole("link", { name: "listen now" })).toHaveAttribute("href", "https://example.test/podcast/1");
});

test("the hidden podcast is absent from navigation and the sitemap", async ({ page, request }) => {
  test.skip(siteConfig.showPodcast, "The podcast is visible on the public site.");
  await page.goto("/");
  await openNavigation(page);
  await expect(page.getByRole("navigation").getByRole("link", { name: "Podcast", exact: true })).toHaveCount(0);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).not.toContain("/podcast</loc>");
  expect((await request.get("/podcast")).status()).toBe(404);
});

test("contact links to MarketElla social profiles", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.getByRole("link", { name: "Instagram", exact: true })).toHaveAttribute("href", "https://www.instagram.com/_marketella/");
  await expect(page.getByRole("link", { name: "TikTok", exact: true })).toHaveAttribute("href", "https://www.tiktok.com/@_marketella");
});

test("privacy and terms link to each other", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByRole("link", { name: "info@marketellaevents.com" })).toHaveAttribute("href", "mailto:info@marketellaevents.com");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Privacy\s*policy\./);
  await page.getByRole("link", { name: /Read the Terms/ }).click();
  await expect(page).toHaveURL("/terms");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Good to\s*know\./);
  await page.getByRole("link", { name: /Read the Privacy Policy/ }).click();
  await expect(page).toHaveURL("/privacy");
});

for (const path of ["/missing-page", "/events/missing-event", "/events/coming%20soon/apply/invalid"]) {
  test(`unknown route ${path} offers recovery`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/this page\s*packed up\./);
    await page.getByRole("link", { name: "Go home", exact: true }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("WELCOME 2 MARKETELLA");
  });
}
