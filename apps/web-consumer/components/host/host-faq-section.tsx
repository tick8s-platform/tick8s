"use client";

import * as React from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Plus } from "@phosphor-icons/react";
import "./host-faq.css";

export interface HostFaqEntry {
  question: string;
  answer: string;
}

export type HostFaqCategories = Record<string, string>;
export type HostFaqDataMap = Record<string, readonly HostFaqEntry[]>;

export interface HostFaqSectionProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  badge?: string;
  title?: React.ReactNode;
  description?: string;
  categories?: HostFaqCategories;
  faqData?: HostFaqDataMap;
}

const DEFAULT_CATEGORIES: HostFaqCategories = {
  setup: "Setup & Onboarding",
  gate: "Offline Gate Tech",
  payouts: "Payouts & Cash",
  agency: "Growth & Agency",
};

const DEFAULT_FAQ_DATA: HostFaqDataMap = {
  setup: [
    {
      question: "Do I need a registered company or GSTIN to host an event?",
      answer:
        "No. College student committees, independent artists, campus clubs, and indie planners can host without corporate registration. You only need individual KYC via PAN or Aadhaar and an Indian bank account or UPI handle for payouts.",
    },
    {
      question: "How fast can I configure ticket tiers and launch sales?",
      answer:
        "You can claim an organizer workspace in under 2 minutes with ₹0 upfront cost. Upload 16:9 and 4:3 banners, create Early Bird, General, VIP, or 'Buy 4, Get 1 Free' squad tiers, and add custom checkout questions like Roll No or College ID.",
    },
    {
      question: "Does Tick8's help with Police NOCs and local permissions?",
      answer:
        "Yes. From your organizer dashboard, you can export formatted Police NOC applications, sound permission slips, and venue fire-safety compliance packets in one click for district and SDO submissions.",
    },
    {
      question: "Can I create society promo codes and student-only discounts?",
      answer:
        "Yes. Set up custom promo codes for college clubs or local partners, cap total redemptions per code, and collect student verification details at checkout so campus discounts stay limited to verified attendees.",
    },
  ],
  gate: [
    {
      question:
        "What happens if our venue ground has zero mobile internet or call signal?",
      answer:
        "Tick8's bouncer scanner app works 100% offline. Volunteer phones form an encrypted peer-to-peer mesh over Bluetooth and Wi-Fi Direct to verify Ed25519 cryptographic tokens at 40 passes per minute with 0 kbps reception, syncing once connectivity returns.",
    },
    {
      question:
        "How does Tick8's stop screenshot sharing and duplicate ticket fraud?",
      answer:
        "Every digital pass uses a 15-second rotating TOTP QR code paired with an Ed25519 signature. Gate scanners verify passes locally in 0.18 seconds and automatically reject stale screenshots or passes already checked in.",
    },
    {
      question: "How do multiple entry lanes stay synced without internet?",
      answer:
        "All gate scanner phones at your venue connect automatically over local Bluetooth and Wi-Fi Direct mesh. Once a pass is admitted at Gate A, every other scanner in range marks it used immediately to block double entry.",
    },
    {
      question: "Can we use woven RFID, NFC, or serialized QR wristbands?",
      answer:
        "Yes. Through the Tick8's agency network, you can order custom woven RFID, tap-to-enter NFC, and serialized QR wristbands linked directly to your attendee manifest for large concerts and multi-day college fests.",
    },
  ],
  payouts: [
    {
      question: "When and how does ticket money reach my bank account?",
      answer:
        "Unlike traditional aggregators that hold event earnings for 30 to 45 days after the show, Tick8's triggers automated daily UPI route splits directly into your registered bank account. You keep 93% to 94% of your ticket sales.",
    },
    {
      question: "How do offline cash sales from campus promoters work?",
      answer:
        "Your student promoters use the Tick8's promoter mini-app to issue official WhatsApp QR passes directly to classmates for physical cash. Every rupee is recorded in your dashboard's double-entry float ledger in real time to eliminate cash leakage.",
    },
    {
      question: "Can I cap how much cash a promoter holds before settling?",
      answer:
        "Yes. You can configure a cash float ceiling per promoter in your workspace. When an ambassador reaches that cap, cash ticket issuance pauses automatically until they settle the balance with your event treasury.",
    },
    {
      question: "Can I export accounting and GST-ready settlement reports?",
      answer:
        "Yes. Export itemized CSV and PDF settlement ledgers anytime with full breakdowns across online UPI orders, promoter cash handoffs, the 6–7% platform micro-split, and any attendee refunds.",
    },
  ],
  agency: [
    {
      question: "How fast do attendees receive their passes after checkout?",
      answer:
        "Official QR passes are delivered automatically over WhatsApp in roughly 1.2 seconds and cached inside the attendee's offline vault. You can also trigger venue location pins 2 hours before doors open or broadcast live gate alerts.",
    },
    {
      question:
        "Can Tick8's match our event with regional sponsors and brands?",
      answer:
        "Yes. Our sponsor matchmaking workflow pairs your audience profile with national brands and neighborhood businesses, lets you send pitch decks in one click, and tracks sponsor deliverables inside your organizer dashboard.",
    },
    {
      question: "How does the verified local vendor and crew network work?",
      answer:
        "Book pre-screened sound rigs, beam lighting, 4K FPV concert cinema crews, and licensed gate marshals directly at 0% broker markup, with escrow protection tied to on-ground event milestones.",
    },
    {
      question: "Which cities and regional circuits can host on Tick8's?",
      answer:
        "Tick8's powers college fests, concerts, comedy nights, and cultural shows across regional India including Sasaram, Dehri-on-Sone, Gaya, Patna, and Aurangabad, with new district and campus circuits onboarded on request.",
    },
  ],
};

