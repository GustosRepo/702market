import sharp from "sharp";
import { crc32 } from "node:zlib";
import type { Page } from "@playwright/test";
import { test, expect, fixtureURL } from "./support/test";
import { openEvent, vendorOptions } from "./support/data.mjs";

const photo = {
  name: "booth.png",
  mimeType: "image/png",
  buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAADElEQVQImWP4z8AAAAMBAQCc479ZAAAAAElFTkSuQmCC", "base64"),
};
// Single blank page with a valid PDF cross-reference table.
const license = {
  name: "license.pdf",
  mimeType: "application/pdf",
  buffer: Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 100 100] >>\nendobj\nxref\n0 4\n0000000000 65535 f\r\n0000000009 00000 n\r\n0000000058 00000 n\r\n0000000115 00000 n\r\ntrailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n186\n%%EOF\n"),
};

function pngWithSize(size: number) {
  // Insert a private ancillary chunk before IEND to hit the exact byte limit.
  const chunk = Buffer.alloc(size - photo.buffer.length);
  chunk.writeUInt32BE(chunk.length - 12);
  chunk.write("paDd", 4);
  chunk.writeUInt32BE(crc32(chunk.subarray(4, -4)), chunk.length - 4);
  return Buffer.concat([photo.buffer.subarray(0, -12), chunk, photo.buffer.subarray(-12)]);
}

async function loginAsAdmin(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill("admin@example.test");
  await page.getByLabel("Password", { exact: true }).fill("e2e-valid-admin-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL("/admin");
}

async function next(page: Page, legend: string) {
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("group", { name: legend, exact: true })).toBeVisible();
}

async function fillApplication(page: Page, email: string, type: "vendor" | "food", uploadFiles = true) {
  await page.goto(`/events/${openEvent.slug}/apply/${type}`);
  const option = page.getByRole("radio", { name: type === "food" ? /Food Tent/ : /Standard Vendor Space/ });
  await expect(option).toBeVisible();
  await expect(option).toHaveAccessibleName(type === "food" ? /\$175/ : /\$95/);
  await expect(page.getByLabel("First name", { exact: true })).toBeHidden();
  await option.check();
  await next(page, "About you");
  await page.getByLabel("First name", { exact: true }).fill("Taylor");
  await page.getByLabel("Last name", { exact: true }).fill("Maker");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Phone", { exact: true }).fill("7025550123");
  await next(page, "Your business");
  await page.getByLabel("Business name", { exact: true }).fill("Taylor's Market Booth");
  await page.getByLabel("Instagram or social handle").fill("  @taylorsbooth  ");
  if (uploadFiles) await page.getByLabel("City of Las Vegas business license number").fill("G00-1234");
  if (type === "food") {
    await page.getByLabel("Setup measurements").fill("10 x 10 tent");
    await page.getByLabel("Health department number").fill("HEALTH-1234");
    await page.getByLabel("Complete food and drink menu").fill("Tacos and lemonade");
  } else {
    await page.getByLabel("Primary category").selectOption("Handmade");
    await page.getByLabel("List every product you plan to sell").fill("Handmade ceramic mugs");
  }
  await page.getByLabel("How will you fit the theme?").fill("Character art, themed booth decor, and matching merch.");
  await next(page, "Documents and photos");
  if (uploadFiles) {
    await page.getByLabel("Business license upload (optional)", { exact: true }).setInputFiles(license);
    await page.getByLabel("Setup, truck, tent, and booth photos (optional)", { exact: true }).setInputFiles(photo);
    if (type === "food") {
      await page.getByLabel("Health permit upload (optional)", { exact: true }).setInputFiles({ ...license, name: "health-permit.pdf" });
      await page.getByLabel("Business logo (optional)", { exact: true }).setInputFiles({ ...photo, name: "logo.png" });
    }
  }
  await next(page, "Rules and review");
  if (type === "vendor") await page.getByRole("checkbox", { name: /I’m following MarketElla on Instagram/ }).check();
  await page.getByRole("checkbox", { name: /I read and agree/ }).check();
}

test("application steps validate fields and retain input when going back", async ({ page, email }) => {
  await page.goto(`/events/${openEvent.slug}/apply/vendor`);
  await next(page, "About you");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByLabel("First name", { exact: true })).toBeFocused();
  await expect(page.getByRole("group", { name: "About you", exact: true })).toBeVisible();
  await page.getByLabel("First name", { exact: true }).fill("Taylor");
  await page.getByLabel("Last name", { exact: true }).fill("Maker");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Phone", { exact: true }).fill("7025550123");
  await next(page, "Your business");
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByLabel("First name", { exact: true })).toHaveValue("Taylor");
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue(email);
});

