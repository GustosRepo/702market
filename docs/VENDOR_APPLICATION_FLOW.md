# Vendor application flow

## Activate the database changes

Apply these migrations in order before deploying the application code:

1. `supabase/migrations/20261011090000_expand_application_statuses.sql`
2. `supabase/migrations/20261011091000_add_native_vendor_application_flow.sql`
3. `supabase/migrations/20261011110000_add_event_application_notes.sql`
4. `supabase/migrations/20261011130000_frontend_launch_cleanup.sql`
5. `supabase/migrations/20261109120000_add_application_theme_and_instagram.sql`

The theme/Instagram migration must be applied before deploying the new form fields. Both application types now require a theme-fit answer and include an optional, self-reported Instagram-follow checkbox. Answers appear in admin application details and CSV exports. Existing applications show “Not recorded” for these fields.

The second migration adds per-event general and food vendor settings, event-specific vendor options, application metadata, and private upload metadata. It also keeps existing application records and seeds a standard general-vendor option from each event's current application fee.

The third migration adds separate admin-managed notes/rules for general and
food vendors. The launch cleanup migration adds contact and podcast submission
storage, enforces application capacity, updates stored rules to the MarketElla
brand, and hides incomplete sample records.

## Application types and rules

- Edit general agreements under Admin → Events → Edit event → General vendor terms & agreement, then save the event. New events start with the supplied Vendor Terms & Agreement; each event can retain its own edits. Food vendor rules have their separate editor.
- Each event independently enables general vendor applications, food vendor applications, or both.
- Each type has its own active space options, pricing, capacity, and event-specific rules managed in the event admin.
- General vendors review the full vendor terms before submitting.
- Food vendors review the food vendor rules and permit requirements before submitting.
- Applicants must actively acknowledge the displayed rules; acknowledgement and timestamp are saved with the application.
- Vendors provide their own power. The removed electricity-access request is not collected.
- Both rule sets use the `MarketElla` name and include the MarketElla copyright notice.

## Confirmation email

In Admin → Applications → Confirmation email, edit the subject and message for
new general and food vendor applications. The editor includes a sample preview
and optional placeholders for applicant and event details. Until an admin saves
the template, MarketElla uses the default confirmation wording.

Confirmation email is optional and uses Resend's HTTP API. Configure these server-only environment variables in the deployment:

```text
RESEND_API_KEY=re_...
APPLICATION_FROM_EMAIL=MarketElla <applications@your-verified-domain.com>
```

An application remains successfully submitted if email is not configured or delivery fails.

## Application fields and uploads

- All document and photo uploads are optional for both general and food applications. Applicants can continue and submit with no files; provided files still follow the limits below.
- Both application types require an Instagram or other social handle for contact. Use a username such as `@yourbusiness` or `TikTok @yourbusiness`. The form and server reject blank entries and placeholders such as `N/A` and `none`. Account ownership and availability are not verified.
- Website and City of Las Vegas business license number are optional. Price range and special setup requests are no longer collected.
- The server checks image extensions, file signatures and decoding before saving. Use still JPG, PNG or WebP images up to 64 megapixels. The server applies orientation, strips image metadata and re-encodes the image in the same format. The long edge is capped at 4,096 pixels and reduced further if the encoded image would exceed 4 MB. The database records the stored file size.
- Only licenses, permits and menus accept PDFs. The server checks basic structure and rejects indicators of encryption, interactive forms, actions, attachments and compressed object streams. Some legitimate PDFs may need to be printed to a new PDF or submitted as images. Accepted PDF bytes are unchanged. Treat files as untrusted even after these checks.
- Maximum files: 12
- Maximum combined upload size: 4 MB

The admin CSV export prefixes possible spreadsheet formulas with an apostrophe. The original values remain unchanged in the database.

Uploads live in the private `application-images` bucket. Downloads check the admin session and the file’s association with the application on every request. Files are returned as attachments with caching disabled. Existing files are not rewritten.
