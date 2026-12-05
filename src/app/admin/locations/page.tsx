import LocationForm from "./LocationForm";
import Link from "next/link";
import AdminShell from "@/components/admin-shell";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { getMarketLocations } from "@/lib/get-market-locations";
import { removeLocation } from "./actions";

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
