import { openEvent } from "./support/data.mjs";
import { readFile } from "node:fs/promises";
import { renderApplicationEmailTemplate } from "../../src/lib/application-email-template";
import { test, expect, fixtureURL } from "./support/test";

test("event URL preview matches the saved slug and warns only about link changes", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill("admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill("e2e-valid-admin-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL("/admin");

  const title = page.getByLabel("Title (required)", { exact: true });
  const slug = page.getByLabel("Event URL slug (optional)", { exact: true });
  const preview = page.locator("#slug-preview");
  const warning = page.getByText("Changing this URL can break links you’ve already shared.", { exact: true });

  await page.goto("/admin/events/new");
  await title.fill("Coming Soon");
  await expect(preview).toContainText("/events/coming-soon");
  await slug.fill("Gold Spike 2027-02-27");
  await expect(preview).toContainText("/events/gold-spike-2027-02-27");
  await expect(warning).toBeHidden();

  await page.goto(`/admin/events/${encodeURIComponent(openEvent.slug)}/edit`);
  await title.fill("Final Event Title");
  await expect(preview).toContainText("/events/coming%20soon");
  await expect(warning).toBeHidden();
  await slug.fill("");
  await expect(preview).toContainText("/events/final-event-title");
  await expect(warning).toBeVisible();
  await slug.fill(openEvent.slug);
  await expect(warning).toBeHidden();
});

