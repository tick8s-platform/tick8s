"use client";

import { useState } from "react";
import "./host-calculator.css";

export function HostCalculatorSection() {
  const [attendees, setAttendees] = useState(1000);
  const [ticketPrice, setTicketPrice] = useState(499);

  // 12% standard aggregator fee vs 6.5% midpoint of Tick8's 6–7% micro-split
  const grossRevenue = attendees * ticketPrice;
  const aggregatorFee = Math.round(grossRevenue * 0.12);
  const tick8sFee = Math.round(grossRevenue * 0.065);
  const netSavings = aggregatorFee - tick8sFee;

  const attendeePercent = ((attendees - 100) / (5000 - 100)) * 100;
  const pricePercent = ((ticketPrice - 99) / (2500 - 99)) * 100;

  return (
    <section
      id="calculator"
      className="host-calc-root"
      aria-labelledby="host-calc-heading"
    >
      <div className="host-calc-inner">
        <header className="host-section-header">
          <h2 id="host-calc-heading" className="host-section-title">
            Keep 93–94% of your{" "}
            <span className="host-section-accent">ticket sales.</span>
          </h2>
          <p className="host-section-desc">
            Aggregators charge 10%–15% and hold payouts for 30 days. Adjust your
            event size to see what stays in your account.
          </p>
        </header>

        <div className="host-calc-frame">
          {/* Left Column: Inputs & Gross Volume */}
          <div className="host-calc-controls">
            <div className="host-calc-sliders">
              <div className="host-calc-group">
                <div className="host-calc-group-header">
                  <label htmlFor="attendee-slider" className="host-calc-label">
                    Expected attendees
                  </label>
                  <output
                    htmlFor="attendee-slider"
                    className="host-calc-value tabular font-mono"
                  >
                    {attendees.toLocaleString("en-IN")}
                  </output>
                </div>
                <input
                  id="attendee-slider"
                  type="range"
                  min={100}
                  max={5000}
                  step={50}
                  value={attendees}
                  onChange={(e) => setAttendees(Number(e.target.value))}
                  style={{
                    background: `linear-gradient(to right, #00ffa3 0%, #00ffa3 ${attendeePercent}%, rgba(255, 255, 255, 0.12) ${attendeePercent}%, rgba(255, 255, 255, 0.12) 100%)`,
                  }}
                  className="host-calc-slider"
                  aria-label="Expected number of event attendees"
                  aria-valuetext={`${attendees.toLocaleString("en-IN")} attendees`}
                />
                <div className="host-calc-scale tabular font-mono">
                  <span>100</span>
                  <span>5,000+</span>
                </div>
              </div>

              <div className="host-calc-group">
                <div className="host-calc-group-header">
                  <label htmlFor="price-slider" className="host-calc-label">
                    Average ticket price
                  </label>
                  <output
                    htmlFor="price-slider"
                    className="host-calc-value tabular font-mono"
                  >
                    ₹{ticketPrice.toLocaleString("en-IN")}
                  </output>
                </div>
                <input
                  id="price-slider"
                  type="range"
                  min={99}
                  max={2500}
                  step={20}
                  value={ticketPrice}
                  onChange={(e) => setTicketPrice(Number(e.target.value))}
                  style={{
                    background: `linear-gradient(to right, #00ffa3 0%, #00ffa3 ${pricePercent}%, rgba(255, 255, 255, 0.12) ${pricePercent}%, rgba(255, 255, 255, 0.12) 100%)`,
                  }}
                  className="host-calc-slider"
                  aria-label="Average ticket price in Rupees"
                  aria-valuetext={`₹${ticketPrice.toLocaleString("en-IN")}`}
                />
                <div className="host-calc-scale tabular font-mono">
                  <span>₹99</span>
                  <span>₹2,500</span>
                </div>
              </div>
            </div>

            <div className="host-calc-gross">
              <span className="host-calc-gross-label">Gross ticket sales</span>
              <span className="host-calc-gross-amount tabular font-mono">
                ₹{grossRevenue.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* Right Column: Minimalist Savings Ledger */}
          <div className="host-calc-results">
            <div className="host-calc-hero-metric">
              <span className="host-calc-hero-label">
                Extra profit retained
              </span>
              <div className="host-calc-hero-number tabular font-mono">
                +₹{netSavings.toLocaleString("en-IN")}
              </div>
              <p className="host-calc-hero-sub">
                Saved per event compared to standard 12% aggregator fees.
              </p>
            </div>

            <dl className="host-calc-ledger">
              <div className="host-calc-ledger-row">
                <dt className="host-calc-ledger-term">
                  <span className="host-calc-ledger-name">
                    Traditional aggregators
                  </span>
                  <span className="host-calc-ledger-meta">
                    12% commission · 30-day payout hold
                  </span>
                </dt>
                <dd className="host-calc-ledger-fee host-calc-ledger-fee--danger tabular font-mono">
                  -₹{aggregatorFee.toLocaleString("en-IN")}
                </dd>
              </div>

              <div className="host-calc-ledger-row">
                <dt className="host-calc-ledger-term">
                  <span className="host-calc-ledger-name">
                    Tick8&rsquo;s platform
                  </span>
                  <span className="host-calc-ledger-meta">
                    6–7% micro-split · Daily UPI settlement
                  </span>
                </dt>
                <dd className="host-calc-ledger-fee tabular font-mono">
                  -₹{tick8sFee.toLocaleString("en-IN")}
                </dd>
              </div>
            </dl>

            <p className="host-calc-footnote">
              ₹0 setup cost · Daily UPI payouts · Free offline gate scanner
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
