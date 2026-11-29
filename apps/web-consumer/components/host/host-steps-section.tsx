import { CaretDoubleRight } from "@phosphor-icons/react/ssr";
import "./host-steps.css";

interface StepItem {
  id: string;
  title: string;
  description: string;
}

const STEPS: StepItem[] = [
  {
    id: "register",
    title: "Register in 60s",
    description: "Sign up with your phone number and claim your organizer workspace at ₹0 setup cost. Zero GST or corporate paperwork required.",
  },
  {
    id: "configure",
    title: "Configure passes and codes",
    description: "Upload banners (16:9, 4:3), set ticket tiers, build custom attendee questions, and assign campus promoter codes.",
  },
  {
    id: "golive",
    title: "Go live and scan offline",
    description: "Share your instant UPI checkout link and check in attendees at the gate with our zero-internet offline mesh scanner app.",
  },
];

export function HostStepsSection() {
  return (
    <section className="host-steps-root" aria-labelledby="host-steps-heading">
      <div className="host-steps-inner">
        <header className="host-section-header">
          <h2 id="host-steps-heading" className="host-section-title">
            How to list your{" "}
            <span className="host-section-accent">events</span>
          </h2>
          <p className="host-section-desc">
            Go from signup to live UPI ticket sales and offline gate control in under two minutes.
          </p>
        </header>

        <div className="host-steps-glass-card">
          <ol className="host-steps-list">
            {STEPS.map((step, idx) => (
              <li key={step.id} className="host-step-wrapper">
                <article className="host-step-item">
                  <h3 className="host-card-title">{step.title}</h3>
                  <p className="host-card-desc host-step-desc">{step.description}</p>
                </article>

                {idx < STEPS.length - 1 && (
                  <div className="host-step-divider" aria-hidden="true">
                    <CaretDoubleRight size={20} weight="bold" />
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
