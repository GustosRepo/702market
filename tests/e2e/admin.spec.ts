import { test, expect } from "./support/test";

test("admin event locations use a dropdown and preserve other existing venues", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill("admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill("e2e-valid-admin-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL("/admin");
  await page.goto("/admin/events/new");
  const location = page.getByLabel("Location", { exact: true });
  await location.selectOption("cowabunga-canyon");
  await expect(page.getByLabel("Other location name", { exact: true })).toHaveCount(0);
  await location.selectOption("other");
  await expect(page.getByLabel("Other location name", { exact: true })).toHaveAttribute("required", "");
  await page.goto("/admin/events/e2e-night-market/edit");
  await expect(location).toHaveValue("fergusons-downtown");
  await page.goto("/admin/events/e2e-closed-market/edit");
  await expect(location).toHaveValue("other");
  await expect(page.getByLabel("Other location name", { exact: true })).toHaveValue("Arts District Courtyard");
});

test("admins can personalize and save the application confirmation email", async ({ page, isMobile }) => {
  test.skip(isMobile, "This test edits a template shared across devices.");
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill("admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill("e2e-valid-admin-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL("/admin");
  await page.getByRole("navigation", { name: "Admin navigation" }).getByRole("link", { name: "Applications", exact: true }).click();
  await page.getByRole("link", { name: "Confirmation email", exact: true }).click();

  const subject = page.getByRole("textbox", { name: "Subject", exact: true });
  const message = page.getByRole("textbox", { name: "Message", exact: true });
  const save = page.getByRole("button", { name: "Save confirmation email" });
  await expect(subject).toHaveValue("MarketElla application received · {{referenceCode}}");
  await subject.fill("See you at {{eventTitle}}, {{firstName}}!");
  await message.fill("Thanks, {{firstNme}}!");
  await save.click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("{{firstNme}}");
  await expect(message).toHaveValue("Thanks, {{firstNme}}!");

  const editedMessage = "Thanks, {{firstName}}!\n\nApplication reference: {{referenceCode}}";
  await message.fill(editedMessage);
  await page.getByText("Preview with sample details", { exact: true }).click();
  await expect(page.getByText("See you at Summer Market, Taylor!")).toBeVisible();
  await expect(page.getByText(/Application reference: MKT-SAMPLE-1234/)).toBeVisible();
  await save.click();
  await expect(page.getByRole("status")).toContainText("Saved.");
  await page.reload();
  await expect(subject).toHaveValue("See you at {{eventTitle}}, {{firstName}}!");
  await expect(message).toHaveValue(editedMessage);
});

test("staff can open the admin guide and jump to a workflow", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill("admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill("e2e-valid-admin-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL("/admin");

  await page.getByRole("navigation", { name: "Admin navigation" }).getByRole("link", { name: "Admin guide" }).click();
  await expect(page).toHaveURL("/admin/guide");
  await expect(page.getByRole("heading", { level: 1, name: "Admin guide" })).toBeVisible();
  const topics = page.getByRole("navigation", { name: "Guide topics" });
  await topics.getByRole("link", { name: "Confirmation email", exact: true }).click();
  await expect(page).toHaveURL("/admin/guide#confirmation-email");
  await page.getByRole("region", { name: "Confirmation email" }).getByRole("link", { name: /Applications.*Confirmation email/ }).click();
  await expect(page).toHaveURL("/admin/applications/confirmation-email");
});

for (const path of ["/admin", "/admin/events", "/admin/applications", "/admin/applications/confirmation-email", "/admin/applications/export", "/admin/messages", "/admin/media", "/admin/homepage", "/admin/guide", "/admin/session"]) {
  test(`anonymous access to ${path} redirects to login`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(new URL(response.headers().location, response.url()).pathname).toBe("/admin/login");
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
  });
}

test("admin login rejects an unlisted email and invalid credentials", async ({ page }) => {
  await page.goto("/admin/events");
  await expect(page).toHaveURL("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill("stranger@example.test");
  await page.getByLabel("Password", { exact: true }).fill("invalid-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("The email or password is incorrect.");

  await page.getByLabel("Email", { exact: true }).fill("admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill("invalid-password");
  const loginResponse = page.waitForResponse((response) =>
    response.request().method() === "POST" && response.url().endsWith("/admin/login"),
  );
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await loginResponse;
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("The email or password is incorrect.");
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeEnabled();
  await expect(page).toHaveURL("/admin/login");
});
