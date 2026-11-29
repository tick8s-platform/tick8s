import Image from "next/image";
import "./host-categories.css";

const CARDS = [
  {
    name: "Music",
    src: "/assets/host/cards/music-card.png",
  },
  {
    name: "Parties",
    src: "/assets/host/cards/parties-card.png",
  },
  {
    name: "Comedy",
    src: "/assets/host/cards/comedy-card.png",
  },
  {
    name: "Workshops",
    src: "/assets/host/cards/workshops-card.png",
  },
  {
    name: "Activities",
    src: "/assets/host/cards/activities-card.png",
  },
  {
    name: "Food & Drinks",
    src: "/assets/host/cards/food-drinks-final-card.png",
  },
];

export function HostCategoriesSection() {
  return (
    <section
      className="host-categories-root"
      aria-labelledby="host-categories-heading"
    >
      <div className="host-categories-inner">
        <header className="host-section-header">
          <h2 id="host-categories-heading" className="host-section-title">
            Every kind of event has a home on{" "}
            <span className="host-section-accent">Tick8&rsquo;s</span>
          </h2>
          <p className="host-section-desc">
            From college fests and underground gigs to comedy nights and workshops, launch tailored passes for any crowd.
          </p>
        </header>

        {/* 6 Category Cards Grid */}
        <div className="host-categories-cards-grid">
          {CARDS.map((card) => (
            <div key={card.name} className="host-category-card-item">
              <Image
                src={card.src}
                alt={`${card.name} event category card`}
                width={700}
                height={756}
                className="host-category-card-img"
                sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 320px"
                loading="lazy"
              />
            </div>
          ))}
        </div>

        {/* Fair & Transparent Pricing Sub-section directly below */}
        <div className="host-pricing-block" aria-labelledby="host-pricing-heading">
          <header className="host-section-header host-pricing-header">
            <h3 id="host-pricing-heading" className="host-section-title host-pricing-title">
              Fair &amp; transparent pricing
            </h3>
            <p className="host-section-desc">
              Zero hidden platform retainers or 30-day payout holds.
            </p>
          </header>

          <div className="host-pricing-cards-grid">
            <article className="host-pricing-card">
              <h4 className="host-card-title">₹0 Upfront Platform Cost</h4>
              <p className="host-card-desc host-pricing-card-desc">
                Launch your event with zero upfront cloud or listing fees.
              </p>
            </article>

            <article className="host-pricing-card">
              <h4 className="host-card-title">Keep 93–94% of Your Sales</h4>
              <p className="host-card-desc host-pricing-card-desc">
                Transparent 6–7% micro-commission. Daily direct UPI settlement.
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
