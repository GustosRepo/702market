import Image from "next/image";
import Link from "next/link";
import ContactFormSection from "@/components/contact-form-section";
import MarqueeBand from "@/components/marquee-band";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { getEvents, isApplicationTypeOpen } from "@/lib/events";
import { findMarketLocation } from "@/lib/market-locations";

import { getMarketLocations } from "@/lib/get-market-locations";

export const metadata = {
  title: "Apply 2 Sell | MarketElla",
  description: "Choose a MarketElla event and apply to be a vendor.",
};

export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ location?: string | string[] }> }) {
  const [marketLocations, events] = await Promise.all([getMarketLocations(), getEvents()]);
  const locationParam = (await searchParams).location;
  const selectedLocation = typeof locationParam === "string"
    ? marketLocations.find((location) => location.id === locationParam)
    : undefined;
  const openEvents = events.filter(
    (event) =>
      isApplicationTypeOpen(event, "vendor") ||
      isApplicationTypeOpen(event, "food"),
  );
  const filteredEvents = selectedLocation
    ? openEvents.filter((event) => findMarketLocation(event.location, marketLocations)?.id === selectedLocation.id)
    : openEvents;

  return (
    <main className="page-shell apply-page">
      <section
        className="apply-hero"
        style={{ "--hero-image": "url(/assets/site/apply-hero-web.webp)" } as React.CSSProperties}
      >
        <SiteHeader ariaLabel="Apply page navigation" className="apply-hero-nav" variant="hero" />

        <MarqueeBand
          className="apply-hero-marquee"
          label="Join the family"
          phrases={["Join the family"]}
        />

        <div className="apply-hero-content">
          <h1>want 2 grow<br />ur business?</h1>
          <div className="apply-hero-quote">
            <Link className="button button-light" href="/apply#open-applications">
              Join the MarketElla family <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {marketLocations.length > 0 && <section className="apply-locations-section" aria-labelledby="apply-locations-heading">
        <h2 id="apply-locations-heading">our locations</h2>
        <div className="apply-location-grid">
          {marketLocations.map((location) => (
            <article className="apply-location-card" key={location.id}>
              <div className="apply-location-photo">
                <Image
                  src={location.image}
                  unoptimized={location.image.startsWith("http")}
                  alt={`${location.name} MarketElla location.`}
                  fill
                  sizes="(max-width: 900px) min(100vw, 560px), 31vw"
                />
              </div>
              <Link className="button apply-location-cta" href={`/apply?location=${location.id}#open-applications`}>
                Apply 2 sell <span aria-hidden="true">→</span>
              </Link>
              <div className="apply-location-copy">
                <h3>{location.name}</h3>
                <p className="apply-location-tagline">{location.tagline}</p>
                <p>{location.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>}

      <section className="application-event-list" id="open-applications" aria-labelledby="open-events-heading">
        <div className="list-heading">
          <h2 id="open-events-heading">Open applications</h2>
          <span>{filteredEvents.length} available</span>
        </div>
        <nav className="application-location-filters" aria-label="Filter applications by location">
          <Link href="/apply#open-applications" aria-current={!selectedLocation ? "true" : undefined}>All locations</Link>
          {marketLocations.map((location) => (
            <Link key={location.id} href={`/apply?location=${location.id}#open-applications`} aria-current={selectedLocation?.id === location.id ? "true" : undefined}>
              {location.name}
            </Link>
          ))}
        </nav>
        {filteredEvents.length > 0 ? (
          filteredEvents.map((event) => (
            <Link className="application-event-card" href={`/apply/${encodeURIComponent(event.slug)}`} key={event.slug}>
              <div>
                <p className="event-kicker">{event.dateLabel}</p>
                <h3>{event.title}</h3>
                <p>{event.location} · {isApplicationTypeOpen(event, "vendor") && isApplicationTypeOpen(event, "food") ? "Choose general or food vendor" : isApplicationTypeOpen(event, "food") ? "Food vendor applications" : "General vendor applications"}</p>
              </div>
              <span aria-hidden="true">Apply 2 sell ↗</span>
            </Link>
          ))
        ) : (
          <p className="empty-state">{selectedLocation ? `No applications currently open at ${selectedLocation.name}.` : "Applications are closed for now. Check back soon."}</p>
        )}
      </section>

      <ContactFormSection id="apply-contact" />

      <SiteFooter actionHref="/faq" actionLabel="Vendor FAQ" />
    </main>
  );
}
