# MarketElla Progress Checklist

Source of truth for V1 delivery. Status: `[x]` complete, `[ ]` not started.

## Production release

- [x] On December 22, 2026, manually promoted `5960c69` from `fix/marketella-social-privacy` in Vercel project `702market`. Verified Instagram and TikTok both link to `@_marketella` on the [homepage](https://www.marketellaevents.com/) and [contact page](https://www.marketellaevents.com/contact). The [privacy page](https://www.marketellaevents.com/privacy) displays and links to `info@marketellaevents.com`.
- [ ] Before the next production release, merge the fix into `main` through the required checks and confirm the release includes it. The fix was live but unmerged while production CI/CD was being configured. See [deployment triggers](../README.md#deploy-on-vercel) before opening the PR or merging.
- [ ] After the next deployment, recheck both social links and the privacy email on the live domain.

## External Setup Dependencies

These items require client-owned accounts or credentials. The codebase can
continue without them, but the connected workflow cannot be tested until they
are available.

- [x] Client creates a Supabase project and configures the project URL/key locally
- [ ] Client creates the admin email/Gmail identity for Supabase Auth
- [ ] Client creates a Resend account and confirms the sending domain/email
- [x] Apply the SQL migrations to the client Supabase project
- [x] Add local environment values from `.env.example` without committing secrets
- [ ] Verify public submissions, admin login, storage uploads, and transactional email

## Current Milestone: Product Foundation

- [x] Initialize Next.js App Router project with TypeScript, Tailwind, ESLint, and `src/`
- [x] Create responsive 702Market homepage shell
- [x] Establish kawaii Y2K display, accent, and body typography
- [x] Use Archivo Black for display type, Chakra Petch for accents, and DM Sans for body text
- [x] Establish current blush, coral pink, peach, orange glow, and berry visual direction
- [x] Add initial homepage sections: hero, next market, about, vendor CTA, merch CTA, footer
- [x] Define separate routes for public content, event details, applications, merch, and admin workflows
- [x] Add shared navigation, socials navigation, and reusable footer primitives
- [x] Add real events, applications, podcast, contact, and merch data models
- [x] Add Supabase client scaffolding and `.env.example` without exposing service credentials
- [x] Prepare initial database migration and Row Level Security policies
- [x] Connect to the client Supabase project and verify the current schema

## Public Website

### Core Routes

- [x] `/`
- [x] `/events` — upcoming and past markets
- [x] `/events/[slug]` — one event's details and vendor CTA
- [x] `/apply` — application entry point and event selection
- [x] `/events/[slug]/apply` — general/food application choice for one event
- [x] `/events/[slug]/apply/[applicationType]` — native multi-step application form
- [x] `/merch` — public merchandise catalog
- [x] `/about` — MarketElla story, values, and owners
- [x] `/faq` — common vendor and visitor questions
- [x] `/podcast` — episodes plus story and chisme submission forms
- [x] `/contact` — contact details and inquiry form
- [x] `/privacy` — privacy policy starter page
- [x] `/terms` — terms starter page
- [x] `/socials` — social links and community page

The homepage promotes these destinations; it should not become the container
for every workflow.

### Public Experience

- [x] Replace homepage placeholder event content with database-driven content
- [x] Display upcoming events
- [x] Display past events automatically
- [x] Add event detail page with date, time, location, deadline, fee, and CTA
- [x] Add responsive vendor application form
- [x] Validate application fields server-side
- [x] Support required application documents/photos with count, type, and size restrictions
- [x] Add application success/confirmation state
- [x] Add an admin-backed merch catalog with an intentional empty state
- [x] Link active merch products to validated external checkout URLs
- [x] Add About, FAQ, Contact, Podcast, and Social pages
- [x] Add SEO metadata, sitemap, robots rules, icon, and generated social sharing image
- [x] Add initial accessibility pass: skip link, navigation landmarks, labels, and focus styles
- [x] Add site-wide footer with legal links and CODEWERX credit
- [x] Add Socials page and navigation entry
- [x] Add mobile and desktop visual QA
- [x] Keep the shared contact section side by side on desktop/tablet without headline overlap
- [x] Constrain and wrap the shared navigation at 390px and 320px without horizontal overflow

## Client Image Assets

Media placement and admin-wiring audit: [`docs/MEDIA_WIRING_PLAN.md`](./MEDIA_WIRING_PLAN.md).

Recommended Supabase Storage buckets:

- [x] Create `site-assets`
- [x] Create `event-images`
- [x] Create `merch-images`
- [x] Create `application-images`
- [x] Add migration to create recommended Supabase Storage buckets

Current local drop zone while gathering client images: `public/assets/`.

### Site Assets

- [x] Homepage hero/background image — `public/assets/site/home-hero-web.webp`
- [x] About/story image — `public/assets/site/about-story-web.webp`
- [x] Homepage gallery images — currently local `public/IMG_*.JPG`
- [x] About gallery images — currently local `public/IMG_*.JPG`
- [x] Social sharing/Open Graph image generated by the app
- [x] Contact/community sprinkle image — `public/assets/site/contact-community-web.webp`
- [x] Social CTA sprinkle image — `public/assets/site/social-cta-web.webp`
- [x] Replace the old new-location image section with an automatic event countdown
- [x] Add `site_media` table or equivalent site media config
- [x] Add admin controls for homepage hero, homepage gallery, about gallery, contact image, and socials image
- [ ] Add SEO image slot/admin control
- [x] Replace public homepage/about/contact/social image reads with database/storage-driven media and local fallbacks
- [x] Add upload buttons so admins can choose site media files instead of typing storage/public paths

## Client Rebrand / 1042 Flea Alignment

Reference audit: [`docs/CLIENT_ALIGNMENT_AUDIT.md`](./CLIENT_ALIGNMENT_AUDIT.md).

- [x] Audit current frontend against 1042 Flea reference and client PDF
- [x] Capture final PDF page color direction: bright orange, hot pink, coral red, white/off-white, black, and pink/orange ombre backgrounds
- [x] Use the client reference as structural direction while keeping the MarketElla visual identity
- [x] Confirm final public brand name usage: `MarketElla`
- [x] Update homepage nav to include the client-requested destinations: Apply 2 Sell, What's MarketElla, Online Store, Calendar, FAQ, Link Tree, Podcast
- [x] Update homepage color tokens toward the final PDF palette
- [x] Add flat white 2D butterflies with restrained floating motion throughout the homepage
- [x] Add rotating/marquee text treatments
- [x] Rebuild hero with full-bleed market photo and huge all-caps MarketElla welcome text
- [x] Add locations section with image cards, captions, map links, and calendar link
- [x] Add homepage story/about section using the longer MarketElla origin copy
- [x] Add homepage Q&A/FAQ section matching the client-provided vendor/customer tone
- [x] Add podcast section for `702 chisme`
- [x] Add verified Instagram, TikTok, YouTube, and Linktree destinations
- [x] Replace the two next-market panels with an admin-managed photo carousel and popup viewer
- [x] Add press/link strip for Channel 8, Influence.Vegas, and Fox 5
- [x] Add `join the MarketElla family` photo-background section
- [x] Add map and calendar CTA section
- [x] Add `what the f**** is MarketElla????` splash section
- [x] Add meet-the-owners section for Samantha and Sabrena
- [x] Add split-image treatment to the podcast section
- [x] Add next-event countdown after the hero (`#FDD0CC` box, `#FC574F` text)
- [x] Add countdown heading, empty message, and visibility controls in Admin Homepage
- [x] Use published event dates/times from Admin Events, including daylight saving
- [x] Align public route metadata, copy, and styling with the MarketElla homepage direction
- [x] Rebrand shared public header/footer/admin labels from 702Market to MarketElla where appropriate
- [x] Run mobile and desktop visual QA for all new homepage sections

### Frontend Gap Audit — 11/11 Complete

- [x] Use one shared public header/navigation component across routes
- [x] Use one shared footer with legal links and linked CODEWERX credit
- [x] Limit the homepage to the approved five-section structure plus footer
- [x] Move deeper story, owner, location, FAQ, calendar, shop, and podcast content to dedicated routes
- [x] Carry the MarketElla orange, coral, pink, cream, and black system across public routes
- [x] Replace the puffy novelty fonts with the approved Y2K typography system
- [x] Make event pages and both vendor application types follow the shared theme and structure
- [x] Add calendar, map, ICS, contact, FAQ, podcast, and merch empty/data states
- [x] Connect editable homepage, event, media, merch, podcast, message, and application content to admin
- [x] Add metadata, sitemap, robots, legal, not-found, and error experiences
- [x] Resolve responsive overlap and overflow in the shared contact section and mobile navigation

### Event Images

- [x] October Night Market hero — `public/assets/events/october-night-market-hero.jpg`
- [x] Pink Pony Pop-Up hero — `public/assets/events/pink-pony-pop-up-hero.jpg`
- [x] Holiday Mini Market hero — `public/assets/events/holiday-mini-market-hero.jpg`
- [x] Sweetheart Swap hero — `public/assets/events/sweetheart-swap-hero.jpg`
- [x] Summer Sidewalk Market archive hero — `public/assets/events/summer-sidewalk-market-hero.jpg`
- [x] Read `events.hero_image` in public/admin event queries
- [x] Use `events.hero_image` before local slug fallback
- [x] Show event thumbnails in admin event list
- [x] Add event hero upload/change control to event create/edit

### Merch Images

- [ ] 702 Logo Tee product image — `public/assets/merch/702-logo-tee.jpg`
- [ ] Market Day Cap product image — `public/assets/merch/market-day-cap.jpg`
- [ ] Additional product images use `public/assets/merch/{product-slug}.jpg`
- [x] Read `merch_products.image_path` on the public merch page
- [x] Show merch thumbnails in admin merch list
- [x] Replace manual merch image path field with upload/change control

### Vendor/Application Images

- [x] Confirm max upload count and allowed file types
- [ ] Vendor sample image placeholder — `application-images/examples/vendor-sample-1.jpg`
- [x] Wire public upload flow before collecting real vendor submission photos
- [x] Display submitted documents and photos on admin application detail
- [x] Add application image count/link to admin application list and CSV export

## Database and Backend

### Tables

- [x] Define `events` migration
- [x] Define `applications` migration
- [x] Define `application_images` migration
- [x] Define `merch_products` migration

### Event Management Data

- [x] Event title, slug, description, date, times, location, address
- [x] Hero image and storage path handling
- [x] Application open date and deadline
- [x] Separate general/food application flags, fees/options, rules, and capacity
- [x] Draft/published status
- [x] Upcoming/completed/cancelled status
- [x] Updated timestamps and slug uniqueness

### Application Data

- [x] Contact and business fields
- [x] Category, product/menu description, price range, and setup details
- [x] General/food application type and event-specific vendor option
- [x] Required documents/photos and rules acknowledgement timestamp
- [x] Status: submitted, under review, approved, waitlisted, rejected, confirmed
- [x] Payment status: unpaid, paid, waived, refunded
- [x] Fee, payment reference, paid timestamp
- [x] Internal admin notes

### Security

- [x] Include Supabase Row Level Security policies in the migration
- [ ] Verify Row Level Security policies in the client project
- [x] Protect admin pages, exports, and mutations with authenticated allowlist checks
- [x] Keep service-role credentials server-only
- [x] Allow public application submission only through controlled server actions
- [x] Restrict storage uploads by file type and size
- [ ] Validate external merchandise URLs
- [ ] Add spam/rate-limit protection to public applications
- [x] Add no-cache/no-index admin responses and browser security headers
- [x] Use generic login failures to avoid exposing the admin allowlist
- [x] Enforce a signed 30-minute idle timeout and 12-hour absolute admin session limit
- [ ] Disable public Supabase Auth sign-ups and enroll admin accounts in MFA

Production checklist: [`docs/ADMIN_SECURITY.md`](./ADMIN_SECURITY.md).

## Admin Portal

### Authentication and Shell

- [x] `/admin/login`
- [x] Protect all `/admin` routes with Supabase Auth
- [x] Add authorized admin access rules
- [x] Add admin navigation: Dashboard, Homepage, Podcast, Events, Applications, Messages, Merch, Media
- [x] Add credential-free admin preview shell

### Dashboard

- [x] Show next event summary in preview UI
- [x] Show live total, pending, approved, waitlisted, and declined applications
- [x] Show live paid and unpaid application counts
- [ ] Show live revenue for current event, month, and all time
- [ ] Calculate average fee from paid applications
- [x] Exclude unpaid, waived, and refunded amounts from collected revenue
- [ ] Add loading, empty, and error states

### Events

- [x] Add credential-free event management preview
- [x] Create event
- [x] Edit event
- [x] Publish/unpublish event
- [x] Upload/change event hero image
- [x] Enable/disable applications
- [x] Configure deadline, fee, capacity, and status
- [x] View event-specific applications
- [x] Archive and restore events

### Applications

- [x] List applications grouped by date, event, or status
- [ ] Search by vendor/business/contact
- [x] Filter by status and archive state
- [x] Sort by submission date
- [x] Archive and restore applications
- [x] Filter by application type and payment status
- [x] View full application details
- [x] Download submitted product/setup documents through authenticated admin links
- [x] Update status to approved, waitlisted, or declined
- [x] Edit/save internal admin notes
- [x] Track payment status and reference
- [x] Export event applications as CSV

### Merch

- [x] Add product
- [x] Edit product
- [x] Archive/delete product
- [x] Upload product image
- [x] Set name, description, price, external URL
- [x] Set active/featured state
- [x] Set display order

### Media

- [x] Add `/admin/media`
- [x] Manage homepage hero path
- [x] Upload multiple homepage carousel photos; manage paths, alt text, captions, display order, and visibility
- [x] Manage about/story and about gallery paths, alt text, and captions
- [x] Manage contact/community image path
- [x] Manage socials CTA image path
- [x] Add upload controls backed by Supabase Storage for site media
- [ ] Add SEO/Open Graph image control
- [x] Add event image controls to Event create/edit
- [x] Add merch image controls to Merch create/edit

## Email Automation

- [x] Send application received email when Resend is configured
- [ ] Send admin new-application notification
- [ ] Send approved status email
- [ ] Send waitlisted status email
- [ ] Send declined status email
- [x] Add optional Resend configuration server-side
- [ ] Add React Email templates
- [ ] Avoid duplicate status emails when an unchanged status is saved
- [x] Log email failures without losing a successful application submission

## Reporting and Operations

- [ ] Revenue by event
- [ ] Revenue by month
- [ ] All-time revenue
- [ ] Paid application count
- [ ] Unpaid application count
- [ ] Average paid application fee
- [ ] CSV columns match the project scope
- [ ] Test revenue calculations for paid, unpaid, waived, refunded, and mixed records

## Quality Gates

- [x] `npm run lint` passes
- [x] `npm run build` passes
- [ ] Add focused tests for revenue calculations
- [ ] Add focused tests for application validation
- [ ] Add tests for status transition/email behavior
- [x] Verify public routes on mobile and desktop
- [x] Verify admin routes reject unauthenticated access
- [ ] Verify no secret values are exposed to the browser
- [ ] Update README with setup, environment variables, migrations, and run commands

## Explicitly Out of Scope for V1

- [ ] Vendor accounts or vendor dashboards
- [ ] Full CRM
- [ ] Native ecommerce checkout, cart, inventory, shipping, or orders
- [ ] Complex form builder
- [ ] Booth map designer or automated booth assignments
- [ ] QR check-in
- [ ] Full accounting system

## Recommended Next Three Builds

1. **Connected workflow verification:** test public submissions, admin login, private uploads, and transactional email against the client Supabase project.
2. **Launch content:** add final merch inventory, checkout URLs, owner bios/photos, production podcast episodes, and the production domain.
3. **Test hardening:** add focused application validation, capacity, revenue, and status-email tests.
