import Link from "next/link";
import AdminShell from "@/components/admin-shell";
import { getMarketLocations } from "@/lib/get-market-locations";
import AdminLocationField from "@/components/admin-location-field";
import { defaultVendorTerms } from "@/lib/vendor-terms";
import { createEvent } from "./actions";
import EventForm from "../EventForm";
import EventVendorOptionsEditor from "../EventVendorOptionsEditor";

export const metadata = { title: "New Event | MarketElla" };

export default async function NewEventPage() {
  return (
    <AdminShell title="New Event">
      <div className="admin-toolbar">
        <p>Create a market and decide whether it should be public yet.</p>
        <Link className="text-link" href="/admin/events">All events ↗</Link>
      </div>
      <EventForm action={createEvent}>
        <fieldset>
          <legend>Event details</legend>
          <div className="form-grid two-column">
            <label>Title (required)<input name="title" required /></label>
            <div><label>Event URL slug (optional)<input name="slug" aria-describedby="slug-help" /></label>
              <p className="form-helper" id="slug-help">Leave blank to generate it from the title.</p></div>
          </div>
          <label>Description (required)<textarea name="description" rows={5} required /></label>
          <label>Event hero image (optional)<input accept="image/jpeg,image/png,image/webp,image/gif" name="heroImageFile" type="file" /></label>
          <div className="form-grid two-column">
            <label>Date (required)<input name="eventDate" type="date" required /></label>
            <AdminLocationField marketLocations={await getMarketLocations()} />
            <label>Start time (required)<input name="startTime" type="time" required /></label>
            <label>End time (required)<input name="endTime" type="time" required /></label>
          </div>
          <label>Address (required)<input name="address" required /></label>
        </fieldset>

        <fieldset>
          <legend>Applications</legend>
          <div className="form-grid two-column">
            <label>Open date (optional)<input name="applicationOpenDate" type="date" /></label>
            <label>Deadline (optional)<input name="applicationDeadline" type="date" /></label>
            <label>Vendor capacity (optional)<input min="1" name="vendorCapacity" type="number" /></label>
          </div>
          <label>Status
            <select name="status" defaultValue="upcoming">
              <option value="upcoming">Upcoming</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
          <EventVendorOptionsEditor applicationType="vendor" initialEnabled>
            <label>General vendor note shown before continuing (optional)<textarea name="applicationNotes" rows={4} placeholder="What should general vendors know or prepare before starting?" /></label>
            <label htmlFor="general-vendor-terms">General vendor terms &amp; agreement (optional)</label>
            <textarea id="general-vendor-terms" name="applicationRules" rows={16} defaultValue={defaultVendorTerms} />
            <p className="form-helper">Edit the agreement for this event. These terms appear in the general vendor application before submission.</p>
          </EventVendorOptionsEditor>
          <EventVendorOptionsEditor applicationType="food">
            <label>Food vendor note shown before continuing (optional)<textarea name="foodApplicationNotes" rows={4} placeholder="What should food vendors know or prepare before starting?" /></label>
            <label>Food vendor rules (optional)<textarea name="foodApplicationRules" rows={6} /></label>
          </EventVendorOptionsEditor>
          <label className="checkbox-label"><input name="published" type="checkbox" defaultChecked /> Publish on the public site</label>
        </fieldset>

        <button className="button button-accent submit-button" type="submit">
          Create event <span aria-hidden="true">↗</span>
        </button>
      </EventForm>
    </AdminShell>
  );
}
