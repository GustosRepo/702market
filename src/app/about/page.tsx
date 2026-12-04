import Image from "next/image";
import ContactFormSection from "@/components/contact-form-section";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import { getSiteMedia } from "@/lib/site-media";

export const metadata = { title: "About | MarketElla", description: "Meet MarketElla, a creative market family in Las Vegas." };

export default async function AboutPage() {
  const siteMedia = await getSiteMedia();

  return (
    <main className="page-shell about-page">
      <section
        className="what-splash"
        style={{ "--asset-image": "url(/assets/site/about-hero-web.webp)" } as React.CSSProperties}
      >
        <SiteHeader ariaLabel="About page navigation" className="about-hero-nav" variant="hero" />
        <h1>what the f*** is marketella?</h1>
      </section>

      <section
        className="story-split"
        id="what-is-marketella"
        style={{ "--asset-image": `url(${siteMedia.aboutStory})` } as React.CSSProperties}
      >
        <div className="story-layout">
          <div className="story-copy">
            <p><strong>MARKETELLA is more than just a market.</strong> It’s a community, a family, and a place for small businesses, dreamers, creatives, and anyone who loves a good time.</p>
            <p>Our story started in 2023 as <strong>702 Market</strong>, created by two sisters and a family with big dreams, a lot of determination, and a vision to build something of our own. Before we became market organizers, we were vendors ourselves, and we still are! We know what it feels like to be on the other side of the booth, hoping for a good day, making connections, and putting everything you have into something you love.</p>
            <p>What started as an idea turned into something bigger than we ever imagined. Through countless events, late nights, stressful moments, happy tears, and so much growth, we realized it was time for our brand to grow with us.</p>
            <p><strong>This name change is personal.</strong></p>
            <p>Over the years, we’ve learned what it’s like being two young sisters in business. We’ve been underestimated, overlooked, called “little girls,” and not always taken seriously. But through it all, we kept showing up. We kept building. And we proved that two young women with a vision can create something real, something strong, and something worth respecting.</p>
            <p>That’s why we wanted a name that felt more like <strong>us</strong>. Something with personality, confidence, femininity, and meaning. Something that reflects who we are and what this journey has meant to us.</p>
            <p>To us, <strong>Ella</strong> represents <em>she, her, and goddess energy</em> , confidence, ambition, creativity, and knowing exactly who you are, even when other people try to make you feel small.</p>
            <p><strong>MARKETELLA is a reflection of us , but what we’re building is for everyone.</strong></p>
            <p>This has never been about excluding anyone. It’s about creating a space where everyone feels welcome , whether you come with your friends, your family, your kids, your partner, or by yourself. A place to support small businesses, discover new favorites, enjoy good food, good music, fun themes, and be part of something bigger than just shopping.</p>
            <p>We’re still the same family behind <strong>702 Market</strong>. We still have the same love for our vendors, our community, and the experience we create. We’re just stepping into a name that feels more aligned with who we are, what we’ve built, and where we’re going.</p>
            <p><strong>MARKETELLA isn’t just a new name.</strong></p>
            <p>It’s our story, our personality, our growth, and our next chapter.</p>
            <p>And trust us, we’re just getting started.</p>
          </div>
        </div>
      </section>

      <section className="marketella-values">
        <div className="values-content">
          <div className="values-heading">
            <h2>what makes marketella, marketella?</h2>
          </div>
          <div className="values-grid">
            <div>
              <h3>built around our community</h3>
              <p>
                We have always been about the people. We have watched businesses
                grow, made real friendships, and met so many people who continue
                to show up for us. We want everyone who comes through our
                markets to feel welcomed and supported.
              </p>
            </div>
            <div>
              <h3>every market is different</h3>
              <p>
                We put a lot of thought into every event. New themes, different
                locations, activities, food, photo ops, and little details that
                make each market feel special. We never want it to feel like you
                are coming to the same event again and over again.
              </p>
            </div>
            <div>
              <h3>more than a market</h3>
              <p>
                Yes, you are here to shop small, but it has become so much more
                than that. It is somewhere to bring your friends and family,
                discover a new favorite business, eat something good, take
                pictures, and just have a good time. That is what we want
                MarketElla to feel like.
              </p>
            </div>
          </div>
        </div>
        <div
          className="values-photo"
          style={{ "--asset-image": "url(/assets/site/about-community-web.webp)" } as React.CSSProperties}
          aria-label="Four friends showing their 702 Market tote bags at an event."
          role="img"
        />
      </section>

      <section className="owners-section" aria-labelledby="owners-heading">
        <div className="owners-heading">
          <h2 id="owners-heading">meet the owners</h2>
        </div>
        <Image
          className="owners-feature-photo"
          src="/assets/site/owners-family-web.webp"
          alt="The family behind MarketElla posing together at a market."
          width={2400}
          height={1800}
          sizes="(max-width: 680px) calc(100vw - 44px), 86vw"
        />
        <div className="owners-grid">
          <article className="owner-card">
            <h3>Samantha</h3>
            <p>[28] | SINGLE MOM</p>
            <span>The single mama juggling motherhood, vendor applications, permits, and property relationships. From coordinating with venues to making sure everything comes together behind the scenes, she’s always got a million things on her plate. One half of the sister duo making Marketella happen.</span>
          </article>
          <article className="owner-card">
            <h3>Sabrena</h3>
            <p>[23] | DOG MOM</p>
            <span>The dog mama behind Marketella’s social media, marketing, and advertising. From creating content and promoting events to keeping everyone updated, she’s the creative mind helping bring Marketella to your screens. The other half of the sister duo making it all happen.</span>
          </article>
          <article className="owner-card owner-card-family">
            <h3>the family</h3>
            <p>the heart and soul</p>
            <span>The family behind the early mornings, late nights, setups, breakdowns, and everything in between. From lending a helping hand to stepping in whenever things get chaotic, they’re the backbone of Marketella. What started as a family idea continues to be a family effort, and we wouldn’t have it any other way.</span>
          </article>
        </div>
      </section>

      <ContactFormSection id="about-contact" />
      <SiteFooter />
    </main>
  );
}
