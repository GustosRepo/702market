import Link from "next/link";
import AdminShell from "@/components/admin-shell";
import { siteConfig } from "@/lib/site-config";

export const metadata = { title: "Admin Guide | MarketElla" };

const topics = [
  ["dashboard", "Sign-in and dashboard"],
  ["events", "Events"],
  ["applications", "Applications"],
  ["confirmation-email", "Confirmation email"],
  ["homepage", "Homepage"],
  ["media", "Media"],
  ["messages", "Messages"],
  ["merch", "Merch"],
  ["podcast", "Podcast"],
];

export default function AdminGuidePage() {
  return (
    <AdminShell title="Admin guide">
      <article className="admin-guide">
        <nav aria-label="Guide topics" className="admin-guide-topics">
          <h2>On this page</h2>
          <ul>
            {topics.map(([id, label]) => (
              <li key={id}><a href={`#${id}`}>{label}</a></li>
            ))}
          </ul>
        </nav>

        <section id="dashboard" aria-labelledby="guide-dashboard">
          <h2 id="guide-dashboard">Sign-in and dashboard</h2>
          <p>Open the <Link href="/admin/login">admin login</Link> and use your assigned staff email and password. If your session expires, sign in again. If sign-in is unavailable or you need an account, contact whoever manages the website.</p>
          <p><Link href="/admin">Dashboard</Link> shows the next published market, application totals, and revenue from applications marked paid. Use <strong>View site</strong> to check what visitors see after a change. Choose <strong>Sign out</strong> when you finish on a shared device.</p>
        </section>

        <section id="events" aria-labelledby="guide-events">
          <h2 id="guide-events">Events</h2>
          <h3>Create and publish a market</h3>
          <ol>
            <li>Open <Link href="/admin/events">Events</Link> and choose <strong>+ New event</strong>. Add the title, description, date, start and end times, location, and street address. Use Las Vegas time and choose <strong>Other location</strong> if the venue is missing from the list.</li>
            <li>Upload an <strong>Event hero image</strong> if you have one. Leave <strong>Slug</strong> blank to generate the event URL from its title. Keep the slug when editing an event whose link you’ve already shared.</li>
            <li>Uncheck <strong>Publish on the public site</strong> to save a draft. Click <strong>Create event</strong>, or <strong>Save event</strong> when editing. When the details are ready, choose <strong>Publish</strong> from the Events list and check the public page with <strong>View</strong>.</li>
          </ol>
          <h3>Open applications and set booth options</h3>
          <ol>
            <li>In the event form, set the <strong>Open date</strong> and <strong>Deadline</strong> if you want an application window. Use the separate <strong>General vendor applications open</strong> and <strong>Food vendor applications open</strong> checkboxes.</li>
            <li>Add at least one active option for each type you open. Give each option a name, price, and setup description. Set <strong>Capacity</strong> if you track spots by option. When a type is full, close it in the event form.</li>
            <li>Use the vendor notes to tell applicants what to prepare. Edit the general agreement and food rules for the specific event. Applicants see the notes before starting and acknowledge the rules before submitting.</li>
            <li>Save the event. On the public site, open <strong>Apply 2 Sell</strong> and confirm the right application types and prices appear. An application type needs a published, upcoming event, an active option, and a date within the application window.</li>
          </ol>
          <p><strong>Open general apps</strong> and <strong>Close general apps</strong> in the Events list affect general vendors only. Use <strong>Edit</strong> for food applications or to change the event’s status to <strong>Completed</strong> or <strong>Cancelled</strong>. Use <strong>Unpublish</strong> to take an event off the public site, or <strong>Archive</strong> to move it out of active lists while keeping its application records. To bring it back, open <strong>Archived</strong> and choose <strong>Restore</strong>. Check its publishing settings after restoring.</p>
        </section>

        <section id="applications" aria-labelledby="guide-applications">
          <h2 id="guide-applications">Applications</h2>
          <ol>
            <li>Open <Link href="/admin/applications">Applications</Link>. Choose an <strong>Event</strong>, application type, review status, or payment status, then click <strong>Filter</strong>. Use <strong>Group by date</strong>, <strong>Group by event</strong>, or <strong>Group by status</strong> to organize the results.</li>
            <li>Choose <strong>Review</strong> to see contact information, booth choice, products or menu, theme fit, and any <strong>Private uploads</strong>. If an upload link expires, refresh the application page to get a fresh link.</li>
            <li>Choose the review <strong>Status</strong> and add <strong>Internal notes</strong> if needed. Set <strong>Payment</strong> to <strong>Paid</strong> after you receive payment. You can record a <strong>Payment reference</strong> and <strong>Paid date/time</strong>. Click <strong>Save review</strong>.</li>
          </ol>
          <p>Use <strong>Under review</strong> while checking an application, <strong>Approved</strong> or <strong>Rejected</strong> for your decision, <strong>Waitlisted</strong> when a spot may open, and <strong>Confirmed</strong> when the booking is final. Send decisions and payment instructions separately. The payment field records money received outside the dashboard.</p>
          <p>Use <strong>Export CSV</strong> to download the filtered records. Keep the file and private uploads within the staff team. To tidy up the queue, choose <strong>Archive</strong> on a row. Recover it from <strong>Archived</strong> with <strong>Restore</strong>.</p>
        </section>

        <section id="confirmation-email" aria-labelledby="guide-confirmation-email">
          <h2 id="guide-confirmation-email">Confirmation email</h2>
          <ol>
            <li>Go to <Link href="/admin/applications/confirmation-email">Applications → Confirmation email</Link>. Edit the <strong>Subject</strong> and <strong>Message</strong> that go out after someone submits a new general or food vendor application.</li>
            <li>Open <strong>Personalization placeholders</strong> for fields you can insert. For example, <code>{"{{firstName}}"}</code> inserts the applicant’s first name and <code>{"{{referenceCode}}"}</code> inserts their reference number.</li>
            <li>Open <strong>Preview with sample details</strong> to proofread the message, then click <strong>Save confirmation email</strong>. The saved template applies to future submissions.</li>
          </ol>
          <p>The confirmation tells vendors their application was received. If the Dashboard says <strong>Application emails are off</strong>, contact the website manager. Submissions still appear under Applications.</p>
        </section>

        <section id="homepage" aria-labelledby="guide-homepage">
          <h2 id="guide-homepage">Homepage countdown</h2>
          <ol>
            <li>In <Link href="/admin/homepage">Homepage</Link>, use <strong>Show this section on the homepage</strong> to control the countdown’s visibility.</li>
            <li>Edit <strong>Countdown heading</strong> and <strong>Message when no events are scheduled</strong>, then click <strong>Save homepage</strong>.</li>
          </ol>
          <p>The countdown picks the next published, upcoming market automatically. To correct its date, time, or venue, edit the market in <strong>Events</strong>. Manage the carousel under <strong>Media</strong>.</p>
        </section>

        <section id="media" aria-labelledby="guide-media">
          <h2 id="guide-media">Media</h2>
          <h3>Replace a website photo</h3>
          <p>Open <Link href="/admin/media">Media</Link>, find the slot you want to change, and choose <strong>Upload picture</strong>. Describe the new image in <strong>Alt text</strong> for screen readers. Add a caption where useful and click <strong>Save media</strong>.</p>
          <h3>Manage the homepage carousel</h3>
          <p>Under <strong>Homepage carousel</strong>, use <strong>Add carousel photos</strong> to select one or more files and save. The new photos then have their own rows. Edit their descriptions, captions, and <strong>Display order</strong>. Lower numbers appear first. Uncheck <strong>Active</strong> to hide a photo, then save again.</p>
          <p>Use JPG, PNG, WebP, or GIF. Images can be up to 10 MB each, with up to 40 MB of new carousel photos per save. Media is for public website photos. Review vendor documents in Applications.</p>
        </section>

        <section id="messages" aria-labelledby="guide-messages">
          <h2 id="guide-messages">Messages</h2>
          <ol>
            <li>Open <Link href="/admin/messages">Messages</Link> and use <strong>Inbox</strong> for current messages. Click the sender’s address to reply from your email app.</li>
            <li>Choose <strong>Mark read</strong> once you’ve reviewed a new message and <strong>Archive</strong> when finished. Use <strong>All</strong> to find archived messages and older podcast submissions.</li>
          </ol>
          <p>A <strong>newsletter opt-in</strong> label means the sender checked the signup box when contacting MarketElla.</p>
        </section>

        <section id="merch" aria-labelledby="guide-merch">
          <h2 id="guide-merch">Merch</h2>
          <ol>
            <li>Open <Link href="/admin/merch">Merch</Link> and choose <strong>+ Add product</strong>. Enter the name, description, price, and <strong>External checkout URL</strong>. Upload a product image and use <strong>Display order</strong> to put lower numbers first.</li>
            <li>Enable <strong>Active on public merch page</strong> when the item is ready. Use <strong>Featured product</strong> to highlight it and click <strong>Add product</strong> or <strong>Save product</strong>.</li>
            <li>Use <strong>Checkout</strong> to verify where customers will buy the product. Use <strong>Edit</strong> to change details, or <strong>Archive</strong> to take an item out of the catalog. Use <strong>Archived → Restore</strong> to bring the record back.</li>
          </ol>
        </section>

        <section id="podcast" aria-labelledby="guide-podcast">
          <h2 id="guide-podcast">Podcast</h2>
          {!siteConfig.showPodcast && <p className="admin-guide-note">The public podcast page is currently hidden. You can prepare episode cards here while the page is hidden.</p>}
          <ol>
            <li>Open <Link href="/admin/podcast">Podcast</Link> and choose <strong>+ Add episode</strong>. Enter the title, episode number, display order, description, image, and <strong>Listen URL</strong>.</li>
            <li>Uncheck <strong>Publish on the podcast page</strong> to save a draft. Click <strong>Add episode</strong> or <strong>Save episode</strong>. Use <strong>Publish</strong> or <strong>Unpublish</strong> in the list to change the episode’s publication status.</li>
            <li>Use <strong>Archive</strong> to move an episode out of the active list or <strong>Archived → Restore</strong> to bring it back.</li>
          </ol>
        </section>
      </article>
    </AdminShell>
  );
}