function FaqHeader({
  headingId,
  title,
  description,
}: {
  headingId: string;
  title: React.ReactNode;
  description: string;
}) {
  return (
    <header className="host-section-header host-faq-header">
      <h2 id={headingId} className="host-section-title">
        {title}
      </h2>

      <p className="host-section-desc">{description}</p>
    </header>
  );
}

function FaqTabs({
  instanceId,
  categories,
  selected,
  onSelect,
}: {
  instanceId: string;
  categories: HostFaqCategories;
  selected: string;
  onSelect: (key: string) => void;
}) {
  const entries = Object.entries(categories);
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (entries.length === 0) return;

    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % entries.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + entries.length) % entries.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = entries.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetEntry = entries[nextIndex];
      if (targetEntry) {
        onSelect(targetEntry[0]);
        tabRefs.current[nextIndex]?.focus();
      }
    }
  };

  return (
    <div
      className="host-faq-tabs"
      role="tablist"
      aria-label="FAQ topic categories"
    >
      {entries.map(([key, label], index) => {
        const isSelected = selected === key;
        const tabId = `${instanceId}-tab-${key}`;
        const panelId = `${instanceId}-panel-${key}`;

        return (
          <motion.button
            key={key}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            id={tabId}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-controls={panelId}
            tabIndex={isSelected ? 0 : -1}
            whileTap={{ scale: 0.985 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            onClick={() => onSelect(key)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`host-faq-tab ${isSelected ? "is-selected" : ""}`}
          >
            <span className="host-faq-tab-label">{label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

function FaqItem({
  question,
  answer,
  itemId,
}: HostFaqEntry & {
  itemId: string;
}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const headerId = `${itemId}-header`;
  const contentId = `${itemId}-content`;

  return (
    <div
      className={`host-faq-item ${isOpen ? "host-faq-item--open" : ""}`}
    >
      <button
        id={headerId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen((prev) => !prev)}
        className="host-faq-trigger"
      >
        <span className="host-faq-question">{question}</span>
        <span className="host-faq-icon-wrap" aria-hidden="true">
          <motion.span
            initial={false}
            animate={{ rotate: isOpen ? 45 : 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="host-faq-plus"
          >
            <Plus size={18} weight="bold" />
          </motion.span>
        </span>
      </button>

      <motion.div
        id={contentId}
        role="region"
        aria-labelledby={headerId}
        aria-hidden={!isOpen}
        initial={false}
        animate={{
          height: isOpen ? "auto" : "0px",
          opacity: isOpen ? 1 : 0,
          marginBottom: isOpen ? "18px" : "0px",
        }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="host-faq-body"
      >
        <div className="host-faq-body-divider" aria-hidden="true" />
        <p className="host-faq-answer">{answer}</p>
      </motion.div>
    </div>
  );
}

function FaqList({
  instanceId,
  faqData,
  selected,
}: {
  instanceId: string;
  faqData: HostFaqDataMap;
  selected: string;
}) {
  const tabId = `${instanceId}-tab-${selected}`;
  const panelId = `${instanceId}-panel-${selected}`;
  const currentQuestions = faqData[selected] ?? [];

  return (
    <div
      id={panelId}
      role="tabpanel"
      aria-labelledby={tabId}
      className="host-faq-tabpanel"
    >
      <AnimatePresence mode="wait">
        {currentQuestions.length === 0 ? (
          <motion.div
            key={`${selected}-empty`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="host-faq-empty"
          >
            <p className="host-faq-empty-text">
              No questions are available in this category yet. Select another
              topic above or email{" "}
              <a href="mailto:hosts@tick8s.in" className="host-faq-empty-link">
                hosts@tick8s.in
              </a>
              .
            </p>
          </motion.div>
        ) : (
          Object.entries(faqData).map(([category, questions]) => {
            if (selected !== category) return null;

            return (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="host-faq-list"
              >
                {questions.map((faq, index) => (
                  <FaqItem
                    key={faq.question}
                    question={faq.question}
                    answer={faq.answer}
                    itemId={`${instanceId}-${category}-${index}`}
                  />
                ))}
              </motion.div>
            );
          })
        )}
      </AnimatePresence>
    </div>
  );
}

export function HostFaqSection({
  badge: _badge,
  title = (
    <>
      Answers for regional event{" "}
      <span className="host-section-accent">organizers</span>
    </>
  ),
  description = "Everything you need to know about onboarding, offline gate tech, promoter cash ledgers, and UPI settlements on Tick8's.",
  categories = DEFAULT_CATEGORIES,
  faqData = DEFAULT_FAQ_DATA,
  className,
  id = "faq",
  ...props
}: HostFaqSectionProps) {
  void _badge;
  const instanceId = React.useId();
  const headingId = `${instanceId}-heading`;
  const categoryKeys = React.useMemo(
    () => Object.keys(categories),
    [categories]
  );
  const [selectedCategory, setSelectedCategory] = React.useState<string>(
    () => categoryKeys[0] ?? ""
  );

  React.useEffect(() => {
    if (categoryKeys.length > 0 && !categoryKeys.includes(selectedCategory)) {
      setSelectedCategory(categoryKeys[0] ?? "");
    }
  }, [categoryKeys, selectedCategory]);

  const activeCategory = categoryKeys.includes(selectedCategory)
    ? selectedCategory
    : (categoryKeys[0] ?? "");

  return (
    <MotionConfig reducedMotion="user">
      <section
        id={id}
        className={`host-faq-root ${className ?? ""}`.trim()}
        aria-labelledby={headingId}
        {...props}
      >
        <div className="host-faq-inner">
          <FaqHeader
            headingId={headingId}
            title={title}
            description={description}
          />

          {categoryKeys.length > 0 && (
            <>
              <FaqTabs
                instanceId={instanceId}
                categories={categories}
                selected={activeCategory}
                onSelect={setSelectedCategory}
              />

              <FaqList
                instanceId={instanceId}
                faqData={faqData}
                selected={activeCategory}
              />
            </>
          )}
        </div>
      </section>
    </MotionConfig>
  );
}