for (const type of ["vendor", "food"] as const) {
  test(`${type} application can submit without any documents or photos`, async ({ page, request, email }) => {
    await fillApplication(page, email, type, false);
    await expect(page.locator('input[type="file"][required]')).toHaveCount(0);
    await page.getByRole("button", { name: "Submit application", exact: true }).click();
    await expect(page.getByRole("status").filter({ hasText: "Application submitted" })).toBeVisible();
    const state = await (await request.get(`${fixtureURL}/__test/state`)).json();
    const application = state.applications.find((row: { email: string }) => row.email === email);
    expect(application).toMatchObject({ application_type: type, business_license_number: "", website: null, instagram: "@taylorsbooth", special_requests: null, price_range: "" });
    expect(state.application_images.filter((row: { application_id: string }) => row.application_id === application.id)).toHaveLength(0);
    expect(state.uploads.filter((row: { email: string }) => row.email === email)).toHaveLength(0);
  });

  test(`${type} application saves the selected space, documents, and reference`, async ({ page, request, email }) => {
    await fillApplication(page, email, type);
    await page.getByRole("button", { name: "Submit application", exact: true }).click();
    const success = page.getByRole("status").filter({ hasText: "Application submitted" });
    await expect(success).toContainText("Taylor's Market Booth");
    await expect(success).toContainText("is in review.");
    await expect(success).toContainText(/MKT-[A-Z0-9]+-[A-Z0-9]+/);

    const state = await (await request.get(`${fixtureURL}/__test/state`)).json();
    const applications = state.applications.filter((row: { email: string }) => row.email === email);
    expect(applications).toHaveLength(1);
    const application = applications[0];
    expect(application).toMatchObject({
      event_id: openEvent.id,
      application_type: type,
      business_name: "Taylor's Market Booth",
      status: "submitted",
      payment_status: "unpaid",
      rules_acknowledged: true,
      theme_fit: "Character art, themed booth decor, and matching merch.",
      following_instagram: type === "vendor",
      vendor_option_id: vendorOptions[type === "food" ? 2 : 0].id,
      application_fee: type === "food" ? 175 : 95,
    });
    await expect(success).toContainText(application.reference_code);
    const documents = state.application_images.filter((row: { application_id: string }) => row.application_id === application.id);
    expect(documents.map((row: { document_type: string }) => row.document_type).sort()).toEqual(
      type === "food" ? ["business_license", "health_permit", "logo", "setup_photo"] : ["business_license", "setup_photo"],
    );
    for (const document of documents) {
      expect(document.size_bytes).toBeGreaterThan(0);
      expect(state.uploads).toContainEqual(expect.objectContaining({ path: document.storage_path }));
    }
    await loginAsAdmin(page);
    await page.goto(`/admin/applications/${application.id}`);
    await expect(page.getByText("Character art, themed booth decor, and matching merch.", { exact: true })).toBeVisible();
    await expect(page.getByText(type === "vendor" ? "Confirmed by applicant" : "Not confirmed", { exact: true })).toBeVisible();
    await expect(page.getByText("@taylorsbooth", { exact: true })).toBeVisible();
    const exported = await page.request.get("/admin/applications/export");
    expect(exported.ok()).toBe(true);
    const csv = await exported.text();
    expect(csv).toContain('"Theme fit","Following MarketElla on Instagram"');
    expect(csv).toContain("Character art, themed booth decor, and matching merch.");
  });
}

test("social handle is required on the client and server", async ({ page, email }) => {
  await fillApplication(page, email, "food", false);
  const handle = page.getByLabel("Instagram or social handle");
  await handle.evaluate((field: HTMLInputElement) => { field.value = ""; });
  const submit = page.getByRole("button", { name: "Submit application", exact: true });
  await submit.click();
  await expect(handle).toBeFocused();
  const warning = page.getByRole("alert").filter({ hasText: /social handle|username/ });
  await expect(warning).toContainText("A social handle is required");
  for (const value of ["   ", "@", " N/A ", "NoNe", "...", "TikTok @", "@@shop"]) {
    await handle.fill(value);
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(handle).toBeFocused();
    await expect(handle).toHaveAttribute("aria-invalid", "true");
    await expect(warning).toBeVisible();
  }
  await handle.fill("taylorsbooth");
  await expect(warning).toBeHidden();
  await handle.fill("TikTok @taylorsbooth");
  await next(page, "Documents and photos");
  await next(page, "Rules and review");
  // Change only the submitted data to exercise server validation independently.
  await page.locator("form.application-form").evaluate((form) => {
    form.addEventListener("formdata", (event) => {
      (event as FormDataEvent).formData.set("instagram", "none");
    });
  });
  await submit.click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Enter a username where we can message you");
});