test("admin event locations use a dropdown and preserve other existing venues", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill("admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill("e2e-valid-admin-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL("/admin");
  await page.goto("/admin/events/new");
  const location = page.getByLabel("Location (required)", { exact: true });
  await location.selectOption("cowabunga-canyon");
  await expect(page.getByLabel("Other location name (required)", { exact: true })).toHaveCount(0);
  await location.selectOption("other");
  await expect(page.getByLabel("Other location name (required)", { exact: true })).toHaveAttribute("required", "");
  await page.goto(`/admin/events/${encodeURIComponent(openEvent.slug)}/edit`);
  await expect(location).toHaveValue("fergusons-downtown");
  await page.goto("/admin/events/e2e-closed-market/edit");
  await expect(location).toHaveValue("other");
  await expect(page.getByLabel("Other location name (required)", { exact: true })).toHaveValue("Arts District Courtyard");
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

test("admins manage location cards and their photos", async ({ page, request, email }) => {
  const name = `Test venue ${email.split("@")[0]}`;
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill("admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill("e2e-valid-admin-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("link", { name: "Locations", exact: true }).click();
  const add = page.getByRole("group", { name: "Add a location" });
  await add.getByLabel("Name (required)", { exact: true }).fill(name);
  await add.getByLabel("Tagline").fill("Meet the makers");
  await add.getByLabel("Description").fill("A neighborhood market.");
  await add.getByLabel("Location photo").setInputFiles({ name: "broken.webp", mimeType: "image/webp", buffer: Buffer.from("invalid") });
  await add.getByRole("button", { name: "Add location" }).click();
  await expect(add.getByRole("alert")).toContainText("photo could not be uploaded");
  await expect(add.getByLabel("Name (required)")).toHaveValue(name);
  const largePhoto = Buffer.concat([await readFile("public/assets/site/container-park-web.webp"), Buffer.alloc(5 * 1024 * 1024)]);
  await add.getByLabel("Location photo").setInputFiles({ name: "large.webp", mimeType: "image/webp", buffer: largePhoto });
  await add.getByRole("button", { name: "Add location" }).click();
  const venue = page.getByRole("region", { name, exact: true });
  const photo = await venue.getByRole("img").getAttribute("src");
  expect(photo).toContain("/site-assets/locations/");
  await venue.getByLabel("Name (required)").fill("Container Park");
  await venue.getByRole("button", { name: "Save changes" }).click();
  await expect(venue.getByRole("alert")).toContainText("already exists");
  await venue.getByLabel("Name (required)").fill(name);
  await venue.getByLabel("Tagline").fill("Shop local");
  const failure = await request.post(`${fixtureURL}/__test/fail-next`, { data: { operation: "market_locations", match: { name } } });
  expect(failure.ok()).toBe(true);
  await venue.getByRole("button", { name: "Save changes" }).click();
  await expect(venue.getByRole("alert")).toContainText("couldn’t confirm");
  await expect(venue.getByLabel("Tagline")).toHaveValue("Shop local");
  await venue.getByRole("button", { name: "Save changes" }).click();
  await expect(venue.getByRole("status")).toHaveText("Location saved.");
  await page.getByRole("link", { name: "View Apply 2 Sell" }).click();
  const card = page.locator(".apply-location-card").filter({ hasText: name });
  await expect(card).toContainText("Shop local");
  await expect(card.getByRole("img")).toHaveAttribute("src", photo!);
  await page.goto("/admin/events/new");
  await expect(page.getByRole("option", { name, exact: true })).toBeAttached();
  await page.goto("/admin/locations");
  await venue.getByRole("button", { name: "Remove location" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Cancel" }).click();
  await expect(venue).toBeVisible();
  await venue.getByRole("button", { name: "Remove location" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Remove location" }).click();
  await expect(venue).toHaveCount(0);
  await page.goto("/apply");
  await expect(card).toHaveCount(0);
});

test("location form explains missing fields and rejected photos without losing the draft", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill("admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill("e2e-valid-admin-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("link", { name: "Locations", exact: true }).click();
  const form = page.getByRole("group", { name: "Add a location" });
  const submit = form.getByRole("button", { name: "Add location" });
  for (const [label, value] of [["Name", "Draft venue"], ["Tagline", "Meet the makers"], ["Description", "Market"]]) {
    await submit.click();
    await expect(form.getByLabel(label)).toBeFocused();
    await form.getByLabel(label).fill(value);
  }
  const photo = form.getByLabel("Location photo");
  await submit.click();
  await expect(photo).toBeFocused();
  for (const [name, mimeType, size, message] of [
    ["empty.jpg", "image/jpeg", 0, "photo is empty"],
    ["document.pdf", "application/pdf", 32, "JPG, PNG, WebP, or GIF"],
    ["big.jpg", "image/jpeg", 10 * 1024 * 1024 + 1, "10 MB or less"],
    ["big.gif", "image/gif", 4 * 1024 * 1024 + 1, "4 MB or less"],
    ["invalid.gif", "image/gif", 32, "could not be uploaded"],
  ] as const) {
    await photo.setInputFiles({ name, mimeType, buffer: Buffer.alloc(size) });
    await submit.click();
    await expect(form.getByRole("alert")).toContainText(message);
    await expect(form.getByLabel("Name")).toHaveValue("Draft venue");
  }
  await form.getByLabel("Tagline").fill("   ");
  await photo.setInputFiles("public/assets/site/container-park-web.webp");
  await submit.click();
  await expect(form.getByRole("alert")).toContainText("Enter a location tagline");
});

for (const openApplications of [true, false]) {
  test(`create an event with applications ${openApplications ? "open after correcting a missing option" : "closed and no options"}`, async ({ page, email }) => {
    const slug = email.split("@")[0];
    const title = `Neighborhood Market ${slug}`;
    await page.goto("/admin/login");
    await page.getByLabel("Email", { exact: true }).fill("admin@example.test");
    await page.getByLabel("Password", { exact: true }).fill("e2e-valid-admin-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL("/admin");
    await page.goto("/admin/events/new");
    await page.getByLabel("Title (required)", { exact: true }).fill(title);
    await page.locator('textarea[name="description"]').fill("Market day");
    await page.getByLabel("Date (required)", { exact: true }).fill("2027-06-01");
    await page.getByLabel("Location (required)", { exact: true }).selectOption("cowabunga-canyon");
    await page.getByLabel("Start time").fill("10:00");
    await page.getByLabel("End time").fill("14:00");
    await page.getByLabel("Address (required)", { exact: true }).fill("123 Market Street");
    await page.getByLabel("Event URL slug (optional)", { exact: true }).fill(slug.replace("-", " "));
    await page.getByLabel("Publish on the public site").uncheck();
    if (openApplications) {
      await page.getByRole("button", { name: "Create event" }).click();
      await expect(page.locator("form.admin-form").getByRole("alert")).toContainText("turn off general vendor applications");
      await expect(page.locator('[name="vendorOption:0:name"]')).toBeFocused();
      await expect(page.getByLabel("Title (required)", { exact: true })).toHaveValue(title);
      await page.locator('[name="vendorOption:0:name"]').fill("Maker booth");
      await page.getByLabel("Food vendor applications open").check();
      await page.getByRole("button", { name: "Create event" }).click();
      await expect(page.locator('[name="foodOption:0:name"]')).toBeFocused();
      await expect(page.locator("form.admin-form").getByRole("alert")).toContainText("turn off food vendor applications");
      await page.getByLabel("Food vendor applications open").uncheck();
    } else {
      await page.getByLabel("General vendor applications open").uncheck();
    }
    await page.getByRole("button", { name: "Create event" }).click();
    await expect(page).toHaveURL("/admin/events");
    await page.goto(`/admin/events/${slug}/edit`);
    await expect(page.getByLabel("Title (required)", { exact: true })).toHaveValue(title);
    await expect(page.getByLabel("General vendor applications open")).toBeChecked({ checked: openApplications });
    await expect(page.locator('[name="vendorOption:0:name"]')).toHaveValue(openApplications ? "Maker booth" : "");
  });
}
