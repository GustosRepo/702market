import { renderApplicationEmailTemplate } from "../../src/lib/application-email-template";
import { test, expect, fixtureURL } from "./support/test";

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

test("admins edit only the confirmation message and applicant details are added automatically", async ({ page, request, isMobile }) => {
  test.skip(isMobile, "This test edits a template shared across devices.");
  const key = "applications.confirmation_email";
  const subject = "Thanks for applying · {{referenceCode}}";
  const seeded = await request.post(`${fixtureURL}/rest/v1/site_content`, {
    data: {
      key,
      active: false,
      content: { subject, body: "Hi {{firstName}},\n\nWe will follow up about {{eventTitle}} soon." },
    },
  });
  expect(seeded.ok()).toBe(true);

  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill("admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill("e2e-valid-admin-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL("/admin");
  await page.getByRole("navigation", { name: "Admin navigation" }).getByRole("link", { name: "Applications", exact: true }).click();
  await page.getByRole("link", { name: "Confirmation email", exact: true }).click();

  const message = page.getByRole("textbox", { name: "Message", exact: true });
  const save = page.getByRole("button", { name: "Save confirmation email" });
  await expect(page.getByRole("main").getByRole("textbox")).toHaveCount(1);
  await expect(page.getByText("Personalization placeholders", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Preview with sample details", { exact: true })).toHaveCount(0);
  await expect(message).toHaveValue("We will follow up about the event soon.");
  await message.fill("   ");
  await save.click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("Enter a message.");

  const editedMessage = "Thank you for applying!\n\nWe’ll follow up after we review your application.";
  await message.fill(editedMessage);
  await save.click();
  await expect(page.getByRole("status")).toContainText("Saved.");
  await page.reload();
  await expect(message).toHaveValue(editedMessage);

  const stored = await request.get(`${fixtureURL}/rest/v1/site_content`, { params: { key: `eq.${key}` } });
  expect(stored.ok()).toBe(true);
  const [row] = await stored.json();
  expect(row.content).toEqual({ subject, message: editedMessage });
  const email = renderApplicationEmailTemplate(row.content, {
    firstName: "Sam",
    businessName: "Desert Snacks",
    eventTitle: "Summer Market",
    eventDate: "2027-06-05",
    applicationType: "food",
    referenceCode: "MKT-TEST-1234",
  });
  expect(email.subject).toBe("Thanks for applying · MKT-TEST-1234");
  expect(email.body).toContain("Hi Sam,\n\nWe received the food vendor application for Desert Snacks.");
  expect(email.body).toContain(`Event: Summer Market\nDate: 2027-06-05\nReference: MKT-TEST-1234\n\n${editedMessage}`);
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

test("admins manage location cards and their photos", async ({ page, email }) => {
  const name = `Test venue ${email.split("@")[0]}`;
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill("admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill("e2e-valid-admin-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("link", { name: "Locations", exact: true }).click();
  const add = page.getByRole("group", { name: "Add a location" });
  await add.getByLabel("Name", { exact: true }).fill(name);
  await add.getByLabel("Tagline").fill("Meet the makers");
  await add.getByLabel("Description").fill("A neighborhood market.");
  await add.getByLabel("Location photo").setInputFiles("public/assets/site/container-park-web.webp");
  await add.getByRole("button", { name: "Add location" }).click();
  const venue = page.getByRole("region", { name, exact: true });
  const photo = await venue.getByRole("img").getAttribute("src");
  expect(photo).toContain("/site-assets/locations/");
  await venue.getByLabel("Tagline").fill("Shop local");
  await venue.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("link", { name: "View Apply 2 Sell" }).click();
  const card = page.locator(".apply-location-card").filter({ hasText: name });
  await expect(card).toContainText("Shop local");
  await expect(card.getByRole("img")).toHaveAttribute("src", photo!);
  await page.goto("/admin/events/new");
  await expect(page.getByRole("option", { name, exact: true })).toBeAttached();
  await page.goto("/admin/locations");
  await venue.getByRole("button", { name: "Remove location" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Remove location" }).click();
  await expect(venue).toHaveCount(0);
  await page.goto("/apply");
  await expect(card).toHaveCount(0);
});
