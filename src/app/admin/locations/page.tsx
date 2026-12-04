import Image from "next/image";
import Link from "next/link";
import AdminShell from "@/components/admin-shell";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { getMarketLocations } from "@/lib/get-market-locations";
import type { MarketLocation } from "@/lib/market-locations";
import { removeLocation, saveLocation } from "./actions";

function LocationForm({ location }: { location?: MarketLocation }) {
  return (
    <form className="admin-form" action={saveLocation}>
      <fieldset>
        <legend>{location?.name ?? "Add a location"}</legend>
        {location && <>
          <input type="hidden" name="id" value={location.id} />
          <Image src={location.image} alt={location.name} width={160} height={110} style={{ objectFit: "cover" }} unoptimized />
        </>}
        <label>Name<input name="name" defaultValue={location?.name} required /></label>
        <label>Tagline<input name="tagline" defaultValue={location?.tagline} required /></label>
        <label>Description<textarea name="description" defaultValue={location?.description} rows={3} required /></label>
        <label>{location ? "Replace photo" : "Location photo"}<input type="file" name="photo" accept="image/jpeg,image/png,image/webp,image/gif" required={!location} /></label>
        <button className="button button-accent" type="submit">{location ? "Save changes" : "Add location"}</button>
      </fieldset>
    </form>
  );
}

export default async function LocationsPage() {
  const locations = await getMarketLocations();
  return (
    <AdminShell title="Locations">
      <div className="admin-toolbar">
        <p>Manage the location cards on Apply 2 Sell and the venues available when editing events.</p>
        <Link className="text-link" href="/apply#apply-locations-heading">View Apply 2 Sell ↗</Link>
      </div>
      {locations.map((location) => (
        <section key={location.id} aria-label={location.name}>
          <LocationForm location={location} />
          <AdminConfirmAction action={removeLocation} fields={{ id: location.id }} triggerLabel="Remove location"
            title={`Remove ${location.name}?`} message="This removes the location card and filter. Existing events keep their venue details."
            confirmLabel="Remove location" tone="danger" />
        </section>
      ))}
      <LocationForm />
    </AdminShell>
  );
}
