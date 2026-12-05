import Link from "next/link";
import { notFound } from "next/navigation";
import AdminShell from "@/components/admin-shell";
import { getMarketLocations } from "@/lib/get-market-locations";
import AdminLocationField from "@/components/admin-location-field";
import { defaultVendorTerms } from "@/lib/vendor-terms";
import { getAdminEventBySlug } from "@/lib/admin-events";
import { updateEvent } from "../../actions";
import EventForm from "../../EventForm";
import EventVendorOptionsEditor from "../../EventVendorOptionsEditor";

type EditEventPageProps = {
  params: Promise<{ slug: string }>;
};

export const metadata = { title: "Edit Event | MarketElla" };

export default async function EditEventPage({ params }: EditEventPageProps) {
  const { slug } = await params;
  const event = await getAdminEventBySlug(slug);

  if (!event) {
    notFound();
  }

  return (
    <AdminShell title="Edit Event">
      <div className="admin-toolbar">
        <p>Update market details, public visibility, and application settings.</p>
        <Link className="text-link" href="/admin/events">All events ↗</Link>
      </div>
      <EventForm action={updateEvent}>
        <input name="originalSlug" type="hidden" value={event.slug} />
        <fieldset>
          <legend>Event details</legend>
          <div className="form-grid two-column">
            <label>Title (required)<input name="title" defaultValue={event.title} required /></label>
            <div><label>Event URL slug (optional)<input name="slug" defaultValue={event.slug} aria-describedby="slug-help" /></label>
              <p className="form-helper" id="slug-help">Keep the current slug to preserve links, or leave blank to generate it from the title.</p></div>
          </div>
          <label>Description (required)<textarea name="description" rows={5} defaultValue={event.description} required /></label>
          <input name="heroImage" type="hidden" value={event.heroImage} />
          <label>Replace event hero image (optional)<input accept="image/jpeg,image/png,image/webp,image/gif" name="heroImageFile" type="file" /></label>
          <div className="form-grid two-column">
            <label>Date (required)<input name="eventDate" type="date" defaultValue={event.date} required /></label>
            <AdminLocationField marketLocations={await getMarketLocations()} initialLocation={event.location} />
            <label>Start time (required)<input name="startTime" type="time" defaultValue={event.startTime} required /></label>
            <label>End time (required)<input name="endTime" type="time" defaultValue={event.endTime} required /></label>
          </div>
          <label>Address (required)<input name="address" defaultValue={event.address} required /></label>
        </fieldset>

        <fieldset>
          <legend>Applications</legend>
          <div className="form-grid two-column">
            <label>Open date (optional)<input name="applicationOpenDate" type="date" defaultValue={event.applicationOpenDate || ""} /></label>
            <label>Deadline (optional)<input name="applicationDeadline" type="date" defaultValue={event.applicationDeadline || ""} /></label>
            <label>Vendor capacity (optional)<input min="1" name="vendorCapacity" type="number" defaultValue={event.vendorCapacity || ""} /></label>
          </div>
          <label>Status
            <select name="status" defaultValue={event.status}>
              <option value="upcoming">Upcoming</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
          <EventVendorOptionsEditor applicationType="vendor" initialOptions={event.vendorOptions.filter((option) => option.applicationType === "vendor")} initialEnabled={event.generalApplicationsEnabled}>
            <label>General vendor note shown before continuing (optional)<textarea name="applicationNotes" rows={4} defaultValue={event.applicationNotes} placeholder="What should general vendors know or prepare before starting?" /></label>
            <label htmlFor="general-vendor-terms">General vendor terms &amp; agreement (optional)</label>
            <textarea id="general-vendor-terms" name="applicationRules" rows={16} defaultValue={event.applicationRules.trim() || defaultVendorTerms} />
            <p className="form-helper">Edit the agreement for this event. These terms appear in the general vendor application before submission.</p>
          </EventVendorOptionsEditor>
          <EventVendorOptionsEditor applicationType="food" initialOptions={event.vendorOptions.filter((option) => option.applicationType === "food")} initialEnabled={event.foodApplicationsEnabled}>
            <label>Food vendor note shown before continuing (optional)<textarea name="foodApplicationNotes" rows={4} defaultValue={event.foodApplicationNotes} placeholder="What should food vendors know or prepare before starting?" /></label>
            <label>Food vendor rules (optional)<textarea name="foodApplicationRules" rows={6} defaultValue={event.foodApplicationRules} /></label>
          </EventVendorOptionsEditor>
          <label className="checkbox-label"><input name="published" type="checkbox" defaultChecked={event.published} /> Publish on the public site</label>
        </fieldset>

        <button className="button button-accent submit-button" type="submit">
          Save event <span aria-hidden="true">↗</span>
        </button>
      </EventForm>
    </AdminShell>
  );
}