test("theme fit is required on the client and server", async ({ page, email }) => {
  await fillApplication(page, email, "vendor");
  await expect(page.getByRole("link", { name: "Follow MarketElla on Instagram" })).toHaveAttribute("href", "https://www.instagram.com/_marketella/");
  await page.locator('[name="themeFit"]').evaluate((field: HTMLTextAreaElement) => { field.value = ""; });
  await page.getByRole("button", { name: "Submit application", exact: true }).click();
  await expect(page.getByRole("group", { name: "Your business", exact: true })).toBeVisible();
  await expect(page.getByLabel("How will you fit the theme?")).toBeFocused();
  await page.getByLabel("How will you fit the theme?").fill("   ");
  await next(page, "Documents and photos");
  await next(page, "Rules and review");
  await page.getByRole("button", { name: "Submit application", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("Please complete every required field before submitting.");
});

test("unsupported uploads can be replaced before leaving the upload step", async ({ page, email }) => {
  await fillApplication(page, email, "vendor");
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await page.getByLabel("Business license upload (optional)", { exact: true }).setInputFiles({
    name: "license.txt", mimeType: "text/plain", buffer: Buffer.from("invalid document"),
  });
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("license.txt must be a JPG, PNG, WebP, or PDF.");
  await page.getByLabel("Business license upload (optional)", { exact: true }).setInputFiles(license);
  await next(page, "Rules and review");
  await page.getByRole("button", { name: "Submit application", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Application submitted" })).toBeVisible();
});

test("valid JPEG and WebP photos can be submitted together", async ({ page, email }) => {
  await fillApplication(page, email, "vendor", false);
  await page.locator('[name="setupPhotos"]').setInputFiles([
    { name: "booth.JPG", mimeType: "image/jpeg", buffer: await sharp(photo.buffer).jpeg().toBuffer() },
    { name: "stall.webp", mimeType: "image/webp", buffer: await sharp(photo.buffer).webp().toBuffer() },
  ]);
  await page.getByRole("button", { name: "Submit application", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Application submitted" })).toBeVisible();
});

test("invalid file contents and misplaced PDFs are rejected before saving", async ({ page, email, request }) => {
  await fillApplication(page, email, "vendor", false);
  for (const file of [
    { ...photo, name: "broken.png", buffer: photo.buffer.subarray(0, 35) },
    { ...photo, name: "wrong.jpg", mimeType: "image/jpeg" },
    { ...license, name: "invalid.pdf", buffer: Buffer.from("%PDF-1.4\n%%EOF") },
    license,
  ]) {
    const field = file.name === "invalid.pdf" ? "businessLicense" : "setupPhotos";
    await page.locator('input[name="' + field + '"]').setInputFiles(file);
    await page.getByRole("button", { name: "Submit application", exact: true }).click();
    await expect(page.getByRole("main").getByRole("alert")).toContainText("We couldn’t verify " + file.name);
    await page.locator('input[name="' + field + '"]').setInputFiles([]);
  }
  const state = await (await request.get(fixtureURL + "/__test/state")).json();
  expect(state.applications.some((row: { email: string }) => row.email === email)).toBe(false);
  expect(state.uploads.some((row: { email: string }) => row.email === email)).toBe(false);
});

test("PDF restrictions explain how to recover before saving", async ({ page, email }) => {
  await fillApplication(page, email, "food", false);
  const input = page.locator('[name="healthPermit"]');
  const submit = page.getByRole("button", { name: "Submit application", exact: true });
  for (const marker of ["/Encrypt", "/AcroForm", "/ObjStm", "/OpenAction"]) {
    // Put an inert feature marker in the trailer, leaving the xref offset intact.
    const buffer = Buffer.from(license.buffer.toString().replace("/Size 4", "/Size 4 " + marker + " 1 0 R"));
    const name = marker.slice(1) + ".pdf";
    await input.setInputFiles({ ...license, name, buffer });
    await submit.click();
    const alert = page.getByRole("main").getByRole("alert");
    await expect(alert).toContainText(name);
    await expect(alert).toContainText("Try printing to a new PDF");
  }
  await input.setInputFiles(license);
  await submit.click();
  await expect(page.getByRole("status").filter({ hasText: "Application submitted" })).toBeVisible();
});

test("admin downloads require a session and return processed images and private PDFs", async ({ page, email, request }) => {
  await fillApplication(page, email, "vendor");
  const source = await sharp({ create: { width: 4608, height: 1152, channels: 3, background: "red" } })
    .withMetadata({ orientation: 6 }).jpeg().toBuffer();
  await page.locator('[name="setupPhotos"]').setInputFiles({
    name: "portrait.jpg", mimeType: "image/jpeg", buffer: source,
  });
  await page.getByRole("button", { name: "Submit application", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Application submitted" })).toBeVisible();
  const state = await (await request.get(fixtureURL + "/__test/state")).json();
  const application = state.applications.find((row: { email: string }) => row.email === email);
  await loginAsAdmin(page);
  await page.goto(`/admin/applications/${application.id}`);
  const pdfLink = page.getByRole("link", { name: /license\.pdf/ });
  for (const name of ["portrait.jpg", "license.pdf"]) {
    const link = page.getByRole("link", { name: new RegExp(name) });
    await expect(link).toContainText("Download");
    const href = (await link.getAttribute("href"))!;
    expect(href).toMatch(new RegExp("^/admin/applications/" + application.id + "/uploads/[a-f0-9-]+$"));
    const anonymous = await request.get(href, { maxRedirects: 0 });
    expect(anonymous.status()).toBe(307);
    expect(anonymous.headers().location).toContain("/admin/login");
    const mismatch = await page.request.get(href.replace(application.id, openEvent.id));
    expect(mismatch.status()).toBe(404);
    const download = await page.request.get(href);
    expect(download.status()).toBe(200);
    expect(download.headers()["content-disposition"]).toMatch(/^attachment;/);
    expect(download.headers()["cache-control"]).toContain("no-store");
    expect(download.headers()["x-content-type-options"]).toBe("nosniff");
    expect(download.headers()["content-type"]).toBe("application/octet-stream");
    const bytes = await download.body();
    const document = state.application_images.find((row: { application_id: string; original_name: string }) =>
      row.application_id === application.id && row.original_name === name);
    expect(document.size_bytes).toBe(bytes.length);
    if (name === "license.pdf") {
      expect(bytes.equals(license.buffer)).toBe(true);
    } else {
      const image = await sharp(bytes).metadata();
      expect(image).toMatchObject({ width: 1024, height: 4096, format: "jpeg" });
      expect(image.exif).toBeUndefined();
      expect(image.orientation).toBeUndefined();
    }
  }
  const copiedUrl = (await pdfLink.getAttribute("href"))!;
  const [attachment] = await Promise.all([page.waitForEvent("download"), pdfLink.click()]);
  expect(attachment.suggestedFilename()).toMatch(/^application-[a-f0-9-]+\.pdf$/);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/admin/login");
  const afterLogout = await page.request.get(copiedUrl, { maxRedirects: 0 });
  expect(afterLogout.status()).toBe(307);
  expect(afterLogout.headers().location).toContain("/admin/login");
});

test("CSV exports preserve ordinary text and neutralize formula prefixes", async ({ page, email }) => {
  await fillApplication(page, email, "vendor", false);
  await page.locator('[name="businessName"]').evaluate((input: HTMLInputElement) => { input.value = '=1+2, "Booth"'; });
  await page.locator('[name="phone"]').evaluate((input: HTMLInputElement) => { input.value = "+17025550123"; });
  await page.getByRole("button", { name: "Submit application", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Application submitted" })).toBeVisible();
  await loginAsAdmin(page);
  const csv = await (await page.request.get("/admin/applications/export")).text();
  const row = csv.split("\n").find(line => line.includes(email));
  expect(row).toContain(`"'=1+2, ""Booth"""`);
  expect(row).toContain(`"'+17025550123"`);
  expect(row).toContain('"Taylor Maker"');
});

test("failed uploads roll back the application and allow a retry", async ({ page, request, email }) => {
  await fillApplication(page, email, "vendor");
  const response = await request.post(`${fixtureURL}/__test/fail-next`, {
    data: { operation: "upload", match: { email, documentType: "setup_photo" } },
  });
  expect(response.ok()).toBeTruthy();
  await page.getByRole("button", { name: "Submit application", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("One or more files could not be uploaded.");
  const state = await (await request.get(`${fixtureURL}/__test/state`)).json();
  expect(state.applications.filter((row: { email: string }) => row.email === email)).toHaveLength(0);
  expect(state.uploads.filter((row: { email: string }) => row.email === email)).toHaveLength(0);
  await page.getByRole("button", { name: "Submit application", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Application submitted" })).toBeVisible();
});

test("oversized combined uploads stay on the upload step and can be removed", async ({ page, email }) => {
  await fillApplication(page, email, "vendor", false);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  const upload = page.getByLabel("Setup, truck, tent, and booth photos (optional)", { exact: true });
  await upload.setInputFiles(["a.png", "b.png"].map(name => ({ ...photo, name, buffer: Buffer.alloc(2_100_000) })));
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("exceed 4 MB total");
  await upload.setInputFiles([]);
  await next(page, "Rules and review");
  await page.getByRole("button", { name: "Submit application", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Application submitted");
});

test("failed submission request preserves the form and allows a retry", async ({ page, email }) => {
  await fillApplication(page, email, "food");
  await page.route(page.url(), (route) => route.fulfill({ status: 413, body: "Payload too large" }), { times: 1 });
  await page.getByRole("button", { name: "Submit application", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("couldn’t confirm your submission");
  await page.getByRole("button", { name: "Submit application", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Taylor's Market Booth");
});

test("food uploads accept the exact size and file count limits", async ({ page, email, request }) => {
  await fillApplication(page, email, "food", false);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  const upload = page.getByLabel("Food and product photos (optional)", { exact: true });
  const files = Array.from({ length: 12 }, (_, index) => ({
    ...photo, name: `photo-${index}.png`, buffer: index === 0 ? pngWithSize(4_000_000 - 11 * photo.buffer.length) : photo.buffer,
  }));
  await upload.setInputFiles([...files, photo]);
  await expect(page.getByRole("main").getByRole("alert")).toContainText("no more than 12 files");
  await upload.setInputFiles([{ ...photo, buffer: Buffer.alloc(4_000_001) }]);
  await expect(page.getByRole("main").getByRole("alert")).toContainText("exceed 4 MB total");
  await upload.setInputFiles(files);
  await next(page, "Rules and review");
  await page.getByRole("button", { name: "Submit application", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Application submitted");
  const state = await (await request.get(`${fixtureURL}/__test/state`)).json();
  const application = state.applications.find((row: { email: string }) => row.email === email);
  const documents = state.application_images.filter((row: { application_id: string }) => row.application_id === application.id);
  expect(documents).toHaveLength(12);
  expect(files.reduce((sum, file) => sum + file.buffer.length, 0)).toBe(4_000_000);
  // All images contain the same pixels. Re-encoding removes the large padding chunk.
  const storedSizes = documents.map((row: { size_bytes: number }) => row.size_bytes);
  expect(new Set(storedSizes).size).toBe(1);
  expect(storedSizes[0]).toBeGreaterThan(0);
  expect(storedSizes[0]).toBeLessThan(1024);
});

test("retry after a lost confirmation returns the original reference and stores a single set of files", async ({ page, request, email }) => {
  await fillApplication(page, email, "vendor");
  const submit = page.getByRole("button", { name: "Submit application", exact: true });
  await page.evaluate(() => {
    // Let the browser transmit the real multipart body, then discard the first confirmation.
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      const response = await originalFetch(...args);
      if (new Headers(args[1]?.headers).has("next-action")) {
        window.fetch = originalFetch;
        await response.arrayBuffer();
        throw new TypeError("Connection lost before confirmation");
      }
      return response;
    };
  });
  await submit.click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("couldn’t confirm your submission");
  await submit.click();
  await expect(page.getByRole("status")).toContainText("already received");
  const state = await (await request.get(`${fixtureURL}/__test/state`)).json();
  const applications = state.applications.filter((row: { email: string }) => row.email === email);
  expect(applications).toHaveLength(1);
  await expect(page.getByRole("status")).toContainText(applications[0].reference_code);
  expect(state.uploads.filter((row: { email: string }) => row.email === email)).toHaveLength(2);
});

test("food application keeps answers through missing consent and a failed database write", async ({ page, request, email }) => {
  await fillApplication(page, email, "food", false);
  const consent = page.getByRole("checkbox", { name: /I read and agree/ });
  const submit = page.getByRole("button", { name: "Submit application", exact: true });
  await consent.uncheck();
  await submit.click();
  await expect(consent).toBeFocused();
  await consent.check();
  expect((await request.post(`${fixtureURL}/__test/fail-next`, {
    data: { operation: "applications", match: { email } },
  })).ok()).toBeTruthy();
  await submit.click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("We could not submit the application");
  await submit.click();
  await expect(page.getByRole("status")).toContainText("Taylor's Market Booth");
});
